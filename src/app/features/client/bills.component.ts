import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BillingApiService } from '../../core/services/billing-api.service';
import { WalletApiService } from '../../core/services/wallet-api.service';
import { SessionStore } from '../../core/state/session.store';
import { BalanceStore } from '../../core/state/balance.store';
import { ToastService } from '../../core/services/toast.service';
import { Facture } from '../../core/models/models';
import { XofPipe } from '../../shared/pipes/xof.pipe';
import { LoaderComponent } from '../../shared/components/loader.component';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-bills',
  standalone: true,
  imports: [FormsModule, RouterLink, XofPipe, LoaderComponent, DatePipe],
  template: `
    <div class="container">
      <div class="card-head" style="margin-bottom:6px">
        <h2 class="page-title">Factures impayées du mois</h2>
        <a class="muted" routerLink="/bills/history">Historique des paiements →</a>
      </div>
      <p class="page-sub">Sélectionnez les factures à régler et payez en un clic.</p>

      <div class="card">
        <div class="filters">
          <div>
            <label>Fournisseur</label>
            <select [(ngModel)]="unite" (ngModelChange)="load()">
              <option value="">Tous</option>
              <option value="ISM">ISM</option>
              <option value="WOYAFAL">WOYAFAL</option>
            </select>
          </div>
          <div class="total-box">
            <span class="muted">Sélectionné</span>
            <strong>{{ selectedTotal() | xof }}</strong>
          </div>
        </div>

        @if (loading()) {
          <app-loader />
        } @else if (factures().length === 0) {
          <p class="muted">Aucune facture impayée ce mois-ci. 🎉</p>
        } @else {
          <table>
            <thead>
              <tr>
                <th style="width:40px"></th><th>Référence</th><th>Fournisseur</th><th>Période</th><th style="text-align:right">Montant</th>
              </tr>
            </thead>
            <tbody>
              @for (f of factures(); track f.reference) {
                <tr>
                  <td><input type="checkbox" style="width:auto" [checked]="isSelected(f.reference)" (change)="toggle(f.reference)" /></td>
                  <td>{{ f.reference }}</td>
                  <td>{{ f.unite }}</td>
                  <td class="muted">{{ f.periode | date:'MM/yyyy' }}</td>
                  <td style="text-align:right"><strong>{{ f.montant | xof }}</strong></td>
                </tr>
              }
            </tbody>
          </table>

          <div class="pay-bar">
            <span class="muted">{{ selected().size }} facture(s) sélectionnée(s)</span>
            <button class="btn btn-coral" [disabled]="selected().size === 0 || paying()" (click)="pay()">
              {{ paying() ? 'Paiement...' : 'Payer la sélection' }}
            </button>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .filters { display:flex; justify-content:space-between; align-items:flex-end; gap:14px; margin-bottom:18px; flex-wrap:wrap; }
    .filters > div:first-child { min-width: 200px; }
    .total-box { display:flex; flex-direction:column; text-align:right; }
    .total-box strong { font-size:1.2rem; }
    .card-head { display:flex; justify-content:space-between; align-items:center; }
    .pay-bar { display:flex; justify-content:space-between; align-items:center; margin-top:18px; padding-top:16px; border-top:1px solid var(--line); }
  `],
})
export class BillsComponent implements OnInit {
  private billing = inject(BillingApiService);
  private wallet = inject(WalletApiService);
  private session = inject(SessionStore);
  private balanceStore = inject(BalanceStore);
  private toast = inject(ToastService);

  factures = signal<Facture[]>([]);
  selected = signal<Set<string>>(new Set());
  unite = signal('');
  loading = signal(true);
  paying = signal(false);

  selectedTotal = computed(() =>
    this.factures().filter((f) => this.selected().has(f.reference)).reduce((s, f) => s + f.montant, 0)
  );

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.selected.set(new Set());
    const code = this.session.wallet()!.code;
    this.billing.current(code, this.unite() || undefined).subscribe({
      next: (list) => { this.factures.set(list); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  isSelected(ref: string) { return this.selected().has(ref); }
  toggle(ref: string) {
    const s = new Set(this.selected());
    s.has(ref) ? s.delete(ref) : s.add(ref);
    this.selected.set(s);
  }

  pay() {
    const refs = [...this.selected()];
    if (refs.length === 0) { return; }
    const chosen = this.factures().filter((f) => refs.includes(f.reference));
    const serviceName = chosen[0]?.unite ?? this.unite();
    this.paying.set(true);
    this.wallet.payFactures({
      phoneNumber: this.session.wallet()!.phoneNumber,
      serviceName,
      factureReferences: refs,
    }).subscribe({
      next: (res) => {
        this.balanceStore.set(res.newBalance);
        this.toast.success('Paiement de ' + refs.length + ' facture(s) effectué.');
        this.paying.set(false);
        this.load();
      },
      error: () => this.paying.set(false),
    });
  }
}
