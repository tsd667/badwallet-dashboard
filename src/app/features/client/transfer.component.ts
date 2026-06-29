import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { WalletApiService } from '../../core/services/wallet-api.service';
import { SessionStore } from '../../core/state/session.store';
import { BalanceStore } from '../../core/state/balance.store';
import { ToastService } from '../../core/services/toast.service';
import { phoneValidator, differentPhoneValidator } from '../../shared/validators/validators';

@Component({
  selector: 'app-transfer',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="container narrow">
      <h2 class="page-title">Transfert d'argent</h2>
      <p class="page-sub">Envoyez de l'argent à un autre numéro BadWallet.</p>

      <div class="card">
        <form [formGroup]="form" (ngSubmit)="submit()">
          <div class="field">
            <label>Numéro du destinataire</label>
            <input formControlName="receiverPhone" placeholder="+221770000002" />
            @if (form.controls.receiverPhone.touched && form.controls.receiverPhone.errors?.['phone']) {
              <div class="error-text">Numéro invalide (format +221XXXXXXXXX).</div>
            }
            @if (form.controls.receiverPhone.errors?.['samePhone']) {
              <div class="error-text">Vous ne pouvez pas transférer vers votre propre numéro.</div>
            }
          </div>
          <div class="field">
            <label>Montant (XOF)</label>
            <input type="number" formControlName="amount" placeholder="2000" />
            @if (form.controls.amount.touched && form.controls.amount.invalid) {
              <div class="error-text">Le montant doit être supérieur à 0.</div>
            }
          </div>
          <button class="btn" [disabled]="form.invalid || loading()">
            {{ loading() ? 'Envoi...' : 'Envoyer' }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`.narrow { max-width: 560px; }`],
})
export class TransferComponent {
  private fb = inject(FormBuilder);
  private api = inject(WalletApiService);
  private session = inject(SessionStore);
  private balanceStore = inject(BalanceStore);
  private toast = inject(ToastService);

  loading = signal(false);

  form = this.fb.group({
    receiverPhone: ['', [Validators.required, phoneValidator(), differentPhoneValidator(() => this.session.wallet()?.phoneNumber)]],
    amount: [null as number | null, [Validators.required, Validators.min(1)]],
  });

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    const sender = this.session.wallet()!.phoneNumber;
    this.api.transfer({
      senderPhone: sender,
      receiverPhone: this.form.controls.receiverPhone.value!,
      amount: Number(this.form.controls.amount.value),
    }).subscribe({
      next: (res) => {
        this.balanceStore.set(res.senderBalance);
        this.toast.success('Transfert effectué. Nouveau solde affiché.');
        this.form.reset();
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
