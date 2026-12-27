import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { CartService, CartItem } from '../../../core/services/cart.service';
import { formatPrice } from '../../../core/utils/format-price';
import { ApiService, Product } from '../../../core/services/api.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="py-12 bg-slate-50 dark:bg-slate-900">
      <div class="max-w-3xl mx-auto px-4">
        <h1 class="text-3xl font-bold font-outfit text-slate-900 dark:text-white mb-8">Checkout</h1>

        @if (cartService.isEmpty()) {
          <div class="py-8 text-center">
            <span class="material-symbols-outlined text-4xl text-slate-400 mb-4">shopping_cart</span>
            <h2 class="text-xl font-medium text-slate-500 dark:text-slate-400">Tu carrito está vacío</h2>
            <p class="text-slate-600 dark:text-slate-400 mt-2">Agrega productos para proceder al checkout</p>
            <button (click)="goToCatalog()" class="mt-4 text-indigo-600 dark:text-indigo-400 hover:underline">Continuar comprando</button>
          </div>
        } @else {
          <div class="space-y-6">
            <!-- Order Summary -->
            <div class="rounded-lg bg-slate-50 dark:bg-slate-800 p-6 shadow-sm">
              <h2 class="text-lg font-medium font-outfit text-slate-900 dark:text-white mb-4">Resumen del pedido</h2>

              <div class="divide-y divide-slate-200 dark:divide-slate-700">
                @for (item of cartService.items(); track item.productId) {
                  <div class="py-3 flex items-center gap-3">
                    <img [src]="item.productImage" [alt]="item.productName" class="w-12 h-12 rounded object-cover border border-slate-200 dark:border-slate-600">

                    <div class="flex-1">
                      <p class="font-medium text-slate-900 dark:text-white">{{ item.productName }}</p>
                      <p class="text-sm text-slate-500 dark:text-slate-400">{{ item.productSku }}</p>
                    </div>

                    <p class="font-medium text-slate-900 dark:text-white text-right">
                      {{ item.quantity }} x {{ formatPrice(item.unitPrice) }}
                    </p>
                  </div>
                }
              </div>

              <div class="p-4 bg-slate-100 dark:bg-slate-700/50 rounded-lg mt-4 space-y-2">
                <div class="flex justify-between text-sm text-slate-600 dark:text-slate-400">
                  <span>Subtotal</span>
                  <span class="font-medium tabular-nums">{{ formatPrice(cartService.subtotal()) }}</span>
                </div>

                <div class="flex justify-between text-sm text-slate-600 dark:text-slate-400">
                  <span>Envío</span>
                  <span class="font-medium tabular-nums">{{ formatPrice(0) }}</span>
                </div>

                <div class="flex justify-between text-base font-bold text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-slate-600">
                  <span>Total</span>
                  <span class="tabular-nums">{{ formatPrice(cartService.subtotal()) }}</span>
                </div>
              </div>
            </div>

            <!-- Shipping Info -->
            <div class="rounded-lg bg-white dark:bg-slate-800 p-6 shadow-sm border border-slate-200 dark:border-slate-700">
              <h2 class="text-lg font-medium font-outfit text-slate-900 dark:text-white mb-4">Información de envío</h2>
              <div class="space-y-4">
                <div>
                  <label for="address" class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Dirección completa</label>
                  <input
                    id="address"
                    type="text"
                    [(ngModel)]="shippingAddress"
                    class="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                    placeholder="Calle, Número, Ciudad, CP">
                </div>
              </div>
            </div>

            <!-- Payment Method -->
            <div class="rounded-lg bg-white dark:bg-slate-800 p-6 shadow-sm border border-slate-200 dark:border-slate-700">
              <h2 class="text-lg font-medium font-outfit text-slate-900 dark:text-white mb-4">Método de pago</h2>

              <div class="space-y-3">
                <label class="flex items-center p-3 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                  <input type="radio" name="payment" value="mercado-pago" [(ngModel)]="paymentMethod" class="w-4 h-4 text-indigo-600 focus:ring-indigo-500">
                  <span class="ml-3 text-slate-700 dark:text-slate-300 font-medium">Mercado Pago (Simulado)</span>
                </label>

                <label class="flex items-center p-3 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                  <input type="radio" name="payment" value="credit-card" [(ngModel)]="paymentMethod" class="w-4 h-4 text-indigo-600 focus:ring-indigo-500">
                  <span class="ml-3 text-slate-700 dark:text-slate-300 font-medium">Tarjeta de Crédito (Simulado)</span>
                </label>
              </div>
            </div>

            <!-- Error Message -->
            @if (errorMessage()) {
              <div class="p-4 rounded-lg bg-rose-50 dark:bg-rose-900/20 text-rose-600 dark:text-rose-400 text-sm border border-rose-200 dark:border-rose-800">
                {{ errorMessage() }}
              </div>
            }

            <div class="mt-8">
              <button
                (click)="placeOrder()"
                [disabled]="isLoading() || !isFormValid()"
                class="w-full py-3 rounded-lg bg-indigo-600 text-white font-bold text-lg hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                @if (isLoading()) {
                  <svg class="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Procesando...
                } @else {
                  <span class="material-symbols-outlined">shopping_cart_checkout</span>
                  Confirmar y Pagar
                }
              </button>
            </div>
          </div>
        }

        <div class="mt-6 text-center">
          <button
            (click)="goToCart()"
            class="text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
            Volver al carrito
          </button>
        </div>
      </div>
    </div>
  `,
})
export class CheckoutComponent {
  shippingAddress = '';
  paymentMethod = 'mercado-pago';
  isLoading = signal(false);
  errorMessage = signal<string | null>(null);

  constructor(
    public cartService: CartService,
    private apiService: ApiService,
    public authService: AuthService,
    private router: Router
  ) {}

  formatPrice(price: number): string {
    return formatPrice(price);
  }

  isFormValid(): boolean {
    return this.shippingAddress.trim().length > 5 && !!this.paymentMethod;
  }

  placeOrder(): void {
    if (!this.isFormValid() || this.isLoading()) return;

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const orderData = {
      items: this.cartService.getOrderItems(),
      shippingAddress: this.shippingAddress,
    };

    this.apiService.createPublicOrder(orderData).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.cartService.clear();
        this.router.navigate(['/shop/orders']);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(
          err.error?.message || 'Hubo un error al procesar tu pedido. Por favor, intenta de nuevo.'
        );
      }
    });
  }

  goToCart(): void {
    this.router.navigate(['/shop/cart']);
  }

  goToCatalog(): void {
    this.router.navigate(['/shop/catalog']);
  }
}
