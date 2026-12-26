import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { User } from '../../../core/services/api.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="py-12 bg-slate-50 dark:bg-slate-900">
      <div class="max-w-md mx-auto px-4">
        <div class="mx-auto w-24 h-24 rounded-full bg-indigo-600 flex items-center justify-center mb-8">
          <span class="text-2xl font-bold text-white">SF</span>
        </div>

        <h1 class="text-3xl font-bold font-outfit text-slate-900 dark:text-white text-center mb-4">Crear cuenta</h1>

        <p class="text-slate-600 dark:text-slate-400 text-center mb-8">Crea tu cuenta para comprar y ver tus pedidos</p>

        <form class="space-y-4" (ngSubmit)="onSubmit()">
          <div>
            <label for="firstName" class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Nombre</label>
            <input type="text" id="firstName" name="firstName" required
              class="w-full px-3 py-2 rounded border border-slate-300 dark:border-slate-600 bg-transparent placeholder-slate-400 dark:placeholder-slate-500 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              [(ngModel)]="firstName" placeholder="Juan">
          </div>

          <div>
            <label for="lastName" class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Apellido</label>
            <input type="text" id="lastName" name="lastName" required
              class="w-full px-3 py-2 rounded border border-slate-300 dark:border-slate-600 bg-transparent placeholder-slate-400 dark:placeholder-slate-500 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              [(ngModel)]="lastName" placeholder="Pérez">
          </div>

          <div>
            <label for="email" class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Correo electrónico</label>
            <input type="email" id="email" name="email" required
              class="w-full px-3 py-2 rounded border border-slate-300 dark:border-slate-600 bg-transparent placeholder-slate-400 dark:placeholder-slate-500 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              [(ngModel)]="email" placeholder="ejemplo@storeflow.com">
          </div>

          <div>
            <label for="password" class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Contraseña</label>
            <input type="password" id="password" name="password" required minlength="6"
              class="w-full px-3 py-2 rounded border border-slate-300 dark:border-slate-600 bg-transparent placeholder-slate-400 dark:placeholder-slate-500 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              [(ngModel)]="password" placeholder="********">
          </div>

          <button type="submit"
            class="w-full py-3 rounded-lg bg-indigo-600 text-white font-semibold text-lg hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed">
            <span class="material-symbols-outlined mr-2">person_add</span>
            Crear cuenta
          </button>

          @if (error()) {
            <p class="text-sm text-rose-500 dark:text-rose-400 mt-2">{{ error() }}</p>
          }
        </form>

        <div class="mt-6 text-center">
          <button
            (click)="goToLogin()"
            class="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline">
            ¿Ya tienes cuenta? Inicia sesión
          </button>
        </div>
      </div>
    </div>
  `,
})
export class ShopRegisterComponent {
  firstName = '';
  lastName = '';
  email = '';
  password = '';
  error = signal<string | null>(null);

  constructor(
    public authService: AuthService,
    private router: Router
  ) {}

  onSubmit(): void {
    this.authService.register({
      email: this.email,
      password: this.password,
      firstName: this.firstName,
      lastName: this.lastName,
    }).subscribe({
      next: () => this.router.navigate(['/shop/catalog']),
      error: (err) => this.error.set(err.error?.message || 'No se pudo crear la cuenta'),
    });
  }

  goToLogin(): void {
    this.router.navigate(['/login'], { queryParams: { returnUrl: '/shop/catalog' } });
  }
}