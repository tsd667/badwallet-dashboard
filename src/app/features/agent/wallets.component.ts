import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { WalletApiService } from '../../core/services/wallet-api.service';
import { Wallet } from '../../core/models/models';
import { XofPipe } from '../../shared/pipes/xof.pipe';
import { PhonePipe } from '../../shared/pipes/phone.pipe';
import { LoaderComponent } from '../../shared/components/loader.component';

@Component({
  selector: 'app-wallets',
  standalone: true,
  imports: [FormsModule, RouterLink, XofPipe, PhonePipe, LoaderComponent],
  template: `
    <div class="container">
      <div class="card-head" style="margin-bottom:6px">
        <h2 class="page-title">Portefeuilles</h2>
        <a class="btn btn-sm" routerLink="/admin/wallets/create">+ Nouveau portefeuille</a>
      </div>
      <p class="page-sub">Liste paginée et recherche par numéro de téléphone.</p>

      <div class="card" style="margin-bottom:18px">
        <label>Rechercher un client (numéro)</label>
        <div class="search-row">
          <input [(ngModel)]="searchPhone" placeholder="+221770000003" (keyup.enter)="search()" />
          <button class="btn" (click)="search()">Rechercher</button>
          @if (found() || searched()) { <button class="btn btn-ghost" (click)="clearSearch()">Effacer</button> }
        </div>
        @if (found()) {
          <div class="found">
            <div><span class="muted">Téléphone</span><strong>{{ found()!.phoneNumber | phone }}</strong></div>
            <div><span class="muted">Code</span><strong>{{ found()!.code }}</strong></div>
            <div><span class="muted">Email</span><strong>{{ found()!.email || '—' }}</strong></div>
            <div><span class="muted">Solde</span><strong>{{ found()!.balance | xof }}</strong></div>
          </div>
        } @else if (searched()) {
          <p class="muted" style="margin-top:12px">Aucun portefeuille trouvé pour ce numéro.</p>
        }
      </div>

      <div class="card">
        @if (loading()) {
          <app-loader />
        } @else {
          <table>
            <thead><tr><th>ID</th><th>Téléphone</th><th>Code</th><th>Email</th><th style="text-align:right">Solde</th></tr></thead>
            <tbody>
              @for (w of wallets(); track w.id) {
                <tr>
                  <td class="muted">#{{ w.id }}</td>
                  <td>{{ w.phoneNumber | phone }}</td>
                  <td>{{ w.code }}</td>
                  <td class="muted">{{ w.email || '—' }}</td>
                  <td style="text-align:right"><strong>{{ w.balance | xof }}</strong></td>
                </tr>
              } @empty {
                <tr><td colspan="5" class="muted">Aucun portefeuille. Lancez le seed côté API.</td></tr>
              }
            </tbody>
          </table>

          <div class="pager">
            <button class="btn btn-ghost btn-sm" [disabled]="page() === 0" (click)="go(page()-1)">← Précédent</button>
            <span class="muted">Page {{ page()+1 }} / {{ totalPages() || 1 }}</span>
            <button class="btn btn-ghost btn-sm" [disabled]="page()+1 >= totalPages()" (click)="go(page()+1)">Suivant →</button>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .card-head { display:flex; justify-content:space-between; align-items:center; }
    .search-row { display:flex; gap:10px; margin-top:6px; }
    .search-row input { flex:1; }
    .found { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; margin-top:16px; padding-top:16px; border-top:1px solid var(--line); }
    .found div { display:flex; flex-direction:column; }
    .found .muted { font-size:.75rem; }
    .pager { display:flex; justify-content:center; align-items:center; gap:16px; margin-top:18px; }
    @media (max-width:640px){ .found { grid-template-columns:1fr 1fr; } }
  `],
})
export class WalletsComponent implements OnInit {
  private api = inject(WalletApiService);

  wallets = signal<Wallet[]>([]);
  page = signal(0);
  size = 10;
  totalPages = signal(0);
  loading = signal(true);

  searchPhone = signal('');
  found = signal<Wallet | null>(null);
  searched = signal(false);

  ngOnInit() { this.go(0); }

  go(page: number) {
    this.loading.set(true);
    this.api.list(page, this.size).subscribe({
      next: (res) => {
        this.wallets.set(res.content);
        this.page.set(res.number);
        this.totalPages.set(res.totalPages);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  search() {
    const phone = this.searchPhone().trim();
    if (!phone) { return; }
    this.searched.set(true);
    this.found.set(null);
    this.api.getByPhone(phone).subscribe({
      next: (w) => this.found.set(w),
      error: () => this.found.set(null),
    });
  }

  clearSearch() { this.searchPhone.set(''); this.found.set(null); this.searched.set(false); }
}
