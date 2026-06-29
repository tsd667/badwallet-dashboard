import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { WalletApiService } from '../../core/services/wallet-api.service';
import { SessionStore } from '../../core/state/session.store';
import { BalanceStore } from '../../core/state/balance.store';
import { ToastService } from '../../core/services/toast.service';
import { phoneValidator } from '../../shared/validators/validators';
import { Role } from '../../core/models/models';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="auth-wrap">
      <div class="auth-card card">
        <div class="brand-login">
          <svg class="brand-mark-lg" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <rect x="3" y="3" width="26" height="26" rx="8" fill="url(#bwGold2)"/>
            <path d="M16 8l-6 8h5l-1 8 8-10h-5l3-6z" fill="#0d0d14"/>
            <defs>
              <linearGradient id="bwGold2" x1="3" y1="3" x2="29" y2="29" gradientUnits="userSpaceOnUse">
                <stop stop-color="#ffe07a"/><stop offset="1" stop-color="#e7ae2e"/>
              </linearGradient>
            </defs>
          </svg>
          <h1 class="brand-title">Bad<span class="brand-accent">Wallet</span></h1>
        </div>
        <p class="page-sub">Connexion à l'espace de gestion</p>

        <div class="role-switch">
          <button type="button" class="role-btn" [class.on]="role()==='CLIENT'" (click)="setRole('CLIENT')">Client</button>
          <button type="button" class="role-btn" [class.on]="role()==='AGENT'" (click)="setRole('AGENT')">Agent de guichet</button>
        </div>

        @if (role()==='CLIENT') {
          <form [formGroup]="form" (ngSubmit)="loginClient()">
            <div class="field">
              <label>Numéro de téléphone</label>
              <input formControlName="phone" placeholder="+221770000003" />
              @if (form.controls.phone.touched && form.controls.phone.invalid) {
                <div class="error-text">Format attendu : +221 suivi de 9 chiffres</div>
              }
            </div>
            <button class="btn" style="width:100%" [disabled]="form.invalid || loading()">
              {{ loading() ? 'Connexion...' : 'Se connecter' }}
            </button>
          </form>
          <p class="hint">Astuce : lancez d'abord le seed côté API, puis essayez +221770000003.</p>
        } @else {
          <p class="muted" style="margin:18px 0">Accès à la gestion opérationnelle des portefeuilles (listing, création, dépôt, retrait).</p>
          <button class="btn btn-coral" style="width:100%" (click)="loginAgent()">Entrer comme Agent</button>
        }
      </div>
    </div>
  `,
  styles: [`
    .auth-wrap { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px;
      background: radial-gradient(1200px 600px at 50% -10%, #2a3160 0%, var(--navy) 60%); }
    .auth-card { width: 100%; max-width: 400px; }
    .brand-login { display: flex; align-items: center; gap: 12px; margin-bottom: 4px; }
    .brand-mark-lg { width: 44px; height: 44px; filter: drop-shadow(0 3px 10px rgba(255,200,60,.4)); }
    .brand-title { font-size: 1.9rem; font-weight: 800; margin: 0; }
    .brand-accent { color: var(--gold); }
    .role-switch { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 20px 0 22px; background: var(--bg); padding: 5px; border-radius: 12px; }
    .role-btn { border: none; background: transparent; padding: 11px; border-radius: 9px; font-weight: 600; font-size: .9rem; color: var(--muted); }
    .role-btn.on { background: var(--gold); color: #1a1405; box-shadow: var(--shadow); }
    .hint { font-size: .78rem; color: var(--muted); margin-top: 14px; }
  `],
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private api = inject(WalletApiService);
  private session = inject(SessionStore);
  private balanceStore = inject(BalanceStore);
  private toast = inject(ToastService);
  private router = inject(Router);

  role = signal<Role>('CLIENT');
  loading = signal(false);

  form = this.fb.group({
    phone: ['', [Validators.required, phoneValidator()]],
  });

  setRole(r: Role) { this.role.set(r); }

  loginAgent() {
    this.session.loginAgent();
    this.router.navigateByUrl('/admin/wallets');
  }

  loginClient() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const phone = this.form.controls.phone.value!;
    this.loading.set(true);
    this.api.getByPhone(phone).subscribe({
      next: (wallet) => {
        this.session.loginClient({ id: wallet.id, phoneNumber: wallet.phoneNumber, code: wallet.code });
        this.balanceStore.set(wallet.balance);
        this.toast.success('Bienvenue ' + wallet.phoneNumber);
        this.router.navigateByUrl('/dashboard');
      },
      error: () => this.loading.set(false),
    });
  }
}
