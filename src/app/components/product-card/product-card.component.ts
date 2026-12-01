import { Component, computed, inject, input, output, signal } from '@angular/core';
import { Product } from '../../entities';
import { productService } from '../../services/product.service';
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
  private router = inject(Router);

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
}
