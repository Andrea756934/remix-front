import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Conversation, Message, MessageList } from "../entities";

@Injectable({
    providedIn: 'root'
})
export class ChatService {
    protected http = inject(HttpClient);

    start(productId: string) {
        return this.http.post<Conversation>('/api/chat', { productId });
    }

    list() {
        return this.http.get<Conversation[]>('/api/chat');
    }

    MessageList(id: string, page = 1, limit = 50) {
        const params = new HttpParams().set('page', page).set('limit', limit);
        return this.http.get<MessageList>(`/api/chat/${id}/messages`, { params });
    }

    send(id: string, text: string) {
        return this.http.post<Message>(`/api/chat/${id}/messages`, { text });
    }
}