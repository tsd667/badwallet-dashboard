import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Wallet, BalanceResponse, Page, CreateWalletRequest, DepositRequest,
  WithdrawRequest, TransferRequest, TransferResponse, PayRequest,
  PayFacturesRequest, PaymentResponse, TransactionResponse
} from '../models/models';

@Injectable({ providedIn: 'root' })
export class WalletApiService {
  private http = inject(HttpClient);
  private readonly BASE = '/api/wallets';

  list(page: number, size: number): Observable<Page<Wallet>> {
    return this.http.get<Page<Wallet>>(`${this.BASE}?page=${page}&size=${size}`);
  }
  getByPhone(phone: string): Observable<Wallet> {
    return this.http.get<Wallet>(`${this.BASE}/${encodeURIComponent(phone)}`);
  }
  getBalance(phone: string): Observable<BalanceResponse> {
    return this.http.get<BalanceResponse>(`${this.BASE}/${encodeURIComponent(phone)}/balance`);
  }
  create(body: CreateWalletRequest): Observable<Wallet> {
    return this.http.post<Wallet>(this.BASE, body);
  }
  deposit(walletId: number, body: DepositRequest): Observable<Wallet> {
    return this.http.post<Wallet>(`${this.BASE}/${walletId}/deposit`, body);
  }
  withdraw(body: WithdrawRequest): Observable<Wallet> {
    return this.http.post<Wallet>(`${this.BASE}/withdraw`, body);
  }
  transfer(body: TransferRequest): Observable<TransferResponse> {
    return this.http.post<TransferResponse>(`${this.BASE}/transfer`, body);
  }
  pay(body: PayRequest): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(`${this.BASE}/pay`, body);
  }
  payFactures(body: PayFacturesRequest): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(`${this.BASE}/pay-factures`, body);
  }
  transactions(phone: string): Observable<TransactionResponse[]> {
    return this.http.get<TransactionResponse[]>(`${this.BASE}/${encodeURIComponent(phone)}/transactions`);
  }
}
