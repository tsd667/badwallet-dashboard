import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { WalletApiService } from '../../core/services/wallet-api.service';
import { ToastService } from '../../core/services/toast.service';
import { phoneValidator } from '../../shared/validators/validators';
import { Currency } from '../../core/models/models';

@Component({
  selector: 'app-wallet-create',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="container narrow">
      <div class="card-head" style="margin-bottom:6px">
        <h2 class="page-title">Créer un portefeuille</h2>
        <a class="muted" routerLink="/admin/wallets">← Retour à la liste</a>
      </div>
      <p class="page-sub">Inscription d'un nouveau client BadWallet.</p>

      <div class="card">
        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="field">
            <label>Numéro de téléphone</label>
            <input formControlName="phoneNumber" placeholder="+221779998877" />
            @if (form.controls.phoneNumber.touched && form.controls.phoneNumber.errors?.['phone']) {
              <div class="error-text">Format attendu : +221 suivi de 9 chiffres.</div>
            }
          </div>
          <div class="field">
            <label>Email</label>
            <input type="email" formControlName="email" placeholder="client@gmail.com" />
            @if (form.controls.email.touched && form.controls.email.errors?.['email']) {
              <div class="error-text">Email invalide.</div>
            }
          </div>
          <div class="grid grid-2">
            <div class="field">
              <label>Solde initial (XOF)</label>
              <input type="number" formControlName="initialBalance" placeholder="25000" />
            </div>
            <div class="field">
              <label>Devise</label>
              <select formControlName="currency">
                <option value="XOF">XOF</option>
                <option value="EUR">EUR</option>
                <option value="USD">USD</option>
              </select>
            </div>
          </div>
          <div class="field">
            <label>Code (optionnel)</label>
            <input formControlName="code" placeholder="WLT-TEST001" />
          </div>
          <button class="btn" [disabled]="form.invalid || loading()">
            {{ loading() ? 'Création...' : 'Créer le portefeuille' }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`.narrow { max-width: 600px; } .card-head { display:flex; justify-content:space-between; align-items:center; }`],
})
export class WalletCreateComponent {
  private fb = inject(FormBuilder);
  private api = inject(WalletApiService);
  private toast = inject(ToastService);
  private router = inject(Router);

  loading = signal(false);

  form = this.fb.group({
    phoneNumber: ['', [Validators.required, phoneValidator()]],
    email: ['', [Validators.email]],
    initialBalance: [0, [Validators.min(0)]],
    currency: ['XOF' as Currency, [Validators.required]],
    code: [''],
  });

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    const v = this.form.getRawValue();
    this.api.create({
      phoneNumber: v.phoneNumber!,
      email: v.email!,
      initialBalance: Number(v.initialBalance),
      currency: v.currency as Currency,
      code: v.code || undefined,
    }).subscribe({
      next: (w) => {
        this.toast.success('Portefeuille ' + w.code + ' créé.');
        this.router.navigateByUrl('/admin/wallets');
      },
      error: () => this.loading.set(false),
    });
  }
}
