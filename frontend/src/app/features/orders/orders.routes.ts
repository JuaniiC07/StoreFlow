import { Routes } from '@angular/router';
import { OrdersListComponent } from './orders-list.component';
import { OrderFormComponent } from './order-form.component';
import { OrderDetailComponent } from './order-detail.component';

export const ORDERS_ROUTES: Routes = [
  { path: '', component: OrdersListComponent },
  { path: 'new', component: OrderFormComponent },
  { path: ':id', component: OrderDetailComponent },
  { path: 'edit/:id', component: OrderFormComponent },
];