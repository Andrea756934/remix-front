import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastMessageComponent } from './components/toast-message/toast-message.component';
import { LiquidTransitionComponent } from './components/liquid-transition/liquid-transition.component';

@Component({
    selector: 'app-root',
    templateUrl: './app.html',
    styleUrl: './app.css',
    imports: [RouterOutlet, ToastMessageComponent, LiquidTransitionComponent]
})

export class App {
}
