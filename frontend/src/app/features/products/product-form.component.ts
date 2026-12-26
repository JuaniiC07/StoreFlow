import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { ApiService, Product, Category, CreateProductDto, UpdateProductDto } from '../../core/services/api.service';

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="max-w-4xl mx-auto space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">{{ isEditing ? 'Editar Producto' : 'Nuevo Producto' }}</h1>
          <p class="text-gray-600 dark:text-gray-400 mt-1">{{ isEditing ? 'Actualiza la información del producto' : 'Crea un nuevo producto para tu catálogo' }}</p>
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
      <form #productForm="ngForm" (ngSubmit)="onSubmit(productForm)" class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-6 space-y-6 transition-colors">
        <!-- Row 1: Name & SKU -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label for="name" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nombre <span class="text-red-500">*</span></label>
            <input
              id="name"
              name="name"
              type="text"
              required
              maxlength="200"
              [(ngModel)]="formData.name"
              #name="ngModel"
              class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              placeholder="Nombre del producto">
            @if (name.invalid && (name.dirty || name.touched)) {
              <p class="mt-1 text-sm text-red-600 dark:text-red-400">El nombre es requerido (máx. 200 caracteres)</p>
            }
          </div>

          <div>
            <label for="sku" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">SKU <span class="text-red-500">*</span></label>
            <input
              id="sku"
              name="sku"
              type="text"
              required
              maxlength="50"
              [(ngModel)]="formData.sku"
              #sku="ngModel"
              class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm font-mono"
              placeholder="Código único (ej: PROD-001)">
            @if (sku.invalid && (sku.dirty || sku.touched)) {
              <p class="mt-1 text-sm text-red-600 dark:text-red-400">El SKU es requerido (máx. 50 caracteres)</p>
            }
          </div>
        </div>

        <!-- Row 2: Category & Brand -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label for="categoryId" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Categoría <span class="text-red-500">*</span></label>
            <select
              id="categoryId"
              name="categoryId"
              required
              [(ngModel)]="formData.categoryId"
              #categoryId="ngModel"
              class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
              <option value="">Seleccionar categoría</option>
              @for (cat of categories(); track cat.id) {
                <option [value]="cat.id">{{ cat.name }}</option>
              }
            </select>
            @if (categoryId.invalid && (categoryId.dirty || categoryId.touched)) {
              <p class="mt-1 text-sm text-red-600 dark:text-red-400">La categoría es requerida</p>
            }
          </div>

          <div>
            <label for="brandId" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Marca (opcional)</label>
            <select
              id="brandId"
              name="brandId"
              [(ngModel)]="formData.brandId"
              class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
              <option value="">Sin marca</option>
              @for (brand of brands(); track brand.id) {
                <option [value]="brand.id">{{ brand.name }}</option>
              }
            </select>
          </div>
        </div>

        <!-- Row 3: Description -->
        <div>
          <label for="description" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Descripción</label>
          <textarea
            id="description"
            name="description"
            rows="3"
            [(ngModel)]="formData.description"
            class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            placeholder="Descripción del producto..."></textarea>
        </div>

        <!-- Row 4: Prices -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label for="price" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Precio de venta <span class="text-red-500">*</span></label>
            <div class="relative">
              <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500 dark:text-gray-400">€</span>
              <input
                id="price"
                name="price"
                type="number"
                step="0.01"
                min="0"
                required
                [(ngModel)]="formData.price"
                #price="ngModel"
                class="block w-full pl-7 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder="0.00">
            </div>
            @if (price.invalid && (price.dirty || price.touched)) {
              <p class="mt-1 text-sm text-red-600 dark:text-red-400">El precio es requerido y debe ser mayor o igual a 0</p>
            }
          </div>

          <div>
            <label for="costPrice" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Precio de costo <span class="text-red-500">*</span></label>
            <div class="relative">
              <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-500 dark:text-gray-400">€</span>
              <input
                id="costPrice"
                name="costPrice"
                type="number"
                step="0.01"
                min="0"
                required
                [(ngModel)]="formData.costPrice"
                #costPrice="ngModel"
                class="block w-full pl-7 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                placeholder="0.00">
            </div>
            @if (costPrice.invalid && (costPrice.dirty || costPrice.touched)) {
              <p class="mt-1 text-sm text-red-600 dark:text-red-400">El precio de costo es requerido y debe ser mayor o igual a 0</p>
            }
          </div>
        </div>

        <!-- Row 5: Stock -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label for="stock" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Stock inicial</label>
            <input
              id="stock"
              name="stock"
              type="number"
              min="0"
              [(ngModel)]="formData.stock"
              class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              placeholder="0">
          </div>

          <div>
            <label for="minStock" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Stock mínimo</label>
            <input
              id="minStock"
              name="minStock"
              type="number"
              min="0"
              [(ngModel)]="formData.minStock"
              class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              placeholder="5">
          </div>

          <div>
            <label for="weight" class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Peso (kg)</label>
            <input
              id="weight"
              name="weight"
              type="number"
              step="0.01"
              min="0"
              [(ngModel)]="formData.weight"
              class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              placeholder="0">
          </div>
        </div>

        <!-- Row 6: Images (placeholder for now) -->
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Imágenes (URLs, una por línea)</label>
          <textarea
            name="images"
            rows="3"
            [(ngModel)]="imagesText"
            (ngModelChange)="onImagesChange($event)"
            class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm font-mono text-xs"
            placeholder="https://ejemplo.com/imagen1.jpg
