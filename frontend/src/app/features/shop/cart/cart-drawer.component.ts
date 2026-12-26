import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService, CartItem } from '../../../core/services/cart.service';
import { formatPrice } from '../../../core/utils/format-price';

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="sm:pt-6">
      <!-- Cart Items -->
      <div class="space-y-3 border-b border-slate-200 dark:border-slate-700 pb-4">
        @for (item of cartService.items(); track item.productId) {
          <div class="flex items-center gap-3 px-2 py-1 border-b border-slate-100 dark:border-slate-700 last:border-0 last:-pb-1">
            <img [src]="item.productImage" [alt]="item.productName" class="w-10 h-10 rounded object-cover border border-slate-200 dark:border-slate-600">

            <div class="flex-1 flex flex-col justify-between">
              <p class="font-medium text-slate-900 dark:text-white line-clamp-1">{{ item.productName }}</p>
              <p class="text-xs text-slate-500 dark:text-slate-400">{{ item.productSku }}</p>
            </div>

            <div class="flex items-center gap-2">
              <button (click)="cartService.decrement(item)" class="p-0.5 rounded border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                <span class="material-symbols-outlined text-xs">remove</span>
              </button>
              <span class="w-6 text-center font-semibold text-slate-900 dark:text-white">{{ item.quantity }}</span>
              <button (click)="cartService.increment(item)" class="p-0.5 rounded border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                <span class="material-symbols-outlined text-xs">add</span>
              </button>
            </div>

            <p class="font-medium text-slate-900 dark:text-white">{{ formatPrice(item.unitPrice * item.quantity) }}</p>
          </div>
        }
      </div>

      <!-- Totals -->
      <div class="p-2 bg-slate-50 dark:bg-slate-800 rounded-tlg">
        <div class="flex justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>Subtotal</span>
          <span class="font-medium tabular-nums">{{ formatPrice(cartService.subtotal()) }}</span>
        </div>

        <div class="flex justify-between text-xs font-medium text-slate-900 dark:text-white">
          <span>Total</span>
          <span class="font-medium tabular-nums">{{ formatPrice(cartService.subtotal()) }}</span>
        </div>
      </div>
    </div>
  `,
})
export class CartDrawerComponent {
  constructor(
    public cartService: CartService
  ) {}

  formatPrice(price: number): string {
    return price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}