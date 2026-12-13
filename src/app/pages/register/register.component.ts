import { Component, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { AddressInput } from '../../entities';
import { LiquidTransitionService } from '../../services/liquid-transition.service';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authSrv = inject(AuthService);
  private liquid = inject(LiquidTransitionService);

  loading = signal(false);
  errorMessage = signal<string | null>(null);

  form = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    picture: ['', [Validators.required, Validators.pattern(/^https?:\/\/.+/)]],
    username: ['', [Validators.required, Validators.email]],
    password: [
      '',
      [
        Validators.required,
        // stessa regola del backend: minuscola, maiuscola, numero, speciale, almeno 8 caratteri
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/),
      ],
    ],
    addresses: this.fb.array([]),
  });

  get addresses() {
    return this.form.get('addresses') as FormArray;
  }

  addAddress() {
    if (this.addresses.length >= 5) {
      return;
    }

    this.addresses.push(
      this.fb.group({
        fullName: ['', [Validators.required, Validators.maxLength(100)]],
        street: ['', [Validators.required, Validators.maxLength(150)]],
        city: ['', [Validators.required, Validators.maxLength(80)]],
        country: ['IT', [Validators.required, Validators.minLength(2), Validators.maxLength(2)]],
        phone: ['', Validators.maxLength(20)],
      }),
    );
  }

  removeAddress(index: number) {
    this.addresses.removeAt(index);
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { firstName, lastName, picture, username, password, addresses } = this.form.getRawValue();

    // il telefono vuoto non va inviato
    const cleanAddresses: AddressInput[] = (addresses as any[]).map((address) => ({
      fullName: address.fullName,
      street: address.street,
      city: address.city,
      country: address.country.toUpperCase(),
      ...(address.phone && { phone: address.phone }),
    }));

    this.loading.set(true);
    this.errorMessage.set(null);

    this.authSrv
      .register(firstName!, lastName!, picture!, username!, password!, cleanAddresses)
      .subscribe({
        next: () => void this.liquid.go('/login', 'right'),
        error: (err) => {
          this.loading.set(false);
          this.errorMessage.set(
            err.error?.error === 'userExistsError'
              ? 'Esiste già un account con questa email'
              : 'Registrazione non riuscita, controlla i dati inseriti',
          );
        },
      });
  }

  switchToLogin(event: MouseEvent) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }

    event.preventDefault();
    void this.liquid.go('/login', 'right');
  }
}
