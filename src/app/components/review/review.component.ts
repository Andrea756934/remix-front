import { DatePipe } from '@angular/common';
import { Component, inject, input, OnInit, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Review } from '../../entities';
import { AuthService } from '../../services/auth.service';
import { ReviewService } from '../../services/review.service';

@Component({
  selector: 'app-review',
  imports: [DatePipe, ReactiveFormsModule],
  templateUrl: './review.component.html',
  styleUrl: './review.component.css',
})
export class ReviewComponent {
  protected reviewSrv = inject(ReviewService);
  protected authSrv = inject(AuthService);

  type = input.required<'user' | 'product'>();
  targetId = input.required<string>();

  reviews = signal<Review[]>([]);
  average = signal(0);
  count = signal(0);
  page = signal(1);
  totalPages = signal(1);

  rating = signal(0);
  hover = signal(0);
  comment = new FormControl('', { nonNullable: true, validators: [Validators.maxLength(500)] });
  sending = signal(false);
  error = signal<string | null>(null);
  success = signal(false);

  stars = [1, 2, 3, 4, 5];

  ngOnInit() {
    this.fetch();
  }

  fetch(append = false) {
    this.request(this.page()).subscribe({
      next: (res) => {
        this.reviews.update(current => append ? [...current, ...res.items] : res.items);
        this.average.set(res.averageRating);
        this.count.set(res.ratingsCount);
        this.totalPages.set(res.totalPages);
      },
      error: () => this.reviews.set([])
    });
  }

  more() {
    this.page.update(page => page + 1);
    this.fetch(true);
  }

  submit() {
    if(this.rating() === 0 || this.comment.invalid || this.sending()) {
      return;
    }

    const review = {
      rating: this.rating(),
      ...(this.comment.value.trim() && { comment: this.comment.value.trim() })
    };

    this.sending.set(true);
    this.error.set(null);

    const request = this.type() === 'user'
      ? this.reviewSrv.addReviewUser(this.targetId(), review)
      : this.reviewSrv.addReviewProduct(this.targetId(), review);

    request.subscribe({
      next: () => {
        this.sending.set(false);
        this.success.set(true);
        this.rating.set(0);
        this.comment.reset();
        this.page.set(1);
        this.fetch();
      },
      error: (res) => {
        this.sending.set(false);
        this.error.set(
          res.status === 403 ? 'Puoi recensire solo dopo aver ricevuto un ordine da questo venditore'
            : res.status === 409 ? 'Hai già lasciato una recensione'
            : (res.error?.message ?? 'Recensione non inviata')
        );
      }
    });
  }

  authorName(review: Review) {
    return typeof review.author === 'string' ? 'Utente' : review.author.fullname;
  }

  private request(page: number) {
    return this.type() === 'user'
      ? this.reviewSrv.reviewsUser(this.targetId(), page, 5)
      : this.reviewSrv.reviewsProduct(this.targetId(), page, 5);
  }
}
