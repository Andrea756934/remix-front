import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { UserService } from '../../services/user.service';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;

function passwordMatch(group: AbstractControl): ValidationErrors | null {
  const nuova = group.get('nuovaPassword')?.value;
  const conferma = group.get('confermaNuovaPassword')?.value;
  return nuova === conferma ? null : { mismatch: true };
}

@Component({
  selector: 'app-cambio-password-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './cambio-password-modal.component.html',
  styleUrl: './cambio-password-modal.component.css',
})
export class CambioPasswordModalComponent {
  private fb = inject(FormBuilder);
  private userSrv = inject(UserService);
  activeModal = inject(NgbActiveModal);

  error = signal<string | null>(null);
  inCorso = signal(false);

  form = this.fb.nonNullable.group({
    vecchiaPassword: ['', Validators.required],
    nuovaPassword: ['', [Validators.required, Validators.pattern(PASSWORD_REGEX)]],
    confermaNuovaPassword: ['', Validators.required]
  }, { validators: passwordMatch });

  onSubmit() {
    if (this.form.invalid) {
      return this.form.markAllAsTouched();
    }

    this.inCorso.set(false);
    this.error.set(null);

    this.userSrv.changePassword(this.form.getRawValue()).subscribe({
      next: () => {
        this.inCorso.set(false),
          this.activeModal.close(true)
      },
      error: (err) => {
        this.inCorso.set(false),
          this.error.set(
            err.error?.error === 'InvalidPasswordError'
              ? 'the actual password is not correct'
              : err.error?.message ?? 'Error during the password change'
          );
      }
    });
  }
}
