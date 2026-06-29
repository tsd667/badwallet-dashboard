import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { WalletApiService } from '../../core/services/wallet-api.service';
import { ToastService } from '../../core/services/toast.service';
import { phoneValidator } from '../../shared/validators/validators';
import { PaymentMethod } from '../../core/models/models';
import { XofPipe } from '../../shared/pipes/xof.pipe';

@Component({
  selector: 'app-operations',
  standalone: true,
  imports: [ReactiveFormsModule, XofPipe],
  template: `
    <div class="container">
      <h2 class="page-title">Dépôt / Retrait</h2>
      <p class="page-sub">Créditer ou débiter le compte d'un client.</p>

      <div class="grid grid-2">
        <!-- Depot -->
        <div class="card">
          <h3 class="card-h">Effectuer un dépôt</h3>
          <form [formGroup]="depositForm" (ngSubmit)="deposit()">
            <div class="field">
              <label>ID du portefeuille</label>
              <input type="number" formControlName="walletId" placeholder="1" />
            </div>
            <div class="field">
              <label>Montant (XOF)</label>
              <input type="number" formControlName="amount" placeholder="50000" />
            </div>
            <div class="field">
              <label>Méthode</label>
              <select formControlName="paymentMethod">
                <option value="CREDIT_CARD">Carte bancaire</option>
                <option value="WALLET_TARGET">Depuis une autre wallet</option>
              </select>
            </div>
            @if (depositForm.controls.paymentMethod.value === 'WALLET_TARGET') {
              <div class="field">
                <label>Numéro de la wallet source</label>
                <input formControlName="sourcePhone" placeholder="+221770000001" />
              </div>
            }
            <button class="btn" [disabled]="depositForm.invalid || dLoading()">
              {{ dLoading() ? '...' : 'Déposer' }}
            </button>
            @if (lastDeposit()) { <p class="ok">Nouveau solde : {{ lastDeposit()! | xof }}</p> }
          </form>
        </div>

        <!-- Retrait -->
        <div class="card">
          <h3 class="card-h">Effectuer un retrait</h3>
          <p class="muted small">Frais : 1% du montant, plafonnés à 5 000 XOF.</p>
          <form [formGroup]="withdrawForm" (ngSubmit)="withdraw()">
            <div class="field">
              <label>Numéro de téléphone</label>
              <input formControlName="phoneNumber" placeholder="+221770000001" />
              @if (withdrawForm.controls.phoneNumber.touched && withdrawForm.controls.phoneNumber.errors?.['phone']) {
                <div class="error-text">Numéro invalide.</div>
              }
            </div>
            <div class="field">
              <label>Montant (XOF)</label>
              <input type="number" formControlName="amount" placeholder="10000" />
            </div>
            <button class="btn btn-coral" [disabled]="withdrawForm.invalid || wLoading()">
              {{ wLoading() ? '...' : 'Retirer' }}
            </button>
            @if (lastWithdraw()) { <p class="ok">Nouveau solde : {{ lastWithdraw()! | xof }}</p> }
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`.card-h { margin:0 0 14px; font-size:1rem; } .small { font-size:.8rem; margin-top:-6px; margin-bottom:14px; }
    .ok { color: var(--green); font-weight:600; font-size:.9rem; margin-top:12px; }`],
})
export class OperationsComponent {
  private fb = inject(FormBuilder);
  private api = inject(WalletApiService);
  private toast = inject(ToastService);

  dLoading = signal(false);
  wLoading = signal(false);
  lastDeposit = signal<number | null>(null);
  lastWithdraw = signal<number | null>(null);

  depositForm = this.fb.group({
    walletId: [null as number | null, [Validators.required, Validators.min(1)]],
    amount: [null as number | null, [Validators.required, Validators.min(1)]],
    paymentMethod: ['CREDIT_CARD' as PaymentMethod, [Validators.required]],
    sourcePhone: [''],
  });

  withdrawForm = this.fb.group({
    phoneNumber: ['', [Validators.required, phoneValidator()]],
    amount: [null as number | null, [Validators.required, Validators.min(1)]],
  });

  deposit() {
    if (this.depositForm.invalid) { this.depositForm.markAllAsTouched(); return; }
    const v = this.depositForm.getRawValue();
    this.dLoading.set(true);
    this.lastDeposit.set(null);
    this.api.deposit(Number(v.walletId), {
      amount: Number(v.amount),
      paymentMethod: v.paymentMethod as PaymentMethod,
      sourcePhone: v.paymentMethod === 'WALLET_TARGET' ? (v.sourcePhone || undefined) : undefined,
    }).subscribe({
      next: (w) => { this.lastDeposit.set(w.balance); this.toast.success('Dépôt effectué.'); this.dLoading.set(false); },
      error: () => this.dLoading.set(false),
    });
  }

  withdraw() {
    if (this.withdrawForm.invalid) { this.withdrawForm.markAllAsTouched(); return; }
    const v = this.withdrawForm.getRawValue();
    this.wLoading.set(true);
    this.lastWithdraw.set(null);
    this.api.withdraw({ phoneNumber: v.phoneNumber!, amount: Number(v.amount) }).subscribe({
      next: (w) => { this.lastWithdraw.set(w.balance); this.toast.success('Retrait effectué.'); this.wLoading.set(false); },
      error: () => this.wLoading.set(false),
    });
  }
}
