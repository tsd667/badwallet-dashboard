import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/guards/guards';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login.component').then((m) => m.LoginComponent),
  },

  // ----- Espace Client -----
  {
    path: 'dashboard',
    canActivate: [authGuard, roleGuard], data: { role: 'CLIENT' },
    loadComponent: () => import('./features/client/dashboard.component').then((m) => m.DashboardComponent),
  },
  {
    path: 'transactions',
    canActivate: [authGuard, roleGuard], data: { role: 'CLIENT' },
    loadComponent: () => import('./features/client/transactions.component').then((m) => m.TransactionsComponent),
  },
  {
    path: 'transfer',
    canActivate: [authGuard, roleGuard], data: { role: 'CLIENT' },
    loadComponent: () => import('./features/client/transfer.component').then((m) => m.TransferComponent),
  },
  {
    path: 'bills',
    canActivate: [authGuard, roleGuard], data: { role: 'CLIENT' },
    loadComponent: () => import('./features/client/bills.component').then((m) => m.BillsComponent),
  },
  {
    path: 'bills/current',
    canActivate: [authGuard, roleGuard], data: { role: 'CLIENT' },
    loadComponent: () => import('./features/client/bills.component').then((m) => m.BillsComponent),
  },
  {
    path: 'bills/history',
    canActivate: [authGuard, roleGuard], data: { role: 'CLIENT' },
    loadComponent: () => import('./features/client/bills-history.component').then((m) => m.BillsHistoryComponent),
  },

  // ----- Espace Agent -----
  {
    path: 'admin/wallets',
    canActivate: [authGuard, roleGuard], data: { role: 'AGENT' },
    loadComponent: () => import('./features/agent/wallets.component').then((m) => m.WalletsComponent),
  },
  {
    path: 'admin/wallets/create',
    canActivate: [authGuard, roleGuard], data: { role: 'AGENT' },
    loadComponent: () => import('./features/agent/wallet-create.component').then((m) => m.WalletCreateComponent),
  },
  {
    path: 'admin/operations',
    canActivate: [authGuard, roleGuard], data: { role: 'AGENT' },
    loadComponent: () => import('./features/agent/operations.component').then((m) => m.OperationsComponent),
  },

  { path: '**', redirectTo: 'login' },
];
