import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { ApiService, Product, Customer, CreateOrderDto, CreateOrderItemDto, UpdateOrderDto } from '../../core/services/api.service';

interface OrderItemForm extends CreateOrderItemDto {
  id?: string;
  productName?: string;
  productSku?: string;
  unitPrice?: number;
  subtotal?: number;
}

@Component({
  selector: 'app-order-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="max-w-4xl mx-auto space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">{{ isEditing ? 'Editar Pedido' : 'Nuevo Pedido' }}</h1>
          <p class="text-gray-600 dark:text-gray-400 mt-1">{{ isEditing ? 'Actualiza el estado del pedido' : 'Crea un nuevo pedido de venta' }}</p>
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
      <form #orderForm="ngForm" (ngSubmit)="onSubmit(orderForm)" class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-6 space-y-6 transition-colors">
        @if (!isEditing) {
          <!-- Customer Selection -->
          <div>
            <label for="customerId" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cliente <span class="text-red-500">*</span></label>
            <select
              id="customerId"
              name="customerId"
              required
              [(ngModel)]="formData.customerId"
              #customerId="ngModel"
              class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
              <option value="">Seleccionar cliente</option>
              @for (customer of customers(); track customer.id) {
                <option [value]="customer.id">{{ customer.firstName }} {{ customer.lastName }} ({{ customer.email }})</option>
              }
            </select>
            @if (customerId.invalid && (customerId.dirty || customerId.touched)) {
              <p class="mt-1 text-sm text-red-600 dark:text-red-400">El cliente es requerido</p>
            }
          </div>
        }

        <!-- Order Items -->
        <div>
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-lg font-medium text-gray-900 dark:text-white">Items del Pedido</h3>
            @if (!isEditing) {
              <button
                type="button"
                (click)="addItem()"
                class="inline-flex items-center px-3 py-1.5 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 bg-white dark:bg-gray-700">
                <svg class="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
                </svg>
                Añadir Item
              </button>
            }
          </div>

          @if (items().length === 0 && !isEditing) {
            <div class="text-center py-8 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
              <svg class="h-12 w-12 text-gray-400 dark:text-gray-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
              </svg>
              <p class="mt-2 text-gray-500 dark:text-gray-400">No hay items en el pedido. Haz clic en "Añadir Item" para comenzar.</p>
            </div>
          } @else {
            <div class="space-y-3">
              @for (item of items(); track item.id; let i = $index) {
                <div class="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-700/50">
                  <div class="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div class="md:col-span-5">
                      <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Producto <span class="text-red-500">*</span></label>
                      <select
                        [(ngModel)]="item.productId"
                        [name]="'productId_' + item.id"
                        required
                        class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        (change)="onProductChange(item)">
                        <option value="">Seleccionar producto</option>
                        @for (product of availableProducts(); track product.id) {
                          <option [value]="product.id">{{ product.name }} ({{ product.sku }}) - {{ product.price | number:'1.2-2' }} € - Stock: {{ product.stock }}</option>
                        }
                      </select>
                    </div>

                    <div class="md:col-span-2">
                      <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cantidad <span class="text-red-500">*</span></label>
                      <input
                        type="number"
                        min="1"
                        [(ngModel)]="item.quantity"
                        [name]="'quantity_' + item.id"
                        required
                        class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        (input)="calculateSubtotal(item)">
                    </div>

                    <div class="md:col-span-2">
                      <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Precio Unit. (€)</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        [(ngModel)]="item.unitPrice"
                        [name]="'unitPrice_' + item.id"
                        class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        readonly>
                    </div>

                    <div class="md:col-span-2">
                      <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Subtotal (€)</label>
                      <input
                        type="number"
                        step="0.01"
                        [(ngModel)]="item.subtotal"
                        [name]="'subtotal_' + item.id"
                        class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-gray-100 dark:bg-gray-600 text-gray-900 dark:text-white font-semibold focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                        readonly>
                    </div>

                    <div class="md:col-span-1 flex items-end">
                      @if (!isEditing) {
                        <button
                          type="button"
                          (click)="removeItem(item.id)"
                          class="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300 p-2"
                          title="Eliminar item">
                          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                          </svg>
                        </button>
                      }
                    </div>
                  </div>

                  @if (item.productId) {
                    <div class="mt-2 text-xs text-gray-500 dark:text-gray-400">
                      Stock disponible: {{ getProductStock(item.productId) }}
                      @if (item.quantity > getProductStock(item.productId)) {
                        <span class="text-red-600 dark:text-red-400 font-medium ml-2">⚠️ Stock insuficiente</span>
                      }
                    </div>
                  }
                </div>
              }
            </div>
          }

          <!-- Order Summary -->
          <div class="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
            <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div class="md:col-span-3"></div>
              <div class="space-y-2 text-right">
                <div class="flex justify-between text-sm">
                  <span class="text-gray-500 dark:text-gray-400">Subtotal:</span>
                  <span class="font-medium text-gray-900 dark:text-white">{{ subtotal() | number:'1.2-2' }} €</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-gray-500 dark:text-gray-400">Descuento:</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    [(ngModel)]="formData.discount"
                    name="discount"
                    class="w-24 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-right bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500">
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-gray-500 dark:text-gray-400">Envío:</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    [(ngModel)]="formData.shippingCost"
                    name="shippingCost"
                    class="w-24 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-right bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500">
                </div>
                <div class="flex justify-between text-lg font-bold border-t border-gray-200 dark:border-gray-700 pt-2">
                  <span class="text-gray-900 dark:text-white">Total:</span>
                  <span class="text-indigo-600 dark:text-indigo-400">{{ total() | number:'1.2-2' }} €</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        @if (isEditing) {
          <!-- Status Update for Editing -->
          <div class="border-t border-gray-200 dark:border-gray-700 pt-6">
            <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-4">Actualizar Estado</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label for="status" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Estado del Pedido</label>
                <select
                  id="status"
                  name="status"
                  [(ngModel)]="formData.status"
                  class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
                  <option value="PENDING">Pendiente</option>
                  <option value="DELIVERED">Entregado</option>
                  <option value="CANCELLED">Cancelado</option>
                </select>
              </div>
            </div>
          </div>
        }

        <!-- Actions -->
        <div class="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <a (click)="goBack()" class="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 bg-white dark:bg-gray-700">
            Cancelar
          </a>
          <button
            type="submit"
            [disabled]="orderForm.invalid || isSubmitting() || (!isEditing && items().length === 0) || hasInsufficientStock()"
            class="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed">
            @if (isSubmitting()) {
              <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Guardando...
            } @else {
              {{ isEditing ? 'Actualizar' : 'Crear Pedido' }}
            }
          </button>
        </div>
      </form>
    </div>
  `,
  styles: []
})
export class OrderFormComponent implements OnInit {
  private apiService = inject(ApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  goBack(): void {
    this.router.navigate(['../']);
  }

  isEditing = false;
  orderId: string | null = null;
  isSubmitting = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  customers = signal<Customer[]>([]);
  products = signal<Product[]>([]);
  items = signal<OrderItemForm[]>([]);
  itemIdCounter = 0;

  formData: CreateOrderDto & UpdateOrderDto = {
    customerId: '',
    items: [],
    discount: 0,
    shippingCost: 0,
    status: 'PENDING'
  };

  availableProducts = computed(() => this.products().filter(p => p.isActive && p.stock > 0));

  ngOnInit(): void {
    this.loadCustomers();
    this.loadProducts();

    this.orderId = this.route.snapshot.paramMap.get('id');
    this.isEditing = !!this.orderId;

    if (this.isEditing && this.orderId) {
      this.loadOrder(this.orderId);
    } else {
      this.addItem(); // Start with one empty item
    }
  }

  loadCustomers(): void {
    this.apiService.getCustomers().subscribe(custs => this.customers.set(custs));
  }

  loadProducts(): void {
    this.apiService.getProducts({ limit: 200, isActive: true }).subscribe(res => this.products.set(res.data));
  }

  loadOrder(id: string): void {
    this.apiService.getOrder(id).subscribe({
      next: (order) => {
        this.formData = {
          customerId: order.customerId,
          items: [],
          status: order.status,
          discount: order.discount,
          shippingCost: order.shippingCost
        };
        this.items.set(order.items.map((item, index) => ({
          id: `item_${index}`,
          productId: item.productId,
          quantity: item.quantity,
          productName: item.product?.name,
          productSku: item.product?.sku,
          unitPrice: item.unitPrice,
          subtotal: item.subtotal
        })));
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Error al cargar el pedido');
      }
    });
  }

  addItem(): void {
    this.itemIdCounter++;
    this.items.update(items => [...items, {
      id: `item_${this.itemIdCounter}`,
      productId: '',
      quantity: 1
    }]);
  }

  removeItem(id: string): void {
    this.items.update(items => items.filter(item => item.id !== id));
  }

  onProductChange(item: OrderItemForm): void {
    const product = this.products().find(p => p.id === item.productId);
    if (product) {
      item.productName = product.name;
      item.productSku = product.sku;
      item.unitPrice = product.price;
      this.calculateSubtotal(item);
    } else {
      item.productName = undefined;
      item.productSku = undefined;
      item.unitPrice = 0;
      item.subtotal = 0;
    }
  }

  calculateSubtotal(item: OrderItemForm): void {
    if (item.unitPrice && item.quantity) {
      item.subtotal = item.unitPrice * item.quantity;
    } else {
      item.subtotal = 0;
    }
  }

  getProductStock(productId: string): number {
    const product = this.products().find(p => p.id === productId);
    return product?.stock || 0;
  }

  hasInsufficientStock(): boolean {
    return this.items().some(item =>
      item.productId && item.quantity > this.getProductStock(item.productId)
    );
  }

  subtotal = computed(() => {
    return this.items().reduce((sum, item) => sum + (item.subtotal || 0), 0);
  });

  total = computed(() => {
    const sub = this.subtotal();
    const discount = this.formData.discount || 0;
    const shipping = this.formData.shippingCost || 0;
    return sub - discount + shipping;
  });

  onSubmit(form: NgForm): void {
    if (form.invalid) return;

    this.isSubmitting.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    const orderItems: CreateOrderItemDto[] = this.items().map(item => ({
      productId: item.productId!,
      quantity: item.quantity
    }));

    const request = this.isEditing && this.orderId
      ? this.apiService.updateOrder(this.orderId, { status: this.formData.status } as UpdateOrderDto)
      : this.apiService.createOrder({
          customerId: this.formData.customerId!,
          items: orderItems,
          discount: this.formData.discount,
          shippingCost: this.formData.shippingCost
        } as CreateOrderDto);

    request.subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.successMessage.set(this.isEditing ? 'Pedido actualizado correctamente' : 'Pedido creado correctamente');
        setTimeout(() => this.router.navigate(['../']), 1500);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(err.error?.message || 'Error al guardar el pedido');
      }
    });
  }
}
