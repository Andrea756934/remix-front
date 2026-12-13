import { Component, DestroyRef, inject, signal } from '@angular/core';
import { productService } from '../../services/product.service';
import { Product } from '../../entities';
import { ProductCardComponent } from '../../components/product-card/product-card.component';
import { NavbarComponent } from '../../components/nav-bar/nav-bar.component';
import { AuthService } from '../../services/auth.service';
import { HomeModalComponent } from '../../components/home-modal/home-modal.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-home',
  imports: [NavbarComponent, ProductCardComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  protected productSrv = inject(productService);
  protected authSrv = inject(AuthService);
  private modalSrv = inject(NgbModal);
  private route = inject(ActivatedRoute)
  private destroyRef = inject(DestroyRef);

  products = signal<Product[]>([]);
  page = signal(1);
  totalPages = signal(1);
  errorMessage = signal<string | null>(null);
  searchTerm = signal<string | undefined>(undefined);

  ngOnInit() {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      this.searchTerm.set(params.get('search') ?? undefined);
      this.page.set(1);
      this.fetch();
    });
  }

  fetch() {
    this.productSrv.list({ search: this.searchTerm(), page: this.page(), limit: 12, sort: 'newest' }).subscribe({
      next: (res) => {
        this.products.set(res.items);
        this.totalPages.set(res.totalPages);
      },
      error: (response) => this.errorMessage.set(response.error?.message ?? 'Si è verificato un errore')
    });
  }

  goTo(page: number) {
    if (page < 1 || page > this.totalPages()) {
      return;
    }

    this.page.set(page);
    this.fetch();
  }

  apriModalProdotto() {
    const modalRef = this.modalSrv.open(HomeModalComponent);

    modalRef.result.then(
      () => this.fetch(),
      () => {
        //chiuso senza salvare
      }
    )
  }
}
