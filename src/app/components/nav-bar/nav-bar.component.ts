import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterModule } from "@angular/router";
import { NavUserComponent } from "../nav-user/nav-user.component";
import { AuthService } from '../../services/auth.service';
import { MessageUnreadService } from '../../services/message-unread.service';
import { IfAuthenticatedDirective } from "../../utils/if-authenticated.directive";
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FavoriteService } from '../../services/favorite.service';

@Component({
  selector: 'app-nav-bar',
  imports: [
    RouterLink,
    NavUserComponent,
    RouterModule,
    IfAuthenticatedDirective,
    ReactiveFormsModule
  ],
  templateUrl: './nav-bar.component.html',
  styleUrl: './nav-bar.component.css',
})
export class NavbarComponent {
  private authSrv = inject(AuthService);
  private router = inject(Router);
  protected messUnreadSrv = inject(MessageUnreadService);
  protected favSrv = inject(FavoriteService);

  currentUser = this.authSrv.currentUser;
  search = new FormControl('', { nonNullable: true });

  submitSearch() {
    const term = this.search.value.trim();
    console.log('SEARCH', term);
    this.router.navigate(['/home'], { queryParams: { search: term || null } });
  }

  logout() {
    this.authSrv.logout();
    this.router.navigate(['/login']);
  }
}