import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'operator',
    pathMatch: 'full'
  },
  {
    path: 'operator',
    loadComponent: () =>
      import('./features/operator-panel/operator-panel.component')
        .then(m => m.OperatorPanelComponent),
    title: 'Painel do Operador — SRM'
  },
  {
    path: 'transactions',
    loadComponent: () =>
      import('./features/transactions/transaction-list.component')
        .then(m => m.TransactionListComponent),
    title: 'Transações — SRM'
  },
  {
    path: 'exchange-rates',
    loadComponent: () =>
      import('./features/exchange-rate/exchange-rate.component')
        .then(m => m.ExchangeRateComponent),
    title: 'Taxas de Câmbio — SRM'
  },
  {
    path: '**',
    redirectTo: 'operator'
  }
];
