import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { productService } from '../../services/product.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { Product, ProductCondition } from '../../entities';

@Component({
  selector: 'app-home-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './home-modal.component.html',
  styleUrl: './home-modal.component.css',
})
export class HomeModalComponent {
  private fb = inject(FormBuilder);
  private productSrv = inject(productService);
  activeModal = inject(NgbActiveModal);

  product?: Product;
  error = signal<string | null>(null);
  inCorso = signal(false);
  caricamentoFoto = signal(false);
  images = signal<string[]>([]);
  categorie = signal<string[]>([]);

  condizioni: { value: ProductCondition, label: string }[] = [
    { value: 'new_with_tag', label: 'Nuovo con cartellino' },
    { value: 'new', label: 'Nuovo' },
    { value: 'very_good', label: 'Ottimo' },
    { value: 'good', label: 'Buono' },
    { value: 'satisfactory', label: 'Soddisfacente' }
  ];

  form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(80)]],
    description: ['', [Validators.required, Validators.maxLength(1000)]],
    price: [0, [Validators.required, Validators.min(0.5)]],
    category: ['', Validators.required],
    condition: ['good' as ProductCondition, Validators.required],
    brand: [''],
    size: ['']
  });

  constructor() {
    this.productSrv.categories().subscribe(categorie => this.categorie.set(categorie));
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (!file || this.images().length >= 5) {
      return;
    }

    this.caricamentoFoto.set(true);
    this.productSrv.uploadImage(file).subscribe({
      next: url => {
        this.images.update(images => [...images, url]),
          this.caricamentoFoto.set(false),
          input.value = ''
      },
      error: () => {
        this.caricamentoFoto.set(false),
          this.error.set('Caricamento della foto non riuscita')
      }
    });
  }

  rimuoviFoto(index: number) {
    this.images.update(images => images.filter((_, i) => i !== index));
  }

  onSubmit() {
    if (this.form.invalid || this.images().length === 0) {
      return;
    }

    const { brand, size, ...rest } = this.form.getRawValue();
    const data = {
      ...rest,
      ...(brand && { brand }),
      ...(size && { size }),
      images: this.images()
    };

    this.inCorso.set(true);
    this.error.set(null);

    const request = this.product
      ? this.productSrv.update(this.product.id, data)
      : this.productSrv.add(data);

    request.subscribe({
      next: (product) => {
        this.inCorso.set(false),
          this.activeModal.close(product)
      },
      error: (err) => {
        this.inCorso.set(false),
          this.error.set(err.error?.message ?? (this.product
            ? 'Errore durante la modifica dell\'annuncio'
            : 'Errore durante la creazione dell\'annuncio')
          );
      }
    });
  }

  ngOnInit() {
    if (!this.product) {
      return;
    }

    this.form.patchValue({
      title: this.product.title,
      description: this.product.description,
      price: this.product.price,
      category: this.product.category,
      condition: this.product.condition,
      brand: this.product.brand ?? '',
      size: this.product.size ?? ''
    });

    this.images.set([...this.product.images]);
  }
}
