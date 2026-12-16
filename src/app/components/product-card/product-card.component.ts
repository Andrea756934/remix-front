import { Component, computed, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { Product } from '../../entities';
import { productService } from '../../services/product.service';
import { AuthService } from '../../services/auth.service';
import { FavoriteService } from '../../services/favorite.service';
import { CurrencyPipe } from '@angular/common';
import { Router } from '@angular/router';

const FEE_PERCENT = 5;

@Component({
  selector: 'app-product-card',
  imports: [CurrencyPipe],
  templateUrl: './product-card.component.html',
  styleUrl: './product-card.component.css',
})
export class ProductCardComponent {
  protected productSrv = inject(productService);
  protected authSrv = inject(AuthService);
  protected favSrv = inject(FavoriteService);
  private router = inject(Router);
  private favBtn = viewChild<ElementRef<HTMLButtonElement>>('favBtn');

  product = input.required<Product>();
  editable = input(false);

  products = signal<Product[]>([]);
  edit = output<Product>();

  priceWithFee = computed(() => {
    const cents = Math.round(this.product().price * 100);
    const fee = Math.round(cents * FEE_PERCENT / 100);
    return (cents + fee) / 100;
  });

  openCard() {
    this.router.navigate(['/product', this.product().id]);
  }
  toggleFavorite(event: Event) {
    event.stopPropagation(); // non apre anche il dettaglio

    if (!this.authSrv.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }

    this.favSrv.toggle(this.product().id);
    this.playFavAnimation();
  }

  /** Piccolo "pop" del cuore quando si aggiunge/rimuove dai preferiti. */
  private playFavAnimation() {
    this.favBtn()?.nativeElement.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.3)', offset: 0.35 },
        { transform: 'scale(0.9)', offset: 0.65 },
        { transform: 'scale(1)' },
      ],
      { duration: 420, easing: 'ease-out' },
    );
  }
}
