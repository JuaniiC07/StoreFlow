import { Component, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ThemeService } from '../../../core/services/theme.service';
import { CartService } from '../../../core/services/cart.service';
import { filter } from 'rxjs';

interface ShopNavItem {
  label: string;
  route: string;
  icon: string;
}

@Component({
  selector: 'app-shop-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-200">
      <!-- Header -->
      <header class="sticky top-0 z-50 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex items-center justify-between h-16">
            <!-- Logo & Navigation (Desktop) -->
            <div class="flex items-center space-x-8">
              <a routerLink="/shop/catalog" class="flex items-center space-x-2" aria-label="StoreFlow Home">
                <svg class="h-8 w-8 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 20V8a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2h6a2 2 0 002-2zm10 0V8a2 2 0 00-2-2h-6a2 2 0 00-2 2v12a2 2 0 002 2h6a2 2 0 002-2z"></path>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14"></path>
                </svg>
                <span class="text-xl font-bold text-slate-900 dark:text-white font-outfit">StoreFlow</span>
              </a>

              <nav class="hidden md:flex items-center space-x-6" aria-label="Main navigation">
                @for (item of navItems(); track item.route) {
                  <a
                    [routerLink]="item.route"
                    routerLinkActive="text-indigo-600 dark:text-indigo-400"
                    class="text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors duration-150 flex items-center space-x-1 px-2 py-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                    [innerHTML]="'<span>' + item.label + '</span>'">
                    <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path [attr.d]="item.icon" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path>
                    </svg>
                  </a>
                }
              </nav>
            </div>

            <!-- Actions -->
            <div class="flex items-center space-x-4">
              <!-- Theme Toggle -->
              <button
                (click)="themeService.toggleTheme()"
                class="p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
                title="Cambiar tema"
                aria-label="Cambiar tema">
                @if (themeService.isDarkMode()) {
                  <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                } @else {
                  <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path></svg>
                }
              </button>

              <!-- Cart Button -->
              <a
                routerLink="/shop/cart"
                class="relative p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
                aria-label="Carrito de compras">
                <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
                </svg>
                @if (cartService.itemCount() > 0) {
                  <span class="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white text-xs font-medium">
                    {{ cartService.itemCount() > 99 ? '99+' : cartService.itemCount() }}
                  </span>
                }
              </a>

              <!-- Auth / User Menu -->
              @if (authService.isLoggedIn()) {
                <div class="relative" #userMenu>
                  <button
                    (click)="toggleUserMenu()"
                    class="flex items-center space-x-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
                    aria-expanded="userMenuOpen()"
                    aria-haspopup="true">
                    <div class="h-8 w-8 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center">
                      <span class="text-sm font-medium text-indigo-600 dark:text-indigo-300">{{ getInitials() }}</span>
                    </div>
                    <span class="hidden sm:block text-sm font-medium text-slate-700 dark:text-slate-300">{{ userName() }}</span>
                    <svg class="h-4 w-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                    </svg>
                  </button>

                  @if (userMenuOpen()) {
                    <div
                      class="absolute right-0 mt-2 w-48 origin-top-right rounded-md bg-white dark:bg-slate-800 shadow-lg ring-1 ring-slate-200 dark:ring-slate-700 focus:outline-none"
                      role="menu"
                      aria-orientation="vertical"
                      aria-label="User menu">
                      <div class="px-4 py-3 border-b border-slate-200 dark:border-slate-700">
                        <p class="text-sm font-medium text-slate-900 dark:text-white">{{ userName() }}</p>
                        <p class="text-xs text-slate-500 dark:text-slate-400">{{ userRole() }}</p>
                      </div>
                      <a
                        routerLink="/shop/orders"
                        class="block px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white"
                        role="menuitem"
                        (click)="userMenuOpen.set(false)">
                        Mis Pedidos
                      </a>
                      <button
                        (click)="logout()"
                        class="w-full text-left px-4 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-700"
                        role="menuitem">
                        Cerrar sesión
                      </button>
                    </div>
                  }
                </div>
              } @else {
                <div class="flex items-center space-x-2">
                  <a
                    routerLink="/login"
                    [queryParams]="{returnUrl: '/shop/catalog'}"
                    class="text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                    Iniciar sesión
                  </a>
                  <a
                    routerLink="/shop/register"
                    class="text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900">
                    Registrarse
                  </a>
                </div>
              }
            </div>
          </div>

          <!-- Mobile Navigation (hidden on desktop) -->
          <div class="md:hidden py-4 border-t border-slate-200 dark:border-slate-700">
            <nav class="flex items-center justify-center space-x-6" aria-label="Mobile navigation">
              @for (item of navItems(); track item.route) {
                <a
                  [routerLink]="item.route"
                  routerLinkActive="text-indigo-600 dark:text-indigo-400"
                  class="text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors duration-150 flex items-center space-x-1 px-2 py-1 rounded-md"
                  [innerHTML]="'<span>' + item.label + '</span>'">
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path [attr.d]="item.icon" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"></path>
                  </svg>
                </a>
              }
            </nav>
          </div>
        </div>
      </header>

      <!-- Page Content -->
      <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <router-outlet></router-outlet>
      </main>

      <!-- Footer -->
      <footer class="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 transition-colors duration-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div class="col-span-1 md:col-span-2">
              <a routerLink="/shop/catalog" class="flex items-center space-x-2 mb-4" aria-label="StoreFlow Home">
                <svg class="h-8 w-8 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 20V8a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2h6a2 2 0 002-2zm10 0V8a2 2 0 00-2-2h-6a2 2 0 00-2 2v12a2 2 0 002 2h6a2 2 0 002-2z"></path>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14"></path>
                </svg>
                <span class="text-xl font-bold text-slate-900 dark:text-white font-outfit">StoreFlow</span>
              </a>
              <p class="text-slate-600 dark:text-slate-400 text-sm max-w-xs">
                Tu tienda de confianza para productos de calidad. Gestión profesional, experiencia de cliente excepcional.
              </p>
            </div>
            <div>
              <h3 class="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider mb-4">Enlaces Rápidos</h3>
              <ul class="space-y-2">
                <li><a routerLink="/shop/catalog" class="text-sm text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Catálogo</a></li>
                <li><a routerLink="/shop/cart" class="text-sm text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Carrito</a></li>
              </ul>
            </div>
            <div>
              <h3 class="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider mb-4">Soporte</h3>
              <ul class="space-y-2">
                <li><a href="#" class="text-sm text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Contacto</a></li>
                <li><a href="#" class="text-sm text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Preguntas Frecuentes</a></li>
              </ul>
            </div>
          </div>
          <div class="mt-8 pt-8 border-t border-slate-200 dark:border-slate-800 text-center text-sm text-slate-500 dark:text-slate-400">
            <p>&copy; {{ currentYear }} StoreFlow. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  `,
  styles: []
})
export class ShopLayoutComponent {
  userMenuOpen = signal(false);
  currentYear = new Date().getFullYear();

  navItems = signal<ShopNavItem[]>([
    { label: 'Catálogo', route: '/shop/catalog', icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z' },
  ]);

  constructor(
    public authService: AuthService,
    public themeService: ThemeService,
    public cartService: CartService,
    private router: Router
  ) {
    // Close user menu on route change
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.userMenuOpen.set(false);
    });
  }

  toggleUserMenu(): void {
    this.userMenuOpen.update(v => !v);
  }

  userName = computed(() => {
    const user = this.authService.user();
    return user ? `${user.firstName} ${user.lastName}` : 'Usuario';
  });

  userRole = computed(() => this.authService.user()?.role || 'CLIENT');

  getInitials(): string {
    const user = this.authService.user();
    if (!user) return 'U';
    return (user.firstName[0] + user.lastName[0]).toUpperCase();
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/shop/catalog']);
  }
}