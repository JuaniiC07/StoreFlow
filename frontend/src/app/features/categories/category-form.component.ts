import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { ApiService, Category, CreateCategoryDto, UpdateCategoryDto } from '../../core/services/api.service';

@Component({
  selector: 'app-category-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="max-w-2xl mx-auto space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900">{{ isEditing ? 'Editar Categoría' : 'Nueva Categoría' }}</h1>
          <p class="text-gray-600 mt-1">{{ isEditing ? 'Actualiza la información de la categoría' : 'Crea una nueva categoría para tus productos' }}</p>
        </div>
        <a (click)="goBack()" class="text-indigo-600 hover:text-indigo-800 font-medium cursor-pointer">
          <svg class="h-5 w-5 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
          </svg>
          Volver
        </a>
      </div>

      @if (errorMessage()) {
        <div class="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {{ errorMessage() }}
        </div>
      }

      @if (successMessage()) {
        <div class="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg">
          {{ successMessage() }}
        </div>
      }

      <!-- Form -->
      <form #categoryForm="ngForm" (ngSubmit)="onSubmit(categoryForm)" class="bg-white rounded-lg shadow-sm border border-gray-100 p-6 space-y-6">
        <div>
          <label for="name" class="block text-sm font-medium text-gray-700 mb-1">Nombre <span class="text-red-500">*</span></label>
          <input
            id="name"
            name="name"
            type="text"
            required
            maxlength="100"
            [(ngModel)]="formData.name"
            #name="ngModel"
            class="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            placeholder="Ej: Electrónica, Ropa, Hogar...">
          @if (name.invalid && (name.dirty || name.touched)) {
            <p class="mt-1 text-sm text-red-600">El nombre es requerido (máx. 100 caracteres)</p>
          }
        </div>

        <div>
          <label for="description" class="block text-sm font-medium text-gray-700 mb-1">Descripción</label>
          <textarea
            id="description"
            name="description"
            rows="3"
            [(ngModel)]="formData.description"
            class="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            placeholder="Descripción opcional de la categoría..."></textarea>
        </div>

        @if (isEditing) {
          <div class="flex items-center">
            <input
              id="isActive"
              name="isActive"
              type="checkbox"
              [(ngModel)]="formData.isActive"
              class="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500">
            <label for="isActive" class="ml-2 block text-sm text-gray-700">Categoría activa</label>
          </div>
        }

        <!-- Actions -->
        <div class="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
          <a (click)="goBack()" class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer">
            Cancelar
          </a>
          <button
            type="submit"
            [disabled]="categoryForm.invalid || isSubmitting()"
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
export class CategoryFormComponent implements OnInit {
  private apiService = inject(ApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  goBack(): void {
    this.router.navigate(['../']);
  }

  isEditing = false;
  categoryId: string | null = null;
  isSubmitting = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  formData: CreateCategoryDto & UpdateCategoryDto = {
    name: '',
    description: '',
    isActive: true
  };

  ngOnInit(): void {
    this.categoryId = this.route.snapshot.paramMap.get('id');
    this.isEditing = !!this.categoryId;

    if (this.isEditing && this.categoryId) {
      this.loadCategory(this.categoryId);
    }
  }

  loadCategory(id: string): void {
    this.apiService.getCategory(id).subscribe({
      next: (category) => {
        this.formData = {
          name: category.name,
          description: category.description || '',
          isActive: category.isActive
        };
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Error al cargar la categoría');
      }
    });
  }

  onSubmit(form: NgForm): void {
    if (form.invalid) return;

    this.isSubmitting.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    const payload = { ...this.formData };
    if (!this.isEditing) {
      delete (payload as any).isActive;
    }

    const request = this.isEditing && this.categoryId
      ? this.apiService.updateCategory(this.categoryId, payload as UpdateCategoryDto)
      : this.apiService.createCategory(payload as CreateCategoryDto);

    request.subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.successMessage.set(this.isEditing ? 'Categoría actualizada correctamente' : 'Categoría creada correctamente');
        setTimeout(() => this.router.navigate(['../']), 1500);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(err.error?.message || 'Error al guardar la categoría');
      }
    });
  }
}
