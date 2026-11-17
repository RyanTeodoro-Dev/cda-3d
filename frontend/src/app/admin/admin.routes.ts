import { Routes } from '@angular/router';
import { adminAuthGuard } from './core/guards/admin-auth.guard';

export const ADMIN_ROUTES: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/admin-login').then(m => m.AdminLogin)
  },
  {
    path: 'termos-de-uso',
    loadComponent: () => import('./pages/termos/admin-termos').then(m => m.AdminTermos)
  },
  {
    path: '',
    loadComponent: () => import('./layout/admin-shell/admin-shell').then(m => m.AdminShell),
    canActivate: [adminAuthGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./pages/dashboard/dashboard-home/dashboard-home').then(m => m.DashboardHome)
      },
      {
        path: 'produtos',
        loadComponent: () => import('./pages/products/products-list/products-list').then(m => m.ProductsList)
      },
      {
        path: 'produtos/novo',
        loadComponent: () => import('./pages/products/product-form/product-form').then(m => m.ProductForm)
      },
      {
        path: 'produtos/:id/editar',
        loadComponent: () => import('./pages/products/product-form/product-form').then(m => m.ProductForm)
      },
      {
        path: '**',
        redirectTo: ''
      }
    ]
  }
];
