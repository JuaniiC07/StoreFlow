import { Routes } from '@angular/router';
import { InventoryListComponent } from './inventory-list.component';
import { InventoryFormComponent } from './inventory-form.component';

export const INVENTORY_ROUTES: Routes = [
  { path: '', component: InventoryListComponent },
  { path: 'new', component: InventoryFormComponent },
];