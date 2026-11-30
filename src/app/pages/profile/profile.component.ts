import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { NavbarComponent } from '../../components/nav-bar/nav-bar.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CambioPasswordModalComponent } from '../../components/cambio-password-modal/cambio-password-modal.component';
import { productService } from '../../services/product.service';
import { MyProductFilters, Product, ProductStatus } from '../../entities';
import { ProductCardComponent } from '../../components/product-card/product-card.component';
import { HomeModalComponent } from '../../components/home-modal/home-modal.component';

@Component({
  selector: 'app-profile',
  imports: [DatePipe, NavbarComponent, ProductCardComponent],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
})
export class ProfileComponent {
  protected authSrv = inject(AuthService);
  protected productSrv = inject(productService);
  private modalSrv = inject(NgbModal);

  products = signal<Product[]>([]);
  status = signal<ProductStatus | 'all'>('all');
  page = signal(1);
  totalPages = signal(1);
  total = signal(0);
  error = signal<string | null>(null);
  leaving = signal(false);

  private requestSeq = 0;
  private leaveTimer?: ReturnType<typeof setTimeout>;
  private pendingStatus: ProductStatus | 'all' | null = null;

  tabs: { value: ProductStatus | 'all', label: string }[] = [
    { value: 'all', label: 'tutti' },
    { value: 'active', label: 'Attivi' },
    { value: 'paused', label: 'Sospesi' },
    { value: 'sold', label: 'Venduti' }
  ];

  ngOnInit() {
    this.fetch();
  }

  fetch() {
    const seq = ++this.requestSeq;
    const filters: MyProductFilters = {
      page: this.page(),
      limit: 8,
      sort: 'newest'
    };

    if (this.status() !== 'all') {
      filters.status = this.status() as ProductStatus;
    }

    this.productSrv.mine(filters).subscribe({
      next: (res) => {
        if (seq !== this.requestSeq) {
          return;
        }

        this.products.set(res.items);
        this.totalPages.set(res.totalPages);
        this.total.set(res.total);
        this.leaving.set(false);
      },
      error: (res) => {
        if (seq !== this.requestSeq) {
          return;
        }

        this.error.set(res.error?.message ?? 'Si è verificato un errore');
        this.leaving.set(false);
      }
    });
  }

  setStatus(status: ProductStatus | 'all') {
    if (status === (this.pendingStatus ?? this.status())) {
      return;
    }

    clearTimeout(this.leaveTimer);
    this.pendingStatus = status;
    this.leaving.set(true);

    // Lascia completare l'animazione di uscita prima di caricare i nuovi prodotti.
    this.leaveTimer = setTimeout(() => {
      this.status.set(status);
      this.pendingStatus = null;
      this.page.set(1);
      this.fetch();
    }, 160);
  }

  goTo(page: number) {
    if (page < 1 || page > this.totalPages()) {
      return;
    }

    this.page.set(page);
    this.fetch();
  }

  apriCambiaPassword() {
    this.modalSrv.open(CambioPasswordModalComponent, { centered: true }).result.then(
      () => {
        //password cambiata: eventuale messaggio di conferma
      },
      () => {
        //chiuso senza salvare
      }
    )
  }

  apriModificaCard(product: Product) {
    const modal = this.modalSrv.open(HomeModalComponent, { centered: true, scrollable: true });
    modal.componentInstance.product = product;

    modal.result.then(
      () => {
        this.fetch();
      },
      () => {
        // chiuso senza salvare
      }
    )
  }
}
