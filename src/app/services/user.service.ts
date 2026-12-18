import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { ChangePassword, Review, ReviewInput, ReviewList, User } from "../entities";

@Injectable({
    providedIn: 'root'
})
export class UserService {
    protected http = inject(HttpClient);

    list() {
        return this.http.get<User[]>('/api/user');
    }

    findById(id: string) {
        return this.http.get<User>(`/api/user/${id}`);
    }

    getProfilo() {
        return this.http.get<User>('/api/user/profilo');
    }

    changePassword(data: ChangePassword) {
        return this.http.put<void>('/api/user/me/password', data);
    }
}