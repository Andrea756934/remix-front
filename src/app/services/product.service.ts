import { HttpClient, HttpParams } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { ImageUploadSignature, MyProductFilters, Product, ProductFilters, ProductInput, ProductList, ProductUpdate } from "../entities";
import { map, switchMap } from "rxjs";

@Injectable({
    providedIn: 'root'
})
export class productService {
    protected http = inject(HttpClient);

    list(filters: ProductFilters = {}) {
        return this.http.get<ProductList>('/api/product', { params: this.toParams(filters) });
    }

    mine(filters: MyProductFilters = {}) {
        return this.http.get<ProductList>('/api/product/mine', { params: this.toParams(filters) });
    }

    findById(id: string) {
        return this.http.get<Product>(`/api/product/${id}`);
    }

    add(product: ProductInput) {
        return this.http.post<Product>('/api/product', product);
    }

    categories() {
        return this.http.get<string[]>('/api/product/category');
    }

    update(id: string, changes: ProductUpdate) {
        return this.http.put<Product>(`/api/product/${id}`, changes);
    }

    signImage() {
        return this.http.post<ImageUploadSignature>('/api/product/images/sign', {});
    }

    uploadImage(file: File) {
        return this.signImage().pipe(
            switchMap(sig => {
                const data = new FormData();
                data.append('file', file);
                data.append('api_key', sig.apiKey);
                data.append('timestamp', String(sig.timestamp));
                data.append('signature', sig.signature);
                data.append('folder', sig.folder);

                return this.http.post<{ secure_url: string }>(
                    `https://api.cloudinary.com/v1_1/${sig.cloudName}/image/upload`,
                    data
                );
            }),
            map(res => res.secure_url)
        );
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