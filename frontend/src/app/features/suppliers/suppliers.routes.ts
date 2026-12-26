import { Routes } from '@angular/router';
import { SuppliersListComponent } from './suppliers-list.component';
import { SupplierFormComponent } from './supplier-form.component';

export const SUPPLIERS_ROUTES: Routes = [
  { path: '', component: SuppliersListComponent },
  { path: 'new', component: SupplierFormComponent },
  { path: 'edit/:id', component: SupplierFormComponent },
];