https://ejemplo.com/imagen2.jpg"></textarea>
          <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">Una URL por línea. Las imágenes se mostrarán en el listado y detalle.</p>
        </div>

        @if (isEditing) {
          <div class="flex items-center">
            <input
              id="isActive"
              name="isActive"
              type="checkbox"
              [(ngModel)]="formData.isActive"
              class="h-4 w-4 text-indigo-600 border-gray-300 dark:border-gray-600 rounded focus:ring-indigo-500 bg-white dark:bg-gray-700">
            <label for="isActive" class="ml-2 block text-sm text-gray-700 dark:text-gray-300">Producto activo</label>
          </div>
        }

        <!-- Actions -->
        <div class="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          <a (click)="goBack()" class="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 bg-white dark:bg-gray-700 cursor-pointer">
            Cancelar
          </a>
          <button
            type="submit"
            [disabled]="productForm.invalid || isSubmitting()"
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
export class ProductFormComponent implements OnInit {
  private apiService = inject(ApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  goBack(): void {
    this.router.navigate(['../']);
  }

  isEditing = false;
  productId: string | null = null;
  isSubmitting = signal(false);
  errorMessage = signal<string | null>(null);
  successMessage = signal<string | null>(null);

  categories = signal<Category[]>([]);
  brands = signal<any[]>([]);

  formData: CreateProductDto & UpdateProductDto = {
    sku: '',
    name: '',
    description: '',
    price: 0,
    costPrice: 0,
    stock: 0,
    minStock: 5,
    weight: 0,
    images: [],
    categoryId: '',
    brandId: undefined,
    isActive: true
  };

  imagesText = '';

  ngOnInit(): void {
    this.loadCategories();
    this.loadBrands();

    this.productId = this.route.snapshot.paramMap.get('id');
    this.isEditing = !!this.productId;

    if (this.isEditing && this.productId) {
      this.loadProduct(this.productId);
    }
  }

  loadCategories(): void {
    this.apiService.getCategories().subscribe(cats => {
      this.categories.set(cats.filter(c => c.isActive));
    });
  }

  loadBrands(): void {
    // Brands would come from a brands endpoint, for now we'll use a mock or fetch from products
    this.apiService.getProducts({ limit: 200 }).subscribe(res => {
      const brandMap = new Map<string, { id: string; name: string }>();
      res.data.forEach(p => {
        if (p.brandId && !brandMap.has(p.brandId)) {
          brandMap.set(p.brandId, { id: p.brandId, name: p.brand?.name || 'Marca ' + p.brandId.substring(0, 8) });
        }
      });
      this.brands.set(Array.from(brandMap.values()));
    });
  }

  loadProduct(id: string): void {
    this.apiService.getProduct(id).subscribe({
      next: (product) => {
        this.formData = {
          sku: product.sku,
          name: product.name,
          description: product.description || '',
          price: product.price,
          costPrice: product.costPrice,
          stock: product.stock,
          minStock: product.minStock,
          weight: product.weight || 0,
          images: product.images || [],
          categoryId: product.categoryId,
          brandId: product.brandId || undefined,
          isActive: product.isActive
        };
        this.imagesText = (product.images || []).join('\n');
      },
      error: (err) => {
        this.errorMessage.set(err.error?.message || 'Error al cargar el producto');
      }
    });
  }

  onImagesChange(value: string): void {
    this.formData.images = value.split('\n').map(url => url.trim()).filter(url => url.length > 0);
  }

  onSubmit(form: NgForm): void {
    if (form.invalid) return;

    this.isSubmitting.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    // Filter out properties that should not be sent in Create mode (like isActive)
    const payload = { ...this.formData };
    if (!this.isEditing) {
      delete (payload as any).isActive;
    }

    const request = this.isEditing && this.productId
      ? this.apiService.updateProduct(this.productId, payload as UpdateProductDto)
      : this.apiService.createProduct(payload as CreateProductDto);

    request.subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.successMessage.set(this.isEditing ? 'Producto actualizado correctamente' : 'Producto creado correctamente');
        setTimeout(() => this.router.navigate(['../']), 1500);
      },
      error: (err) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(err.error?.message || 'Error al guardar el producto');
      }
    });
  }
}
