import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CartService, CartItem } from '../../../core/services/cart.service';
import { formatPrice } from '../../../core/utils/format-price';
import { ApiService, Product } from '../../../core/services/api.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule],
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
            <div class="rounded-lg bg-slate-50 dark:bg-slate-800 p-6">
              <h2 class="text-lg font-medium font-outfit text-slate-900 dark:text-white mb-4">Resumen del pedido</h2>

              <div class="divide-y divide-slate-200 dark:border-slate-700">
                @for (item of cartService.items(); track item.productId) {
                  <div class="p-3 border-b border-slate-200 dark:border-slate-700 last:border-0 last:-mb-1 flex items-center gap-3">
                    <img [src]="item.productImage" [alt]="item.productName" class="w-12 h-12 rounded object-cover border border-slate-200 dark:border-slate-600">

                    <div class="flex-1">
                      <p class="font-medium text-slate-900 dark:text-white">{{ item.productName }}</p>
                      <p class="text-sm text-slate-500 dark:text-slate-400">{{ item.productSku }}</p>
                    </div>

                    <p class="font-medium text-slate-900 dark:text-white">{{ item.quantity }} x {{ formatPrice(item.unitPrice) }}</p>
                  </div>
                }
              </div>

              <div class="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg mt-4">
                <div class="flex justify-between text-sm text-slate-500 dark:text-slate-400">
                  <span>Subtotal</span>
                  <span class="font-medium tabular-nums">{{ formatPrice(cartService.subtotal()) }}</span>
                </div>

                <div class="flex justify-between text-sm text-slate-500 dark:text-slate-400">
                  <span>Envío</span>
                  <span class="font-medium tabular-nums">$0.00</span>
                </div>

                <div class="flex justify-between text-sm font-medium text-slate-900 dark:text-white">
                  <span>Total</span>
                  <span class="font-medium tabular-nums">{{ formatPrice(cartService.subtotal()) }}</span>
                </div>
              </div>
            </div>

            <!-- Payment Method -->
            <div class="rounded-lg bg-slate-50 dark:bg-slate-800 p-6">
              <h2 class="text-lg font-medium font-outfit text-slate-900 dark:text-white mb-4">Método de pago</h2>

              <div class="space-y-4">
                <div>
                  <input type="radio" id="pay-mp" name="payment" class="w-4 h-4 rounded border-slate-300 dark:border-slate-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 cursor-pointer">
                  <label for="pay-mp" class="text-slate-700 dark:text-slate-300 font-medium block pl-3">Mercado Pago</label>
                </div>

                <div>
                  <input type="radio" id="pay-stripe" name="payment" class="w-4 h-4 rounded border-slate-300 dark:border-slate-600 focus:ring-indigo-500 dark:focus:ring-indigo-600 cursor-pointer">
                  <label for="pay-stripe" class="text-slate-700 dark:text-slate-300 font-medium block pl-3">Tarjeta de Crédito</label>
                </div>
              </div>
            </div>

            <!-- Order Notes -->
            @if (authService.isLoggedIn()) {
              <div class="rounded-lg bg-slate-50 dark:bg-slate-800 p-6">
                <h2 class="text-lg font-medium font-outfit text-slate-900 dark:text-white mb-4">Notas del pedido</h2>
                <textarea rows="3" class="w-full px-3 py-2 rounded border border-slate-300 dark:border-slate-600 bg-transparent placeholder-slate-400 dark:placeholder-slate-500 text-slate-900 dark:text-white font-medium resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 resize-none" placeholder="Any special instructions?"></textarea>
              </div>
            }

            <div class="mt-8">
              <button
                (click)="placeOrder()"
                class="w-full py-3 rounded-lg bg-indigo-600 text-white font-semibold text-lg hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed">
                <span class="material-symbols-outlined mr-2">shopping_cart</span>
                Confirmar Pedido
              </button>
            </div>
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
export class CheckoutComponent {
  constructor(
    public cartService: CartService,
    private apiService: ApiService,
    public authService: AuthService,
    private router: Router
  ) {}

  formatPrice(price: number): string {
    return formatPrice(price);
  }

  placeOrder(): void {
    if (this.cartService.isEmpty()) {
      return;
    }
    this.apiService.createPublicOrder({
      items: this.cartService.getOrderItems(),
      shippingAddress: '',
    }).subscribe(() => {
        this.cartService.clear();
        this.router.navigate(['/shop/orders']);
      });
  }

  goToCart(): void {
    this.router.navigate(['/shop/cart']);
  }
}