import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { productService } from '../../services/product.service';
import { UserService } from '../../services/user.service';
import { ChatService } from '../../services/chat.service';
import { AuthService } from '../../services/auth.service';
import { Product, ProductCondition, Review, User } from '../../entities';
import { ReviewService } from '../../services/review.service';
import { NavbarComponent } from '../../components/nav-bar/nav-bar.component';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Router } from '@angular/router';

const FEE_PERCENT = 5;

@Component({
  selector: 'app-product',
  imports: [
    NavbarComponent,
    RouterLink,
    CurrencyPipe,
    DatePipe
  ],
  templateUrl: './product.component.html',
  styleUrl: './product.component.css',
})
export class ProductComponent {
  protected route = inject(ActivatedRoute);
  protected router = inject(Router);
  protected productSrv = inject(productService);
  protected reviewSrv = inject(ReviewService);
  protected userSrv = inject(UserService);
  protected authSrv = inject(AuthService);
  protected chatSrv = inject(ChatService);

  product = signal<Product | null>(null);
  seller = signal<User | null>(null);
  reviews = signal<Review[]>([]);
  averageRating = signal(0);
  ratingsCount = signal(0);
  selectedImage = signal(0);
  error = signal<string | null>(null);
  contacting = signal(false);

  conditions: Record<ProductCondition, string> = {
    new_with_tag: 'Nuovo con cartellino',
    new: 'Nuovo',
    very_good: 'Ottimo',
    good: 'Buono',
    satisfactory: 'Discreto'
  };

  sellerId = computed(() => {
    const seller = this.product()?.isSeller;
    return typeof seller === 'string' ? seller : seller?.id;
  });

  IsOwner = computed(() => !!this.sellerId() && this.sellerId() === this.authSrv.currentUser()?.id);

  priceWithFee = computed(() => {
    const cents = Math.round((this.product()?.price ?? 0) * 100);
    const fee = Math.round(cents * FEE_PERCENT / 100);
    return (cents + fee) / 100;
  });

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.selectedImage.set(0);
        this.fetch(id);
      }
    });
  }

  fetch(id: string) {
    this.productSrv.findById(id).subscribe({
      next: (product) => {
        this.product.set(product);
        this.error.set(null);
        this.fetchSeller();
        this.fetchReviews(id);
      },
      error: (res) => {
        this.product.set(null);
        this.error.set(res.status === 404 ? 'Annuncio non trovato' : (res.error?.message ?? 'Si è verificato un errore'));
      }
    });
  }

  fetchSeller() {
    const id = this.sellerId();
    if (!id) {
      return;
    }

    this.userSrv.findById(id).subscribe({
      next: (user) => {
        this.seller.set(user);
      },
      error: () => {
        this.seller.set(null);
      }
    });
  }

  fetchReviews(id: string) {
    this.reviewSrv.reviewsProduct(id, 1, 5).subscribe({
      next: (res) => {
        this.reviews.set(res.items);
        this.averageRating.set(res.averageRating);
        this.ratingsCount.set(res.ratingsCount);
      },
      error: () => {
        this.reviews.set([]);
      }
    });
  }

  contactSeller() {
    const prodotto = this.product();
    if (!prodotto || this.contacting()) {
      return;
    }

    // senza login si va alla pagina di accesso 
    if (!this.authSrv.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }

    this.contacting.set(true);
    this.chatSrv.start(prodotto.id).subscribe({
      next: (conversation) => {
        this.contacting.set(false);
        this.router.navigate(['/chat', conversation.id]);
      },
      error: (res) => {
        this.contacting.set(false);
        this.error.set(res.error?.message ?? 'Impossibile aprire la chat');
      }
    });
  }

  selectImage(index: number) {
    this.selectedImage.set(index);
  }

  authorName(review: Review) {
    return typeof review.author === 'string' ? 'Utente' : review.author.fullname;
  }
}
