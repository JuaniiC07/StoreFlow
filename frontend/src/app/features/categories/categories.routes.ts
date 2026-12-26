import { Routes } from '@angular/router';
import { CategoriesListComponent } from './categories-list.component';
import { CategoryFormComponent } from './category-form.component';

export const CATEGORIES_ROUTES: Routes = [
  { path: '', component: CategoriesListComponent },
  { path: 'new', component: CategoryFormComponent },
  { path: 'edit/:id', component: CategoryFormComponent },
];