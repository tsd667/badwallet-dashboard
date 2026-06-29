import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WalletApiService } from '../../core/services/wallet-api.service';
import { SessionStore } from '../../core/state/session.store';
import { BalanceStore } from '../../core/state/balance.store';
import { TransactionResponse } from '../../core/models/models';
import { XofPipe } from '../../shared/pipes/xof.pipe';
import { PhonePipe } from '../../shared/pipes/phone.pipe';
import { BarChartComponent } from '../../shared/components/bar-chart.component';
import { DatePipe } from '@angular/common';
import { LoaderComponent } from '../../shared/components/loader.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, XofPipe, PhonePipe, BarChartComponent, LoaderComponent, DatePipe],
  template: `
    <div class="container">
      <h2 class="page-title">Tableau de bord</h2>
      <p class="page-sub">{{ session.wallet()?.phoneNumber | phone }} · {{ session.wallet()?.code }}</p>

      <div class="grid grid-2">
        <div class="card hero">
          <span class="hero-label">Solde actuel</span>
          <span class="hero-amount">{{ balanceStore.balance() | xof }}</span>
          <div class="hero-actions">
            <a class="btn btn-sm" routerLink="/transfer">Transférer</a>
            <a class="btn btn-sm btn-ghost" routerLink="/bills/current">Payer une facture</a>
          </div>
        </div>

        <div class="card">
          <h3 class="card-h">Revenus vs Dépenses</h3>
          <app-bar-chart [credits]="credits()" [debits]="debits()" />
        </div>
      </div>

      <div class="card" style="margin-top:18px">
        <div class="card-head">
          <h3 class="card-h">Dernières transactions</h3>
          <a class="muted" routerLink="/transactions">Tout voir →</a>
        </div>
        @if (loading()) {
          <app-loader />
        } @else if (recent().length === 0) {
          <p class="muted">Aucune transaction pour le moment.</p>
        } @else {
          <table>
            <thead><tr><th>Type</th><th>Description</th><th>Date</th><th style="text-align:right">Montant</th></tr></thead>
            <tbody>
              @for (t of recent(); track $index) {
                <tr>
                  <td><span class="badge" [class.badge-credit]="t.direction==='CREDIT'" [class.badge-debit]="t.direction==='DEBIT'">{{ t.type }}</span></td>
                  <td>{{ t.description }}</td>
                  <td class="muted">{{ t.occurredAt | date:'dd/MM/yyyy HH:mm' }}</td>
                  <td style="text-align:right" [class.amount-credit]="t.direction==='CREDIT'" [class.amount-debit]="t.direction==='DEBIT'">
                    {{ t.direction==='CREDIT' ? '+' : '-' }}{{ t.amount | xof }}
                  </td>
                </tr>
              }
            </tbody>
          </table>
        }
      </div>
    </div>
  `,
  styles: [`
    .hero { background: linear-gradient(135deg, var(--navy), var(--navy-700)); color: #fff; }
    .hero-label { font-size: .8rem; color: #9aa0c4; text-transform: uppercase; letter-spacing: .05em; }
    .hero-amount { display: block; font-size: 2.4rem; font-weight: 800; margin: 8px 0 18px; }
    .hero-actions { display: flex; gap: 10px; }
    .hero .btn-ghost { color: #fff; border-color: rgba(255,255,255,.3); }
    .card-h { margin: 0 0 14px; font-size: 1rem; }
    .card-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
  `],
})
export class DashboardComponent implements OnInit {
  private api = inject(WalletApiService);
  session = inject(SessionStore);
  balanceStore = inject(BalanceStore);

  private txns = signal<TransactionResponse[]>([]);
  loading = signal(true);

  recent = computed(() => [...this.txns()].reverse().slice(0, 6));
  credits = computed(() => this.txns().filter((t) => t.direction === 'CREDIT').reduce((s, t) => s + t.amount, 0));
  debits = computed(() => this.txns().filter((t) => t.direction === 'DEBIT').reduce((s, t) => s + t.amount, 0));

  ngOnInit() {
    const phone = this.session.wallet()!.phoneNumber;
    this.balanceStore.refresh(phone);
    this.api.transactions(phone).subscribe({
      next: (list) => { this.txns.set(list); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
