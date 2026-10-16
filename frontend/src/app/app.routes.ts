import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home/home').then(m => m.Home)
  },
  {
    path: 'loja',
    loadComponent: () => import('./pages/shop/shop').then(m => m.Shop)
  },
  {
    path: 'loja/:categoria',
    loadComponent: () => import('./pages/shop/shop').then(m => m.Shop)
  },
  {
    path: 'produto/:slug',
    loadComponent: () => import('./pages/product/product').then(m => m.Product)
  },
  {
    path: 'carrinho',
    loadComponent: () => import('./pages/cart/cart').then(m => m.Cart)
  },
  {
    path: 'checkout',
    loadComponent: () => import('./pages/checkout/checkout').then(m => m.Checkout)
  },
  {
    path: 'termos-de-uso',
    loadComponent: () => import('./pages/termos-de-uso/termos-de-uso').then(m => m.TermosDeUso)
  },
  {
    path: 'politica-de-privacidade',
    loadComponent: () => import('./pages/politica-de-privacidade/politica-de-privacidade').then(m => m.PoliticaDePrivacidade)
  },
  {
    path: 'adm-cda',
    loadChildren: () => import('./admin/admin.routes').then(m => m.ADMIN_ROUTES)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
