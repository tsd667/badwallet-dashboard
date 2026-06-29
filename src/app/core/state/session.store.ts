import { Injectable, computed, signal } from '@angular/core';
import { Role } from '../models/models';

export interface SessionWallet { id: number; phoneNumber: string; code: string; }
const KEY = 'badwallet.session';

@Injectable({ providedIn: 'root' })
export class SessionStore {
  private _role = signal<Role | null>(null);
  private _wallet = signal<SessionWallet | null>(null);

  readonly role = this._role.asReadonly();
  readonly wallet = this._wallet.asReadonly();
  readonly isLoggedIn = computed(() => this._role() !== null);
  readonly isClient = computed(() => this._role() === 'CLIENT');
  readonly isAgent = computed(() => this._role() === 'AGENT');

  constructor() { this.restore(); }

  loginAgent() {
    this._role.set('AGENT');
    this._wallet.set(null);
    this.persist();
  }
  loginClient(wallet: SessionWallet) {
    this._role.set('CLIENT');
    this._wallet.set(wallet);
    this.persist();
  }
  logout() {
    this._role.set(null);
    this._wallet.set(null);
    localStorage.removeItem(KEY);
  }

  private persist() {
    localStorage.setItem(KEY, JSON.stringify({ role: this._role(), wallet: this._wallet() }));
  }
  private restore() {
    const raw = localStorage.getItem(KEY);
    if (!raw) { return; }
    try {
      const data = JSON.parse(raw);
      this._role.set(data.role ?? null);
      this._wallet.set(data.wallet ?? null);
    } catch { localStorage.removeItem(KEY); }
  }
}
