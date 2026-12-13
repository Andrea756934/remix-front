import { Component, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MessageUnreadService } from '../../services/message-unread.service';

@Component({
  selector: 'app-toast-message',
  imports: [],
  templateUrl: './toast-message.component.html',
  styleUrl: './toast-message.component.css',
})
export class ToastMessageComponent {
  protected messUnreadSrv = inject(MessageUnreadService);
  private router = inject(Router);

  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    // sparisce solo dopo 6 secondi
    effect(() => {
      if (this.messUnreadSrv.incoming()) {
        clearTimeout(this.timer);
        this.timer = setTimeout(() => this.messUnreadSrv.dismiss(), 6000);
      }
    });
  }

  open() {
    const incoming = this.messUnreadSrv.incoming();
    if (incoming) {
      this.router.navigate(['/chat', incoming.message.conversation]);
    }
    this.messUnreadSrv.dismiss();
  }
}
