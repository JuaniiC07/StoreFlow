import { Routes } from '@angular/router';
import { CustomersListComponent } from './customers-list.component';
import { CustomerFormComponent } from './customer-form.component';

export const CUSTOMERS_ROUTES: Routes = [
  { path: '', component: CustomersListComponent },
  { path: 'new', component: CustomerFormComponent },
  { path: 'edit/:id', component: CustomerFormComponent },
];