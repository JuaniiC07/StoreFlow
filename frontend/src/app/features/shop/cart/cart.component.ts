import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { formatPrice } from '../../../core/utils/format-price';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div class="max-w-6xl mx-auto px-4 py-10">
        <!-- Header -->
        <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <h1 class="text-3xl sm:text-4xl font-bold font-outfit text-slate-900 dark:text-white">Mi carrito</h1>
            <p class="text-slate-600 dark:text-slate-400 mt-1">
              @if (cartService.items().length > 0) {
                {{ cartService.items().length }} producto(s) · {{ cartService.itemCount() }} unidad(es)
              } @else {
                Revisa tus productos antes de continuar
              }
            </p>
          </div>
          <button (click)="goToCatalog()"
            class="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 font-medium hover:bg-white dark:hover:bg-slate-800 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
            <span class="material-symbols-outlined text-base">arrow_back</span>
            Seguir comprando
          </button>
        </div>

        @if (cartService.isEmpty()) {
          <div class="py-16 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/50">
            <span class="material-symbols-outlined text-5xl text-slate-400 mb-4">shopping_cart</span>
            <h2 class="text-xl font-semibold font-outfit text-slate-900 dark:text-white">Tu carrito está vacío</h2>
            <p class="text-slate-600 dark:text-slate-400 mt-2">Agrega productos para comenzar a comprar</p>
            <button (click)="goToCatalog()" class="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
              <span class="material-symbols-outlined">storefront</span>
              Ir al catálogo
            </button>
          </div>
        } @else {
          <div class="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 items-start">
            <!-- Cart items -->
            <div class="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm overflow-hidden">
              @for (item of cartService.items(); track item.productId) {
                <div class="p-5 flex flex-col sm:flex-row sm:items-center gap-4 border-b border-slate-200 dark:border-slate-700 last:border-0">
                  <img [src]="item.productImage" [alt]="item.productName" class="w-24 h-24 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0">

                  <div class="flex-1 min-w-0">
                    <p class="font-semibold text-slate-900 dark:text-white truncate">{{ item.productName }}</p>
                    <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{{ item.productSku }}</p>
                    <p class="text-slate-900 dark:text-white font-medium mt-1">{{ formatPrice(item.unitPrice) }}</p>
                  </div>

                  <div class="flex items-center gap-2">
                    <button (click)="cartService.decrement(item.productId)" [disabled]="item.quantity <= 1"
                      aria-label="Reducir cantidad de {{ item.productName }}"
                      class="p-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                      <span class="material-symbols-outlined text-base">remove</span>
                    </button>
                    <span class="w-10 text-center font-semibold text-slate-900 dark:text-white tabular-nums">{{ item.quantity }}</span>
                    <button (click)="cartService.increment(item.productId)" [disabled]="item.quantity >= item.stock"
                      aria-label="Aumentar cantidad de {{ item.productName }}"
                      class="p-2 rounded-lg border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                      <span class="material-symbols-outlined text-base">add</span>
                    </button>
                  </div>

                  <div class="flex flex-col items-end gap-2 sm:ml-2">
                    <p class="font-bold text-slate-900 dark:text-white whitespace-nowrap">{{ formatPrice(item.unitPrice * item.quantity) }}</p>
                    <button (click)="cartService.removeItem(item.productId)" aria-label="Quitar {{ item.productName }}"
                      class="p-1 rounded text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors">
                      <span class="material-symbols-outlined text-lg">delete_outline</span>
                    </button>
                  </div>
                </div>
              }
            </div>

            <!-- Order summary -->
            <aside class="lg:sticky lg:top-24 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm p-6">
              <h2 class="text-lg font-semibold font-outfit text-slate-900 dark:text-white mb-4">Resumen</h2>

              <div class="space-y-2 text-sm">
                <div class="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Subtotal</span>
                  <span class="font-medium tabular-nums">{{ formatPrice(cartService.subtotal()) }}</span>
                </div>
                <div class="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Envío</span>
                  <span class="font-medium tabular-nums">{{ formatPrice(0) }}</span>
                </div>
              </div>

              <div class="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 flex justify-between text-lg font-bold text-slate-900 dark:text-white">
                <span>Total</span>
                <span class="tabular-nums">{{ formatPrice(cartService.subtotal()) }}</span>
              </div>

              <button (click)="checkout()"
                class="mt-6 w-full py-3 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2">
                Finalizar compra
              </button>

              <button (click)="goToCatalog()"
                class="mt-3 w-full py-2.5 rounded-lg text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                Seguir comprando
              </button>

              <p class="mt-4 text-xs text-slate-500 dark:text-slate-400 text-center">Pago seguro. Los precios pueden variar según el proveedor.</p>
            </aside>
          </div>
        }
      </div>
    </div>
  `,
})
export class CartComponent {
  constructor(
    public cartService: CartService,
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