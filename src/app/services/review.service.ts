import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Review, ReviewInput, ReviewList } from "../entities";

@Injectable({
    providedIn: 'root'
})
export class ReviewService {
    protected http = inject(HttpClient);

    reviewsUser(id: string, page?: number, limit?: number) {
        return this.http.get<ReviewList>(`/api/review/${id}/user`, {
            params: this.toParams({ page, limit })
        });
    }

    reviewsProduct(id: string, page?: number, limit?: number) {
        return this.http.get<ReviewList>(`/api/review/${id}/product`, {
            params: this.toParams({ page, limit })
        });
    }

    addReviewUser(id: string, review: ReviewInput) {
        return this.http.post<Review>(`/api/review/${id}/user`, review);
    }

    addReviewProduct(id: string, review: ReviewInput) {
        return this.http.post<Review>(`/api/review/${id}/product`, review);
    }

    private toParams(filters: object): HttpParams {
        let params = new HttpParams();
        for (const [key, value] of Object.entries(filters)) {
            if (value !== undefined && value !== null && value !== '') {
                params = params.set(key, String(value));
            }
        }
        return params;
    }
}