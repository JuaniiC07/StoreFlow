import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { ApiService, Order } from '../../core/services/api.service';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="space-y-6" *ngIf="order">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">{{ order.orderNumber }}</h1>
          <p class="text-gray-600 dark:text-gray-400 mt-1">Detalle del pedido</p>
        </div>
        <div class="flex items-center gap-3">
          <a (click)="goBack()" class="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 font-medium cursor-pointer">
            <svg class="h-5 w-5 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
            </svg>
            Volver
          </a>
          @if (order.status === 'PENDING') {
            <button
              (click)="updateStatus('DELIVERED')"
              [disabled]="updating"
              class="px-3 py-1.5 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-md disabled:opacity-50">
              Marcar Entregado
            </button>
            <button
              (click)="updateStatus('CANCELLED')"
              [disabled]="updating"
              class="px-3 py-1.5 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md disabled:opacity-50">
              Cancelar
            </button>
          }
        </div>
      </div>

      @if (errorMessage()) {
        <div class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg">
          {{ errorMessage() }}
        </div>
      }

      <!-- Order Info Cards -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-4 transition-colors">
          <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Estado</p>
          <div class="mt-1">
            <span [class]="getStatusClass(order.status)">
              {{ getStatusLabel(order.status) }}
            </span>
          </div>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-4 transition-colors">
          <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Estado Pago</p>
          <div class="mt-1">
            <span [class]="getPaymentStatusClass(order.paymentStatus)">
              {{ order.paymentStatus }}
            </span>
          </div>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-4 transition-colors">
          <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Fecha</p>
          <div class="mt-1 text-sm text-gray-900 dark:text-white">{{ order.createdAt | date:'short' }}</div>
        </div>
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-4 transition-colors">
          <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Items</p>
          <div class="mt-1 text-sm text-gray-900 dark:text-white font-medium">{{ order.items?.length || 0 }}</div>
        </div>
      </div>

      <!-- Customer Info -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 transition-colors">
        <div class="px-6 py-4 border-b border-gray-100 dark:border-gray-700">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Información del Cliente</h2>
        </div>
        <div class="p-6">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Nombre</p>
              <p class="text-sm text-gray-900 dark:text-white">{{ order.customerName }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Shipping Address -->
      @if (order.shippingAddress) {
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 transition-colors">
          <div class="px-6 py-4 border-b border-gray-100 dark:border-gray-700">
            <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Dirección de Envío</h2>
          </div>
          <div class="p-6">
            <p class="text-sm text-gray-900 dark:text-white whitespace-pre-line">{{ order.shippingAddress }}</p>
          </div>
        </div>
      }

      <!-- Items Table -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 transition-colors">
        <div class="px-6 py-4 border-b border-gray-100 dark:border-gray-700">
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">Items del Pedido</h2>
        </div>
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead class="bg-gray-50 dark:bg-gray-700/50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Producto</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">SKU</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Cant.</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Precio Unit.</th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Subtotal</th>
              </tr>
            </thead>
            <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              @for (item of order.items; track item.id) {
                <tr class="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                  <td class="px-6 py-4">
                    <div class="text-sm font-medium text-gray-900 dark:text-white">{{ item.productName || 'Producto eliminado' }}</div>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 font-mono">{{ item.sku || '-' }}</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{{ item.quantity }}</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{{ item.unitPrice | number:'1.2-2' }} €</td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{{ item.subtotal | number:'1.2-2' }} €</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <!-- Totals -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 transition-colors">
        <div class="p-6">
          <div class="max-w-md mx-auto space-y-3">
            <div class="flex justify-between text-sm">
              <span class="text-gray-500 dark:text-gray-400">Subtotal</span>
              <span class="font-medium text-gray-900 dark:text-white">{{ order.subtotal | number:'1.2-2' }} €</span>
            </div>
            @if (order.discount > 0) {
              <div class="flex justify-between text-sm text-green-600 dark:text-green-400">
                <span>Descuento</span>
                <span class="font-medium">-{{ order.discount | number:'1.2-2' }} €</span>
              </div>
            }
            @if (order.shippingCost > 0) {
              <div class="flex justify-between text-sm">
                <span class="text-gray-500 dark:text-gray-400">Envío</span>
                <span class="font-medium text-gray-900 dark:text-white">{{ order.shippingCost | number:'1.2-2' }} €</span>
              </div>
            }
            <div class="flex justify-between text-lg font-bold border-t border-gray-200 dark:border-gray-700 pt-3">
              <span class="text-gray-900 dark:text-white">Total</span>
              <span class="text-indigo-600 dark:text-indigo-400">{{ order.total | number:'1.2-2' }} €</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    @if (!order && !loading) {
      <div class="text-center py-12">
        <svg class="h-12 w-12 text-gray-400 dark:text-gray-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        <h3 class="mt-2 text-lg font-medium text-gray-900 dark:text-white">Pedido no encontrado</h3>
        <p class="mt-1 text-gray-500 dark:text-gray-400">El pedido solicitado no existe.</p>
        <a (click)="goBack()" class="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 cursor-pointer">
          Volver a la lista
        </a>
      </div>
    }
  `,
  styles: []
})
export class OrderDetailComponent implements OnInit {
  private apiService = inject(ApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  goBack(): void {
    this.router.navigate(['../']);
  }

  order: Order | null = null;
  loading = true;
  updating = false;
  errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadOrder(id);
    }
  }

  loadOrder(id: string): void {
    this.loading = true;
    this.apiService.getOrder(id).subscribe({
      next: (order) => {
        this.order = order;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage.set(err.error?.message || 'Error al cargar el pedido');
      }
    });
  }

  updateStatus(status: 'DELIVERED' | 'CANCELLED'): void {
    if (!this.order) return;
    this.updating = true;
    this.apiService.updateOrder(this.order.id, { status }).subscribe({
      next: () => {
        this.order = { ...this.order!, status };
        this.updating = false;
      },
      error: () => this.updating = false
    });
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'PENDING': return 'px-3 inline-flex text-sm leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800';
      case 'DELIVERED': return 'px-3 inline-flex text-sm leading-5 font-semibold rounded-full bg-green-100 text-green-800';
      case 'CANCELLED': return 'px-3 inline-flex text-sm leading-5 font-semibold rounded-full bg-red-100 text-red-800';
      default: return 'px-3 inline-flex text-sm leading-5 font-semibold rounded-full bg-gray-100 text-gray-800';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'PENDING': return 'Pendiente';
      case 'DELIVERED': return 'Entregado';
      case 'CANCELLED': return 'Cancelado';
      default: return status;
    }
  }

  getPaymentStatusClass(status: string): string {
    switch (status) {
      case 'PAID': return 'px-3 inline-flex text-sm leading-5 font-semibold rounded-full bg-green-100 text-green-800';
      case 'PENDING': return 'px-3 inline-flex text-sm leading-5 font-semibold rounded-full bg-yellow-100 text-yellow-800';
      case 'REFUNDED': return 'px-3 inline-flex text-sm leading-5 font-semibold rounded-full bg-blue-100 text-blue-800';
      case 'CANCELLED': return 'px-3 inline-flex text-sm leading-5 font-semibold rounded-full bg-red-100 text-red-800';
      default: return 'px-3 inline-flex text-sm leading-5 font-semibold rounded-full bg-gray-100 text-gray-800';
    }
  }
}
