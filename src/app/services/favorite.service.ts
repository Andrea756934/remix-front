import { HttpClient, HttpParams } from "@angular/common/http";
import { computed, inject, Injectable, signal } from "@angular/core";
import { ProductList } from "../entities";

@Injectable({
    providedIn: 'root'
})
export class FavoriteService {
    protected http = inject(HttpClient);

    private id = signal<Set<string>>(new Set());
    loaded = signal(false);
    count = computed(() => this.id().size);

    list(page = 1, limit = 12) {
        return this.http.get<ProductList>('/api/favorite', { params: this.toParams({ page, limit }) });
    }

    listById() {
        return this.http.get<string[]>('/api/favorite/id');
    }

    add(id: string) {
        return this.http.put<void>(`/api/favorite/${id}`, {});
    }

    remove(id: string) {
        return this.http.delete<void>(`/api/favorite/${id}`);
    }

    load() {
        this.listById().subscribe({
            next: (id) => {
                this.id.set(new Set(id));
                this.loaded.set(true);
            },
            error: () => { }
        });
    }

    reset() {
        this.id.set(new Set());
        this.loaded.set(false);
    }

    has(id: string) {
        return this.id().has(id);
    }

    // aggiornamento ottimistico: la stella cambia subito, torna indietro se il server fallisce
    toggle(id: string) {
        const adding = !this.has(id);
        this.setLocal(id, adding);

        const request = adding ? this.add(id) : this.remove(id);
        request.subscribe({
            error: () => this.setLocal(id, !adding)
        });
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

    private setLocal(id: string, present: boolean) {
        this.id.update(ids => {
            const next = new Set(ids);
            present ? next.add(id) : next.delete(id);
            return next;
        });
    }
}