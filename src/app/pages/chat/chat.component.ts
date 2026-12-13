import { Component, computed, DestroyRef, ElementRef, inject, OnInit, signal, viewChild } from '@angular/core';
import { DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { NavbarComponent } from '../../components/nav-bar/nav-bar.component';
import { Conversation, Message, User } from '../../entities';
import { AuthService } from '../../services/auth.service';
import { ChatService } from '../../services/chat.service';
import { SocketService } from '../../services/socket.service';

@Component({
  selector: 'app-chat',
  imports: [DatePipe, ReactiveFormsModule, RouterLink, NavbarComponent],
  templateUrl: './chat.component.html',
  styleUrl: './chat.component.css',
})
export class ChatComponent {
  protected chatSrv = inject(ChatService);
  protected authSrv = inject(AuthService);
  protected socketSrv = inject(SocketService);
  protected route = inject(ActivatedRoute);
  private destroyRef = inject(DestroyRef);

  conversations = signal<Conversation[]>([]);
  messages = signal<Message[]>([]);
  activeId = signal<string | null>(null);
  error = signal<string | null>(null);
  sending = signal(false);

  list = viewChild<ElementRef<HTMLElement>>('list');

  form = new FormGroup({
    text: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(1000)] })
  })

  active = computed(() => this.conversations().find(conversations => conversations.id === this.activeId()) ?? null);
  myId = computed(() => this.authSrv.currentUser()?.id);

  ngOnInit() {
    // cambio conversazione dall'URL
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      this.activeId.set(params.get('id'));
      this.messages.set([]);
      this.fetchMessages(true);
    });

    this.fetchConversation();

    // nuovo messaggio dall'altro utente
    this.socketSrv.on<Message>('message:new').pipe(takeUntilDestroyed(this.destroyRef)).subscribe(message => {
      if (message.conversation === this.activeId()) {
        // conversazione aperta: lo aggiungo (senza duplicati)
        this.messages.update(messages =>
          messages.some(messaggio => messaggio.id === message.id) ? messages : [...messages, message]
        );
        this.scrollToBottom();
        // riaprire lo storico lo segna come letto lato server
        this.fetchMessages();
      }

      // aggiorna anteprima e contatore non letti
      this.fetchConversation();
    });

    // l'altro ha letto i miei messaggi 
    this.socketSrv.on<{ conversation: string }>('messages:read')
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(event => {
        if (event.conversation === this.activeId()) {
          this.messages.update(messages =>
            messages.map(message => this.isMine(message) ? { ...message, read: true } : message)
          );
        }
      });
  }

  fetchConversation() {
    this.chatSrv.list().subscribe({
      next: (conversations) => this.conversations.set(conversations),
      error: (res) => this.error.set(res.error?.message ?? 'Si è verificato un errore')
    });
  }

  fetchMessages(scroll = false) {
    const id = this.activeId();
    if (!id) {
      return;
    }

    this.chatSrv.MessageList(id).subscribe({
      next: (res) => {
        // il backend li restituisce dal più recente: li giro in ordine cronologico
        const items = [...res.items].reverse();
        const changed = items.length !== this.messages().length;

        this.messages.set(items);
        if (scroll || changed) {
          this.scrollToBottom();
        }

        // aprendo la conversazione i non letti si azzerano
        this.fetchConversation();
      },
      error: () => this.messages.set([])
    });
  }

  send() {
    const id = this.activeId();
    if (!id || this.form.invalid || this.sending()) {
      return;
    }

    this.sending.set(true);
    this.chatSrv.send(id, this.form.controls.text.value.trim()).subscribe({
      next: (message) => {
        this.messages.update(messages => [...messages, message]);
        this.form.reset();
        this.sending.set(false);
        this.error.set(null);
        this.scrollToBottom();
        this.fetchConversation();
      },
      error: (res) => {
        this.sending.set(false);
        this.error.set(res.error?.message ?? 'Messaggio non inviato');
      }
    });
  }

  // l'altro partecipante della conversazione
  other(conversation: Conversation): User {
    return conversation.buyer.id === this.myId() ? conversation.seller : conversation.buyer;
  }

  isMine(message: Message) {
    return message.sender === this.myId();
  }

  private scrollToBottom() {
    setTimeout(() => {
      const element = this.list()?.nativeElement;
      if (element) {
        element.scrollTop = element.scrollHeight;
      }
    });
  }
}
