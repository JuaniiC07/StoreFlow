import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { formatPrice } from '../../../core/utils/format-price';
import { ApiService, Product, Order } from '../../../core/services/api.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-order-history',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="py-12 bg-slate-50 dark:bg-slate-900">
      <div class="max-w-3xl mx-auto px-4">
        <h1 class="text-3xl font-bold font-outfit text-slate-900 dark:text-white mb-8">Mis Pedidos</h1>

        @if (orders().length === 0) {
          <div class="py-8 text-center">
            <span class="material-symbols-outlined text-4xl text-slate-400 mb-4">history</span>
            <h2 class="text-xl font-medium text-slate-500 dark:text-slate-400">No tienes pedidos aún</h2>
            <p class="text-slate-600 dark:text-slate-400 mt-2">Tu historial de pedidos aparecerá aquí después de realizar tu primera compra</p>
          </div>
        } @else {
          <div class="divide-y divide-slate-200 dark:border-slate-700">
            @for (order of orders(); track order.id) {
              <div class="p-4 border-b border-slate-200 dark:border-slate-700 last:border-0 last:-mb-1">
                <div class="flex items-center justify-between">
                  <div>
                    <p class="font-medium text-slate-900 dark:text-white">{{ order.orderNumber }}</p>
                    <p class="text-sm text-slate-500 dark:text-slate-400">Fecha: {{ order.createdAt | date:'short' }}</p>
                  </div>
                  <p class="font-medium text-slate-900 dark:text-white">{{ formatPrice(order.total) }}</p>
                </div>

                <div class="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  <span class="material-symbols-outlined mr-1">schedule</span>
                  Estado: {{ order.status }}
                </div>

                <div class="mt-2 text-sm text-slate-500 dark:text-slate-400">
                  <span class="material-symbols-outlined mr-1">groups</span>
                  {{ order.items.length }} {{ order.items.length > 1 ? 'productos' : 'producto' }}
                </div>
              </div>
            }
          </div>
        }

        <div class="mt-6 text-center">
          <button
            (click)="goToCart()"
            class="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
            Continuar comprando
          </button>
        </div>
      </div>
    </div>
  `,
})
export class OrderHistoryComponent {
  orders = signal<any[]>([]);

  constructor(
    private apiService: ApiService,
    private router: Router,
    private authService: AuthService
  ) {
    this.loadOrders();
  }

  formatPrice(price: number): string {
    return formatPrice(price);
  }

  private loadOrders(): void {
    const user = this.authService.user();
    if (!user) {
      this.orders.set([]);
      return;
    }

    this.apiService.getMyOrders({ userId: user.id })
      .subscribe((response: any) => {
        this.orders.set(response.data || []);
      });
  }

  goToCart(): void {
    this.router.navigate(['/shop/cart']);
  }
}
