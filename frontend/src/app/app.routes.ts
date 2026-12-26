import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { LayoutComponent } from './shared/components/layout.component';
import { LoginComponent } from './features/auth/login.component';
import { UnauthorizedComponent } from './features/auth/unauthorized.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'unauthorized', component: UnauthorizedComponent },
  {
    path: 'shop',
    loadChildren: () => import('./features/shop/shop.routes').then(m => m.SHOP_ROUTES)
  },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard, roleGuard(['ADMIN', 'OPERATOR', 'VIEWER'])],
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'categories',
        canActivate: [roleGuard(['ADMIN', 'OPERATOR'])],
        loadChildren: () => import('./features/categories/categories.routes').then(m => m.CATEGORIES_ROUTES)
      },
      {
        path: 'products',
        canActivate: [roleGuard(['ADMIN', 'OPERATOR', 'VIEWER'])],
        loadChildren: () => import('./features/products/products.routes').then(m => m.PRODUCTS_ROUTES)
      },
      {
        path: 'inventory',
        canActivate: [roleGuard(['ADMIN', 'OPERATOR'])],
        loadChildren: () => import('./features/inventory/inventory.routes').then(m => m.INVENTORY_ROUTES)
      },
      {
        path: 'customers',
        canActivate: [roleGuard(['ADMIN', 'OPERATOR'])],
        loadChildren: () => import('./features/customers/customers.routes').then(m => m.CUSTOMERS_ROUTES)
      },
      {
        path: 'suppliers',
        canActivate: [roleGuard(['ADMIN', 'OPERATOR'])],
        loadChildren: () => import('./features/suppliers/suppliers.routes').then(m => m.SUPPLIERS_ROUTES)
      },
      {
        path: 'orders',
        canActivate: [roleGuard(['ADMIN', 'OPERATOR', 'VIEWER'])],
        loadChildren: () => import('./features/orders/orders.routes').then(m => m.ORDERS_ROUTES)
      }
    ]
  },
  { path: '', redirectTo: '/shop/catalog', pathMatch: 'full' },
  { path: '**', redirectTo: '/shop/catalog' }
];
