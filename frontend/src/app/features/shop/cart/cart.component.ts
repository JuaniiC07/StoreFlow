import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService, Product } from '../../../core/services/api.service';
import { CartService, CartItem } from '../../../core/services/cart.service';
import { formatPrice } from '../../../core/utils/format-price';
import { debounceTime, distinctUntilChanged, switchMap, startWith, catchError, of } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="py-12 bg-slate-50 dark:bg-slate-900">
      <div class="max-w-3xl mx-auto px-4">
        <h1 class="text-3xl font-bold font-outfit text-slate-900 dark:text-white mb-8">Mi Carrito</h1>

        @if (cartService.isEmpty()) {
          <div class="py-8 text-center">
            <span class="material-symbols-outlined text-4xl text-slate-400 mb-4">shopping_cart</span>
            <h2 class="text-xl font-medium text-slate-500 dark:text-slate-400">Tu carrito está vacío</h2>
            <p class="text-slate-600 dark:text-slate-400 mt-2">Agrega productos para comenzar a comprar</p>
          </div>
        } @else {
          <div class="space-y-6">
            <!-- Cart Items -->
            <div class="divide-y divide-slate-200 dark:border-slate-700">
              @for (item of cartService.items(); track item.productId) {
                <div class="p-4 border-b border-slate-200 dark:border-slate-700 last:border-0 last:-mb-1 flex items-center gap-4">
                  <img [src]="item.productImage" [alt]="item.productName" class="w-20 h-20 rounded object-cover border border-slate-200 dark:border-slate-700">

                  <div class="flex-1 flex flex-col justify-between">
                    <div>
                      <p class="font-medium text-slate-900 dark:text-white">{{ item.productName }}</p>
                      <p class="text-sm text-slate-500 dark:text-slate-400">{{ item.productSku }}</p>
                    </div>

                    <div class="flex items-center gap-2">
                      <button (click)="cartService.decrement(item)" class="p-1 rounded border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                        <span class="material-symbols-outlined text-sm">remove</span>
                      </button>
                      <span class="w-8 text-center font-semibold text-slate-900 dark:text-white">{{ item.quantity }}</span>
                      <button (click)="cartService.increment(item)" class="p-1 rounded border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                        <span class="material-symbols-outlined text-sm">add</span>
                      </button>
                    </div>

                    <p class="font-medium text-slate-900 dark:text-white mt-2"> {{ formatPrice(item.unitPrice * item.quantity) }}</p>
                  </div>
                </div>
              }
            </div>

            <!-- Totals -->
            <div class="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
              <div class="flex justify-between text-sm text-slate-500 dark:text-slate-400">
                <span>Subtotal</span>
                <span class="font-medium tabular-nums">{{ formatPrice(cartService.subtotal()) }}</span>
              </div>

              @if (!cartService.isEmpty()) {
                <div class="flex justify-between text-sm text-slate-500 dark:text-slate-400">
                  <span>Envío</span>
                  <span class="font-medium tabular-nums">$0.00</span>
                </div>

                <div class="flex justify-between text-sm font-medium text-slate-900 dark:text-white">
                  <span>Total</span>
                  <span class="font-medium tabular-nums">{{ formatPrice(cartService.subtotal()) }}</span>
                </div>
              }
            </div>
          </div>

          <div class="p-6 bg-slate-50 dark:bg-slate-800 rounded-lg">
            <button
              (click)="checkout()"
              class="w-full py-3 rounded-lg bg-indigo-600 text-white font-semibold text-lg hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              [disabled]="cartService.isEmpty()">
              Proceed to Checkout
            </button>
          </div>
        }

        <div class="mt-6 text-center">
          <button
            (click)="goToCatalog()"
            class="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
            Continuar comprando
          </button>
        </div>
      </div>
    </div>
  `,
})
export class CartComponent {
  constructor(
    public cartService: CartService,
    private apiService: ApiService,
    private router: Router
  ) {}

  formatPrice(price: number): string {
    return formatPrice(price);
  }

  checkout(): void {
    this.router.navigate(['/shop/checkout']);
  }

  goToCatalog(): void {
    this.router.navigate(['/shop/catalog']);
  }
}