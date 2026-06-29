import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WalletApiService } from '../../core/services/wallet-api.service';
import { SessionStore } from '../../core/state/session.store';
import { TransactionResponse } from '../../core/models/models';
import { XofPipe } from '../../shared/pipes/xof.pipe';
import { LoaderComponent } from '../../shared/components/loader.component';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-bills-history',
  standalone: true,
  imports: [RouterLink, XofPipe, LoaderComponent, DatePipe],
  template: `
    <div class="container">
      <div class="card-head" style="margin-bottom:6px">
        <h2 class="page-title">Historique des paiements</h2>
        <a class="muted" routerLink="/bills/current">← Factures impayées</a>
      </div>
      <p class="page-sub">Toutes vos factures réglées (mouvements de type PAYMENT).</p>

      <div class="card">
        @if (loading()) {
          <app-loader />
        } @else if (payments().length === 0) {
          <p class="muted">Aucun paiement de facture pour le moment.</p>
        } @else {
          <table>
            <thead><tr><th>Référence / Service</th><th>Description</th><th>Date</th><th style="text-align:right">Montant</th></tr></thead>
            <tbody>
              @for (p of payments(); track $index) {
                <tr>
                  <td>{{ p.reference || '—' }}</td>
                  <td>{{ p.description }}</td>
                  <td class="muted">{{ p.occurredAt | date:'dd/MM/yyyy HH:mm' }}</td>
                  <td style="text-align:right" class="amount-debit">-{{ p.amount | xof }}</td>
                </tr>
              }
            </tbody>
          </table>
        }
      </div>
    </div>
  `,
  styles: [`.card-head { display:flex; justify-content:space-between; align-items:center; }`],
})
export class BillsHistoryComponent implements OnInit {
  private api = inject(WalletApiService);
  private session = inject(SessionStore);

  private txns = signal<TransactionResponse[]>([]);
  loading = signal(true);

  payments = computed(() => this.txns().filter((t) => t.type === 'PAYMENT').reverse());

  ngOnInit() {
    this.api.transactions(this.session.wallet()!.phoneNumber).subscribe({
      next: (list) => { this.txns.set(list); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
