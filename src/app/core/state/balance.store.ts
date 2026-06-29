import { Injectable, inject, signal } from '@angular/core';
import { WalletApiService } from '../services/wallet-api.service';

@Injectable({ providedIn: 'root' })
export class BalanceStore {
  private api = inject(WalletApiService);
  private _balance = signal<number>(0);
  readonly balance = this._balance.asReadonly();

  set(value: number) { this._balance.set(value); }

  refresh(phone: string) {
    this.api.getBalance(phone).subscribe({
      next: (b) => this._balance.set(b.balance),
      error: () => { /* erreur deja notifiee par l'interceptor */ },
    });
  }
}
