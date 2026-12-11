import { Routes } from '@angular/router';
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', loadComponent: () => import('./home/home').then(m => m.Home) },
  { path: 'shop', loadComponent: () => import('./shop/shop').then(m => m.Shop) },
  { path: 'login', loadComponent: () => import('./login/login').then(m => m.Login) },
  { path: 'register', loadComponent: () => import('./register/register').then(m => m.Register) },
  { path: 'cart', loadComponent: () => import('./cart/cart').then(m => m.Cart), canActivate: [authGuard] },
  { path: 'favorites', loadComponent: () => import('./favorites/favorites').then(m => m.Favorites), canActivate: [authGuard] },
  { path: 'profile', loadComponent: () => import('./profile/profile').then(m => m.Profile), canActivate: [authGuard] },
  { path: 'details/:id', loadComponent: () => import('./details/details').then(m => m.Details), canActivate: [authGuard] },
  { path: '**', loadComponent: () => import('./error/error').then(m => m.Error) }
];
