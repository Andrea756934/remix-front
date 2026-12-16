import { HttpClient } from "@angular/common/http";
import { computed, inject, Injectable, signal } from "@angular/core";
import { catchError, map, of, switchMap, tap } from "rxjs";
import { JwtService } from "./jwt.service";
import { AddressInput } from "../entities";
import { SocketService } from "./socket.service";
import { MessageUnreadService } from "./message-unread.service";
import { FavoriteService } from "./favorite.service";

export interface Address {
    id: string,
    fullName: string,
    street: string,
    city: string,
    country: string,
    phone?: string
}

export interface User {
    id: string,
    firstName: string,
    lastName: string,
    fullname: string,
    picture: string,
    email: string,
    createdAt: Date,
    addresses?: Address[]
}

export interface UpdateProfile {
    firstName?: string,
    lastName?: string,
    picture?: string,
    // se presente sostituisce l'intero elenco; se assente gli indirizzi restano invariati
    addresses?: Omit<Address, 'id'> & { id?: string }[] | (Omit<Address, 'id'> & { id?: string })[]
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    protected http = inject(HttpClient);
    protected jwtSrv = inject(JwtService);
    private socketSrv = inject(SocketService);
    private messUnreadSrv = inject(MessageUnreadService);
    private favSrv = inject(FavoriteService)

    protected _currentUser = signal<User | null>(null);
    currentUser = this._currentUser.asReadonly();

    isAuthenticated = computed(() => !!this.currentUser());

    fetchUser() {
        return this.http.get<User>('/api/user/me')
            .pipe(
                catchError((err) => {
                    if (err.status === 401) {
                        this.jwtSrv.removeToken();
                    }

                    return of(null);
                }),
                tap(user => {
                    this._currentUser.set(user);
                    if (user) {
                        this.socketSrv.connect();
                        this.messUnreadSrv.start(user.id);
                        this.favSrv.load();
                    }
                })
            );
    }

    login(username: string, password: string) {
        return this.http.post<{ user: User, token: string }>(
            '/api/login',
            { username, password }
        ).pipe(
            tap(res => {
                this.jwtSrv.setToken(res.token);
                this.socketSrv.connect();
            }),
            map(res => res.user),
            tap(user => {
                this._currentUser.set(user);
                this.messUnreadSrv.start(user.id);
                this.favSrv.load();
            })
        );
    }

    register(firstName: string, lastName: string, picture: string, username: string, password: string, addresses: AddressInput[] = []) {
        return this.http.post<User>('/api/register', {
            firstName,
            lastName,
            picture,
            username,
            password,
            addresses
        }).pipe(
            switchMap(() => this.login(username, password))
        );
    }

    updateProfile(data: UpdateProfile) {
        return this.http.put<User>('/api/user/me', data)
            .pipe(
                tap(user => this._currentUser.set(user))
            );
    }

    //l'account viene anonimizzato; serve la password per confermare
    deleteAccount(password: string) {
        return this.http.delete<void>('/api/user/me', {
            body: { password }
        }).pipe(
            tap(() => this.logout())
        );
    }

    logout() {
        this.jwtSrv.removeToken();
        this._currentUser.set(null);
        this.socketSrv.disconnect();
        this.messUnreadSrv.reset();
        this.favSrv.reset();
    }
}