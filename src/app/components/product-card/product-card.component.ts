import { Component, inject, input, output, signal } from '@angular/core';
import { Product } from '../../entities';
import { productService } from '../../services/product.service';
import { CurrencyPipe } from '@angular/common';

@Component({
  selector: 'app-product-card',
  imports: [CurrencyPipe],
  templateUrl: './product-card.component.html',
  styleUrl: './product-card.component.css',
})
export class ProductCardComponent {
  protected productSrv = inject(productService);

  product = input.required<Product>();
  editable = input(false);

  products = signal<Product[]>([]);
  edit = output<Product>();

}
