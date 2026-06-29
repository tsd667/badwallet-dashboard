export type Currency = 'XOF' | 'EUR' | 'USD';
export type PaymentMethod = 'CREDIT_CARD' | 'WALLET_TARGET';
export type Role = 'CLIENT' | 'AGENT';

export interface Wallet {
  id: number;
  phoneNumber: string;
  email: string;
  code: string;
  currency: Currency;
  balance: number;
  createdAt: string;
}

export interface BalanceResponse {
  phoneNumber: string;
  code: string;
  balance: number;
  currency: Currency;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface CreateWalletRequest {
  phoneNumber: string;
  email: string;
  initialBalance: number;
  code?: string;
  currency: Currency;
}

export interface DepositRequest {
  amount: number;
  paymentMethod: PaymentMethod;
  sourcePhone?: string;
}

export interface WithdrawRequest { phoneNumber: string; amount: number; }
export interface TransferRequest { senderPhone: string; receiverPhone: string; amount: number; }

export interface TransferResponse {
  senderPhone: string;
  receiverPhone: string;
  amount: number;
  senderBalance: number;
  receiverBalance: number;
  message: string;
}

export interface PayRequest { phoneNumber: string; serviceName: string; amount?: number; }
export interface PayFacturesRequest { phoneNumber: string; serviceName: string; factureReferences: string[]; }

export interface PaymentResponse {
  references: string[];
  total: number;
  newBalance: number;
  message: string;
}

export interface TransactionResponse {
  type: string;
  direction: 'CREDIT' | 'DEBIT';
  amount: number;
  signedAmount: number;
  reference: string | null;
  description: string;
  occurredAt: string;
}

export interface Facture {
  reference: string;
  walletCode: string;
  unite: string;
  montant: number;
  periode: string;
  echeance: string;
  paid: boolean;
}
