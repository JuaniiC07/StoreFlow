import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { ApiService, Customer, CreateCustomerDto, UpdateCustomerDto } from '../../core/services/api.service';

@Component({
  selector: 'app-customer-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="max-w-2xl mx-auto space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">{{ isEditing ? 'Editar Cliente' : 'Nuevo Cliente' }}</h1>
          <p class="text-gray-600 dark:text-gray-400 mt-1">{{ isEditing ? 'Actualiza la información del cliente' : 'Registra un nuevo cliente' }}</p>
        </div>
        <a (click)="goBack()" class="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 font-medium cursor-pointer">
          <svg class="h-5 w-5 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
          </svg>
          Volver
        </a>
      </div>

      @if (errorMessage()) {
        <div class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg">
          {{ errorMessage() }}
        </div>
      }

      @if (successMessage()) {
        <div class="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded-lg">
          {{ successMessage() }}
        </div>
      }

      <!-- Form -->
      <form #customerForm="ngForm" (ngSubmit)="onSubmit(customerForm)" class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-6 space-y-6 transition-colors">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label for="firstName" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nombre <span class="text-red-500">*</span></label>
            <input
              id="firstName"
              name="firstName"
              type="text"
              required
              maxlength="100"
              [(ngModel)]="formData.firstName"
              #firstName="ngModel"
              class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              placeholder="Nombre">
            @if (firstName.invalid && (firstName.dirty || firstName.touched)) {
              <p class="mt-1 text-sm text-red-600 dark:text-red-400">El nombre es requerido</p>
            }
          </div>

          <div>
            <label for="lastName" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Apellidos <span class="text-red-500">*</span></label>
            <input
              id="lastName"
              name="lastName"
              type="text"
              required
              maxlength="100"
              [(ngModel)]="formData.lastName"
              #lastName="ngModel"
              class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              placeholder="Apellidos">
            @if (lastName.invalid && (lastName.dirty || lastName.touched)) {
              <p class="mt-1 text-sm text-red-600 dark:text-red-400">Los apellidos son requeridos</p>
            }
          </div>
        </div>

        <div>
          <label for="email" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email <span class="text-red-500">*</span></label>
          <input
            id="email"
            name="email"
            type="email"
            required
            maxlength="255"
            [(ngModel)]="formData.email"
            #email="ngModel"
            class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            placeholder="cliente@ejemplo.com">
          @if (email.invalid && (email.dirty || email.touched)) {
            <p class="mt-1 text-sm text-red-600 dark:text-red-400">El email es requerido y debe ser válido</p>
          }
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label for="phone" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Teléfono</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              [(ngModel)]="formData.phone"
              class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              placeholder="+34 600 000 000">
          </div>

          <div>
            <label for="address" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Dirección</label>
            <input
              id="address"
              name="address"
              type="text"
              [(ngModel)]="formData.address"
              class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              placeholder="Calle, número, piso, ciudad, código postal">
          </div>
        </div>

        <!-- Actions -->
        <div class="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <a (click)="goBack()" class="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 bg-white dark:bg-gray-700 cursor-pointer">
            Cancelar
          </a>
          <button
            type="submit"
            [disabled]="customerForm.invalid || isSubmitting()"
            class="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed">
            @if (isSubmitting()) {
              <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Guardando...
            } @else {
              {{ isEditing ? 'Actualizar' : 'Crear' }}
            }
          </button>
        </div>
      </form>
    </div>
  `,
  styles: []
})
export class CustomerFormComponent implements OnInit {
  private apiService = inject(ApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  goBack(): void {
    this.router.navigate(['../']);
  }

  isEditing = false;
  customerId: string | null = null;
  isSubmitting = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  formData: CreateCustomerDto & UpdateCustomerDto = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: ''
  };

  ngOnInit(): void {
    this.customerId = this.route.snapshot.paramMap.get('id');
    this.isEditing = !!this.customerId;

    if (this.isEditing && this.customerId) {
      this.loadCustomer(this.customerId);
    }
  }

  loadCustomer(id: string): void {
    this.apiService.getCustomer(id).subscribe({
      next: (customer) => {
        this.formData = {
          firstName: customer.firstName,
          lastName: customer.lastName,
          email: customer.email,
          phone: customer.phone || '',
          address: customer.address || ''
        };
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Error al cargar el cliente');
      }
    });
  }

  onSubmit(form: NgForm): void {
    if (form.invalid) return;

    this.isSubmitting.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    const request = this.isEditing && this.customerId
      ? this.apiService.updateCustomer(this.customerId, this.formData as UpdateCustomerDto)
      : this.apiService.createCustomer(this.formData as CreateCustomerDto);

    request.subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.successMessage.set(this.isEditing ? 'Cliente actualizado correctamente' : 'Cliente creado correctamente');
        setTimeout(() => this.router.navigate(['../']), 1500);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(err.error?.message || 'Error al guardar el cliente');
      }
    });
  }
}
