import { Routes } from '@angular/router';
import { ShopLayoutComponent } from './layout/shop-layout.component';
import { authGuard } from '../../core/guards/auth.guard';
import { roleGuard } from '../../core/guards/role.guard';

export const SHOP_ROUTES: Routes = [
  {
    path: '',
    component: ShopLayoutComponent,
    children: [
      { path: '', redirectTo: 'catalog', pathMatch: 'full' },
      {
        path: 'catalog',
        loadComponent: () => import('./catalog/catalog.component').then(m => m.CatalogComponent),
      },
      {
        path: 'products/:id',
        loadComponent: () => import('./product-detail/product-detail.component').then(m => m.ProductDetailComponent),
      },
      {
        path: 'cart',
        loadComponent: () => import('./cart/cart.component').then(m => m.CartComponent),
      },
      {
        path: 'checkout',
        loadComponent: () => import('./checkout/checkout.component').then(m => m.CheckoutComponent),
        canActivate: [authGuard],
      },
      {
        path: 'orders',
        loadComponent: () => import('./order-history/order-history.component').then(m => m.OrderHistoryComponent),
        canActivate: [authGuard],
      },
      {
        path: 'register',
        loadComponent: () => import('./auth/register.component').then(m => m.ShopRegisterComponent),
      },
    ],
  },
];