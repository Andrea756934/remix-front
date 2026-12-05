import { inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { io, Socket } from "socket.io-client";
import { JwtService } from "./jwt.service";

@Injectable({
    providedIn: 'root'
})
export class SocketService {
    private jwtSrv = inject(JwtService);
    private socket: Socket | null = null;

    // da chiamare dopo il login o all'avvio dell'app, quando c'è un token
    connect() {
        const token = this.jwtSrv.getToken();
        if (!token || this.socket) {
            return;
        }

        // con il proxy di angular la connessione passa da /socket.io sulla stessa origine
        this.socket = io({ auth: { token } });
    }

    disconnect() {
        this.socket?.disconnect();
        this.socket = null;
    }

    // observable di un evento: si disiscrive da solo quando viene chiuso
    on<T>(event: string): Observable<T> {
        return new Observable<T>(subscriber => {
            this.connect();

            const handler = (data: T) => subscriber.next(data);
            this.socket?.on(event, handler);
        });
    }
}