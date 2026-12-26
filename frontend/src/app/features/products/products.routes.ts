import { Routes } from '@angular/router';
import { ProductsListComponent } from './products-list.component';
import { ProductFormComponent } from './product-form.component';

export const PRODUCTS_ROUTES: Routes = [
  { path: '', component: ProductsListComponent },
  { path: 'new', component: ProductFormComponent },
  { path: 'edit/:id', component: ProductFormComponent },
];