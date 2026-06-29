import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { WalletApiService } from '../../core/services/wallet-api.service';
import { SessionStore } from '../../core/state/session.store';
import { TransactionResponse } from '../../core/models/models';
import { XofPipe } from '../../shared/pipes/xof.pipe';
import { LoaderComponent } from '../../shared/components/loader.component';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [FormsModule, XofPipe, LoaderComponent, DatePipe],
  template: `
    <div class="container">
      <h2 class="page-title">Historique des transactions</h2>
      <p class="page-sub">Tous les mouvements de votre portefeuille.</p>

      <div class="card">
        <div class="filters">
          <div>
            <label>Type</label>
            <select [(ngModel)]="typeFilter">
              <option value="ALL">Tous</option>
              <option value="CREDIT">Crédits</option>
              <option value="DEBIT">Débits</option>
            </select>
          </div>
          <div>
            <label>À partir du</label>
            <input type="date" [(ngModel)]="fromDate" />
          </div>
          <div>
            <label>Jusqu'au</label>
            <input type="date" [(ngModel)]="toDate" />
          </div>
        </div>

        @if (loading()) {
          <app-loader />
        } @else if (filtered().length === 0) {
          <p class="muted">Aucune transaction ne correspond.</p>
        } @else {
          <table>
            <thead><tr><th>Type</th><th>Description</th><th>Référence</th><th>Date</th><th style="text-align:right">Montant</th></tr></thead>
            <tbody>
              @for (t of filtered(); track $index) {
                <tr>
                  <td><span class="badge" [class.badge-credit]="t.direction==='CREDIT'" [class.badge-debit]="t.direction==='DEBIT'">{{ t.type }}</span></td>
                  <td>{{ t.description }}</td>
                  <td class="muted">{{ t.reference || '—' }}</td>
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
  styles: [`.filters { display:grid; grid-template-columns: repeat(3,1fr); gap:14px; margin-bottom:18px; }
    @media (max-width:640px){ .filters { grid-template-columns:1fr; } }`],
})
export class TransactionsComponent implements OnInit {
  private api = inject(WalletApiService);
  private session = inject(SessionStore);

  private txns = signal<TransactionResponse[]>([]);
  loading = signal(true);

  typeFilter = signal('ALL');
  fromDate = signal('');
  toDate = signal('');

  filtered = computed(() => {
    return this.txns().filter((t) => {
      if (this.typeFilter() !== 'ALL' && t.direction !== this.typeFilter()) { return false; }
      const d = t.occurredAt.substring(0, 10);
      if (this.fromDate() && d < this.fromDate()) { return false; }
      if (this.toDate() && d > this.toDate()) { return false; }
      return true;
    }).reverse();
  });

  ngOnInit() {
    this.api.transactions(this.session.wallet()!.phoneNumber).subscribe({
      next: (list) => { this.txns.set(list); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
