import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'overview' },
  {
    path: 'overview',
    title: 'Overview | miniERP',
    data: { pageTitle: 'Overview' },
    loadComponent: () =>
      import('./features/overview/overview.page').then((module) => module.OverviewPage),
  },
  {
    path: 'products',
    title: 'Products | miniERP',
    data: { pageTitle: 'Products' },
    loadComponent: () =>
      import('./features/products/products.page').then((module) => module.ProductsPage),
  },
  {
    path: 'customers',
    title: 'Customers | miniERP',
    data: { pageTitle: 'Customers' },
    loadComponent: () =>
      import('./features/customers/customers.page').then((module) => module.CustomersPage),
  },
  {
    path: 'orders',
    title: 'Orders | miniERP',
    data: { pageTitle: 'Orders' },
    loadComponent: () =>
      import('./features/orders/orders.page').then((module) => module.OrdersPage),
  },
  { path: '**', redirectTo: 'overview' },
];
