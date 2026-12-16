import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { NavbarComponent } from '../../components/nav-bar/nav-bar.component';
import { ProductCardComponent } from '../../components/product-card/product-card.component';
import { productService } from '../../services/product.service';
import { FavoriteService } from '../../services/favorite.service';
import { Product } from '../../entities';

@Component({
  selector: 'app-favorite',
  imports: [NavbarComponent, ProductCardComponent],
  templateUrl: './favorite.component.html',
  styleUrl: './favorite.component.css',
})
export class FavoriteComponent implements OnInit {
  protected productSrv = inject(productService);
  protected favSrv = inject(FavoriteService);

  products = signal<Product[]>([]);
  page = signal(1);
  totalPages = signal(1);
  error = signal<string | null>(null);

  // togliendo la stella da una card, sparisce subito dalla pagina
  visible = computed(() =>
    this.favSrv.loaded() ? this.products().filter(product => this.favSrv.has(product.id)) : this.products()
  );

  ngOnInit() {
    this.fetch();
  }

  fetch() {
    this.favSrv.list(this.page(), 12).subscribe({
      next: (res) => {
        this.products.set(res.items);
        this.totalPages.set(res.totalPages);
      },
      error: (res) => this.error.set(res.error?.message ?? 'Si è verificato un errore')
    });
  }

  goTo(page: number) {
    if (page < 1 || page > this.totalPages()) {
      return;
    }

    this.page.set(page);
    this.fetch();
  }
}
