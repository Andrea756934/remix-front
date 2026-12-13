import { computed, inject, Injectable, signal } from "@angular/core";
import { Conversation, Message } from "../entities";
import { ChatService } from "./chat.service";
import { SocketService } from "./socket.service";

@Injectable({
    providedIn: 'root'
})
export class MessageUnreadService {
    protected chatSrv = inject(ChatService);
    protected socketSrv = inject(SocketService);

    conversations = signal<Conversation[]>([]);
    total = computed(() => this.conversations().reduce((sum, count) => sum + count.unReadCount, 0));

    // ultimo messaggio ricevuto: lo mostra il toast
    incoming = signal<{ message: Message, from: string } | null>(null);

    private started = false;
    private myId: string | null = null;

    // da chiamare una volta, quando l'utente è bloccato
    start(myId: string) {
        this.myId = myId;

        if (this.started) {
            this.refresh();
            return;
        }

        this.started = true;
        this.refresh();

        this.socketSrv.on<Message>('Message:new').subscribe(message => {
            this.refresh();

            // se la chat di quella conversazione è gia aperta il toast è inutile
            if (location.pathname.endsWith(`/chat/${message.conversation}`)) {
                return;
            }

            const conversation = this.conversations().find(conversations => conversations.id === message.conversation);
            this.incoming.set({ message, from: conversation ? this.senderName(conversation) : 'Nuovo messaggio' });
        });

        this.socketSrv.on<{ conversation: string }>('Message:read').subscribe(() => this.refresh());
    }

    refresh() {
        if (!this.myId) {
            return;
        }

        this.chatSrv.list().subscribe({
            next: (conversations) => this.conversations.set(conversations),
            error: () => { }
        });
    }

    dismiss() {
        this.incoming.set(null);
    }

    reset() {
        this.myId = null;
        this.conversations.set([]);
        this.incoming.set(null);
    }

    private senderName(conversation: Conversation) {
        return conversation.buyer.id === this.myId ? conversation.seller.fullname : conversation.buyer.fullname;
    }
}