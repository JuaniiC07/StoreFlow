import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService, Product, CreateInventoryMovementDto } from '../../core/services/api.service';

@Component({
  selector: 'app-inventory-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-2xl mx-auto space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Nuevo Movimiento de Inventario</h1>
          <p class="text-gray-600 dark:text-gray-400 mt-1">Registra entradas, salidas o ajustes de stock</p>
        </div>
        <a (click)="goBack()" class="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 font-medium">
          <svg class="h-5 w-5 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
          </svg>
          Volver
        </a>
      </div>

      @if (errorMessage()) {
        <div class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg">
          {{ errorMessage() }}
        </div>
      }

      @if (successMessage()) {
        <div class="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded-lg">
          {{ successMessage() }}
        </div>
      }

      <!-- Form -->
      <form #movementForm="ngForm" (ngSubmit)="onSubmit(movementForm)" class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-6 space-y-6 transition-colors">
        <div>
          <label for="productId" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Producto <span class="text-red-500">*</span></label>
          <select
            id="productId"
            name="productId"
            required
            [(ngModel)]="formData.productId"
            #productId="ngModel"
            class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
            <option value="">Seleccionar producto</option>
            @for (product of products(); track product.id) {
              <option [value]="product.id">{{ product.name }} ({{ product.sku }}) - Stock: {{ product.stock }}</option>
            }
          </select>
          @if (productId.invalid && (productId.dirty || productId.touched)) {
            <p class="mt-1 text-sm text-red-600 dark:text-red-400">El producto es requerido</p>
          }
        </div>

        <div>
          <label for="type" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tipo de movimiento <span class="text-red-500">*</span></label>
          <select
            id="type"
            name="type"
            required
            [(ngModel)]="formData.type"
            #type="ngModel"
            class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
            <option value="">Seleccionar tipo</option>
            <option value="IN">Entrada (IN) - Aumenta stock</option>
            <option value="OUT">Salida (OUT) - Disminuye stock</option>
            <option value="ADJUSTMENT">Ajuste - Corrige stock</option>
          </select>
          @if (type.invalid && (type.dirty || type.touched)) {
            <p class="mt-1 text-sm text-red-600 dark:text-red-400">El tipo es requerido</p>
          }
        </div>

        <div>
          <label for="quantity" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cantidad <span class="text-red-500">*</span></label>
          <input
            id="quantity"
            name="quantity"
            type="number"
            min="1"
            required
            [(ngModel)]="formData.quantity"
            #quantity="ngModel"
            class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            placeholder="Cantidad a mover">
          @if (quantity.invalid && (quantity.dirty || quantity.touched)) {
            <p class="mt-1 text-sm text-red-600 dark:text-red-400">La cantidad es requerida y debe ser mayor a 0</p>
          }
        </div>

        <div>
          <label for="reason" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Razón <span class="text-red-500">*</span></label>
          <select
            id="reason"
            name="reason"
            required
            [(ngModel)]="formData.reason"
            #reason="ngModel"
            class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
            <option value="">Seleccionar razón</option>
            <option value="Compra a proveedor">Compra a proveedor</option>
            <option value="Devolución de cliente">Devolución de cliente</option>
            <option value="Ajuste por inventario físico">Ajuste por inventario físico</option>
            <option value="Corrección de error">Corrección de error</option>
            <option value="Pedido de venta">Pedido de venta</option>
            <option value="Transferencia entre almacenes">Transferencia entre almacenes</option>
            <option value="Mercancía dañada/perdida">Mercancía dañada/perdida</option>
            <option value="Otro">Otro</option>
          </select>
          @if (reason.invalid && (reason.dirty || reason.touched)) {
            <p class="mt-1 text-sm text-red-600 dark:text-red-400">La razón es requerida</p>
          }
        </div>

        <!-- Stock preview -->
        @if (formData.productId && formData.type && formData.quantity) {
          <div class="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
            <h4 class="text-sm font-medium text-gray-900 dark:text-white mb-2">Vista previa del impacto en stock</h4>
            <div class="grid grid-cols-3 gap-4 text-center">
              <div>
                <p class="text-xs text-gray-500 dark:text-gray-400">Stock actual</p>
                <p class="text-lg font-bold text-gray-900 dark:text-white">{{ getSelectedProduct()?.stock || 0 }}</p>
              </div>
              <div>
                <p class="text-xs text-gray-500 dark:text-gray-400">Movimiento</p>
                <p class="text-lg font-bold" [class]="formData.type === 'IN' ? 'text-green-600 dark:text-green-400' : formData.type === 'OUT' ? 'text-red-600 dark:text-red-400' : 'text-yellow-600 dark:text-yellow-400'">
                  {{ formData.type === 'IN' ? '+' : '' }}{{ formData.quantity }}
                </p>
              </div>
              <div>
                <p class="text-xs text-gray-500 dark:text-gray-400">Stock resultante</p>
                <p class="text-lg font-bold text-gray-900 dark:text-white">{{ calculateResultingStock() }}</p>
              </div>
            </div>
            @if (formData.type === 'OUT' && getSelectedProduct() && formData.quantity > getSelectedProduct()!.stock) {
              <p class="mt-2 text-sm text-red-600 dark:text-red-400">⚠️ Advertencia: La cantidad supera el stock disponible ({{ getSelectedProduct()?.stock }})</p>
            }
          </div>
        }

        <!-- Actions -->
        <div class="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <a (click)="goBack()" class="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 bg-white dark:bg-gray-700 cursor-pointer">
            Cancelar
          </a>
          <button
            type="submit"
            [disabled]="movementForm.invalid || isSubmitting() || (formData.type === 'OUT' && getSelectedProduct() && formData.quantity > getSelectedProduct()!.stock)"
            class="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed">
            @if (isSubmitting()) {
              <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Guardando...
            } @else {
              Registrar Movimiento
            }
          </button>
        </div>
      </form>
    </div>
  `,
  styles: []
})
export class InventoryFormComponent implements OnInit {  

  goBack(): void {
    this.router.navigate(['../']);
  }  

  private apiService = inject(ApiService);
  private router = inject(Router);

  isSubmitting = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  products = signal<Product[]>([]);

  formData: CreateInventoryMovementDto = {
    productId: '',
    type: 'IN',
    quantity: 1,
    reason: ''
  };

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.apiService.getProducts({ limit: 200, isActive: true }).subscribe(res => {
      this.products.set(res.data);
    });
  }

  getSelectedProduct(): Product | undefined {
    return this.products().find(p => p.id === this.formData.productId);
  }

  calculateResultingStock(): number {
    const product = this.getSelectedProduct();
    if (!product) return 0;

    switch (this.formData.type) {
      case 'IN': return product.stock + this.formData.quantity;
      case 'OUT': return product.stock - this.formData.quantity;
      case 'ADJUSTMENT': return this.formData.quantity; // For adjustment, quantity is the new stock level
      default: return product.stock;
    }
  }

  onSubmit(form: NgForm): void {
    if (form.invalid) return;

    // Validate stock for OUT movements
    const product = this.getSelectedProduct();
    if (this.formData.type === 'OUT' && product && this.formData.quantity > product.stock) {
      this.errorMessage.set('Stock insuficiente. Stock actual: ' + product.stock);
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.apiService.createInventoryMovement(this.formData).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.successMessage.set('Movimiento registrado correctamente');
        setTimeout(() => this.router.navigate(['../']), 1500);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(err.error?.message || 'Error al registrar el movimiento');
      }
    });
  }
}
