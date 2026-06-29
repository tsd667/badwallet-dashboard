import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { SessionStore } from './core/state/session.store';
import { BalanceStore } from './core/state/balance.store';
import { ToastComponent } from './shared/components/toast.component';
import { XofPipe } from './shared/pipes/xof.pipe';
import { PhonePipe } from './shared/pipes/phone.pipe';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ToastComponent, XofPipe, PhonePipe],
  template: `
    <app-toast />

    @if (session.isLoggedIn()) {
      <header class="topbar">
        <div class="topbar-inner">
          <a class="brand" [routerLink]="home()">
            <svg class="brand-mark" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <rect x="3" y="3" width="26" height="26" rx="8" fill="url(#bwGold)"/>
              <path d="M16 8l-6 8h5l-1 8 8-10h-5l3-6z" fill="#0d0d14"/>
              <defs>
                <linearGradient id="bwGold" x1="3" y1="3" x2="29" y2="29" gradientUnits="userSpaceOnUse">
                  <stop stop-color="#ffe07a"/><stop offset="1" stop-color="#e7ae2e"/>
                </linearGradient>
              </defs>
            </svg>
            <span class="brand-text">Bad<span class="brand-accent">Wallet</span></span>
          </a>

          <nav class="nav">
            @if (session.isClient()) {
              <a routerLink="/dashboard" routerLinkActive="active">Tableau de bord</a>
              <a routerLink="/transfer" routerLinkActive="active">Transfert</a>
              <a routerLink="/bills/current" routerLinkActive="active">Factures</a>
              <a routerLink="/transactions" routerLinkActive="active">Historique</a>
            }
            @if (session.isAgent()) {
              <a routerLink="/admin/wallets" routerLinkActive="active">Portefeuilles</a>
              <a routerLink="/admin/wallets/create" routerLinkActive="active">Créer</a>
              <a routerLink="/admin/operations" routerLinkActive="active">Dépôt / Retrait</a>
            }
          </nav>

          <div class="topbar-right">
            @if (session.isClient()) {
              <div class="balance-chip">
                <span class="balance-label">Solde</span>
                <span class="balance-value">{{ balanceStore.balance() | xof }}</span>
              </div>
            }
            <div class="who">
              <span class="role">{{ session.isClient() ? 'Client' : 'Agent' }}</span>
              @if (session.wallet()) { <span class="who-sub">{{ session.wallet()!.phoneNumber | phone }}</span> }
            </div>
            <button class="btn btn-ghost btn-sm" (click)="logout()">Quitter</button>
          </div>
        </div>
      </header>
    }

    <main><router-outlet /></main>
  `,
  styles: [`
    .topbar { background: var(--navy); color: #fff; }
    .topbar-inner { max-width: 1100px; margin: 0 auto; padding: 0 24px; height: 64px; display: flex; align-items: center; gap: 24px; }
    .brand { display: flex; align-items: center; gap: 10px; }
    .brand-mark { width: 30px; height: 30px; filter: drop-shadow(0 2px 6px rgba(255,200,60,.35)); }
    .brand-text { font-weight: 800; font-size: 1.2rem; letter-spacing: -.02em; }
    .brand-accent { color: var(--gold); }
    .nav { display: flex; gap: 6px; flex: 1; }
    .nav a { padding: 8px 13px; border-radius: 9px; font-size: .9rem; font-weight: 500; color: #c7cbe0; }
    .nav a:hover { background: var(--navy-700); color: #fff; }
    .nav a.active { background: var(--navy-700); color: var(--gold); }
    .topbar-right { display: flex; align-items: center; gap: 14px; }
    .balance-chip { background: var(--navy-700); padding: 6px 14px; border-radius: 10px; display: flex; flex-direction: column; line-height: 1.1; }
    .balance-label { font-size: .65rem; text-transform: uppercase; color: #9aa0c4; letter-spacing: .05em; }
    .balance-value { font-weight: 800; font-size: .95rem; }
    .who { display: flex; flex-direction: column; line-height: 1.15; text-align: right; }
    .role { font-weight: 700; font-size: .85rem; }
    .who-sub { font-size: .72rem; color: #9aa0c4; }
    @media (max-width: 820px) {
      .topbar-inner { flex-wrap: wrap; height: auto; padding: 10px 16px; gap: 10px; }
      .nav { order: 3; flex-basis: 100%; overflow-x: auto; }
    }
  `],
})
export class AppComponent {
  session = inject(SessionStore);
  balanceStore = inject(BalanceStore);
  private router = inject(Router);

  home = computed(() => (this.session.isAgent() ? '/admin/wallets' : '/dashboard'));

  logout() {
    this.session.logout();
    this.router.navigateByUrl('/login');
  }
}
