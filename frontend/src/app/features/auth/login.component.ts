import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
      <div class="max-w-md w-full space-y-8">
        <div>
          <div class="mx-auto h-12 w-12 text-indigo-600">
            <svg class="h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 20V8a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2h6a2 2 0 002-2zm10 0V8a2 2 0 00-2-2h-6a2 2 0 00-2 2v12a2 2 0 002 2h6a2 2 0 002-2z"></path>
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14"></path>
            </svg>
          </div>
          <h2 class="mt-6 text-center text-3xl font-extrabold text-gray-900 dark:text-white">StoreFlow</h2>
          <p class="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">Sistema de Gestión E-commerce</p>
        </div>
        <form class="mt-8 space-y-6" (ngSubmit)="onSubmit()" #loginForm="ngForm">
          <div class="rounded-md shadow-sm -space-y-px">
            <div>
              <label for="email" class="sr-only">Correo electrónico</label>
              <input
                id="email"
                name="email"
                type="email"
                required
                [(ngModel)]="credentials.email"
                #email="ngModel"
                class="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 placeholder-gray-500 dark:placeholder-gray-400 text-gray-900 dark:text-white bg-white dark:bg-gray-800 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Correo electrónico"
                autocomplete="email">
              @if (email.invalid && (email.dirty || email.touched)) {
                <p class="text-red-500 dark:text-red-400 text-xs mt-1">El correo es requerido</p>
              }
            </div>
            <div>
              <label for="password" class="sr-only">Contraseña</label>
              <input
                id="password"
                name="password"
                type="password"
                required
                [(ngModel)]="credentials.password"
                #password="ngModel"
                class="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 placeholder-gray-500 dark:placeholder-gray-400 text-gray-900 dark:text-white bg-white dark:bg-gray-800 rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
                placeholder="Contraseña"
                autocomplete="current-password">
              @if (password.invalid && (password.dirty || password.touched)) {
                <p class="text-red-500 dark:text-red-400 text-xs mt-1">La contraseña es requerida</p>
              }
            </div>
          </div>

          @if (errorMessage()) {
            <div class="text-red-600 dark:text-red-400 text-sm text-center bg-red-50 dark:bg-red-900/20 p-3 rounded">
              {{ errorMessage() }}
            </div>
          }

          <div>
            <button
              type="submit"
              [disabled]="loginForm.invalid || isLoading()"
              class="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed">
              @if (isLoading()) {
                <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Iniciando sesión...
              } @else {
                Iniciar sesión
              }
            </button>
          </div>
        </form>

        <div class="text-center">
          <a routerLink="/shop/catalog" class="text-sm font-medium text-indigo-600 hover:text-indigo-500">
            ← Volver a la tienda
          </a>
        </div>

        <div class="text-center text-sm text-gray-600 dark:text-gray-400">
          <p>Credenciales de prueba:</p>
          <p class="font-mono text-xs bg-gray-100 dark:bg-gray-800 p-2 rounded mt-1">admin@storeflow.com / admin123</p>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class LoginComponent implements OnInit {
  credentials = { email: '', password: '' };
  errorMessage = signal<string | null>(null);
  isLoading = signal(false);
  returnUrl = '/dashboard';

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';
  }

  onSubmit(): void {
    this.errorMessage.set(null);
    this.isLoading.set(true);

    this.authService.login(this.credentials).subscribe({
      next: () => {
        this.isLoading.set(false);
        const user = this.authService.user();
        
        // CORRECCIÓN BLINDADA: Si es cliente, siempre va a la tienda, sin importar el returnUrl
        if (user?.role === 'CLIENT') {
          this.router.navigate(['/shop/catalog']);
          return;
        }

        // Si hay un returnUrl específico, lo usamos
        if (this.returnUrl !== '/dashboard') {
          this.router.navigateByUrl(this.returnUrl);
          return;
        }

        // Si es admin/empleado y no hay returnUrl, al dashboard
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.errorMessage.set(err.error?.message || 'Credenciales inválidas. Intente nuevamente.');
      }
    });
  }
}
