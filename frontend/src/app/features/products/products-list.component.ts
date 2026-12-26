import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService, Product, Category } from '../../core/services/api.service';

@Component({
  selector: 'app-products-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">Productos</h1>
          <p class="text-gray-600 dark:text-gray-400 mt-1">Catálogo de productos y gestión de stock</p>
        </div>
        <a routerLink="new" class="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700">
          <svg class="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
          </svg>
          Nuevo Producto
        </a>
      </div>

      <!-- Search & Filters -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 p-4 transition-colors">
        <div class="flex flex-col sm:flex-row gap-4">
          <div class="flex-1">
            <label for="search" class="sr-only">Buscar</label>
            <input
              id="search"
              type="text"
              [(ngModel)]="searchTerm"
              (ngModelChange)="onSearch()"
              placeholder="Buscar por nombre, SKU..."
              class="block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
          </div>
          <select
            [(ngModel)]="categoryFilter"
            (ngModelChange)="onSearch()"
            class="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
            <option value="">Todas las categorías</option>
            @for (cat of categories(); track cat.id) {
              <option [value]="cat.id">{{ cat.name }}</option>
            }
          </select>
          <select
            [(ngModel)]="statusFilter"
            (ngModelChange)="onSearch()"
            class="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
            <option value="">Todos los estados</option>
            <option value="true">Activos</option>
            <option value="false">Inactivos</option>
          </select>
          <select
            [(ngModel)]="stockFilter"
            (ngModelChange)="onSearch()"
            class="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm">
            <option value="">Todo el stock</option>
            <option value="low">Stock bajo</option>
            <option value="out">Sin stock</option>
          </select>
        </div>
      </div>

      <!-- Table -->
      <div class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden transition-colors">
        @if (isLoading()) {
          <div class="p-8 text-center">
            <svg class="animate-spin h-8 w-8 text-indigo-600 mx-auto" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p class="mt-2 text-gray-600 dark:text-gray-400">Cargando productos...</p>
          </div>
        } @else if (filteredProducts().length === 0) {
          <div class="p-8 text-center">
            <svg class="h-12 w-12 text-gray-400 dark:text-gray-500 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
            </svg>
            <h3 class="mt-2 text-lg font-medium text-gray-900 dark:text-white">No hay productos</h3>
            <p class="mt-1 text-gray-500 dark:text-gray-400">Comienza creando tu primer producto.</p>
            <a routerLink="new" class="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700">
              Crear Producto
            </a>
          </div>
        } @else {
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead class="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Imagen</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Producto</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">SKU</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Categoría</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Precio</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Stock</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Estado</th>
                  <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody class="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                @for (product of paginatedProducts(); track product.id) {
                  <tr class="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td class="px-6 py-4 whitespace-nowrap">
                      @if (product.images && product.images.length > 0) {
                        <img [src]="product.images[0]" alt="product" class="h-12 w-12 object-cover rounded">
                      } @else {
                        <div class="h-12 w-12 bg-gray-100 dark:bg-gray-700 rounded flex items-center justify-center">
                          <svg class="h-6 w-6 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                          </svg>
                        </div>
                      }
                    </td>
                    <td class="px-6 py-4">
                      <div class="text-sm font-medium text-gray-900 dark:text-white">{{ product.name }}</div>
                      @if (product.description) {
                        <div class="text-sm text-gray-500 dark:text-gray-400 truncate max-w-xs">{{ product.description }}</div>
                      }
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 font-mono">{{ product.sku }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{{ product.category?.name || '-' }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{{ product.price | number:'1.2-2' }} €</td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span [class]="product.isLowStock ? 'text-red-600 dark:text-red-400 font-semibold' : 'text-gray-900 dark:text-white'">
                        {{ product.stock }}
                      </span>
                      @if (product.isLowStock) {
                        <span class="ml-1 px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400">Bajo</span>
                      } @else if (product.stock === 0) {
                        <span class="ml-1 px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300">Agotado</span>
                      }
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="flex items-center gap-2">
                        <span [class]="product.isActive ? 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400' : 'px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400'">
                          {{ product.isActive ? 'Activo' : 'Inactivo' }}
                        </span>
                        <button
                          (click)="toggleStatus(product)"
                          [disabled]="togglingId() === product.id"
                          class="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                          [title]="product.isActive ? 'Desactivar' : 'Activar'">
                          @if (togglingId() === product.id) {
                            <svg class="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                          } @else {
                            <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="{{ product.isActive ? 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z' : 'M13 7H6a2 2 0 00-2 2v10a2 2 0 002 2h7a2 2 0 002-2V9a2 2 0 00-2-2h-1m-4 0l3-3 3 3m-3 0V12' }}"></path>
                            </svg>
                          }
                        </button>
                      </div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <a [routerLink]="['edit', product.id]" class="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300 mr-4">Editar</a>
                      <button
                        (click)="deleteProduct(product.id)"
                        class="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                        [disabled]="deletingId() === product.id">
                        @if (deletingId() === product.id) {
                          <svg class="animate-spin h-4 w-4 inline" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        } @else {
                          Eliminar
                        }
                      </button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <!-- Pagination -->
          @if (pagination().totalPages > 1) {
            <div class="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <div class="text-sm text-gray-700 dark:text-gray-300">
                Mostrando {{ (pagination().page - 1) * pagination().limit + 1 }} a {{ Math.min(pagination().page * pagination().limit, pagination().total) }} de {{ pagination().total }} resultados
              </div>
              <div class="flex gap-2">
                <button
                  (click)="goToPage(pagination().page - 1)"
                  [disabled]="pagination().page === 1"
                  class="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 disabled:opacity-50 disabled:cursor-not-allowed bg-white dark:bg-gray-700">
                  Anterior
                </button>
                <button
                  (click)="goToPage(pagination().page + 1)"
                  [disabled]="pagination().page === pagination().totalPages"
                  class="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 disabled:opacity-50 disabled:cursor-not-allowed bg-white dark:bg-gray-700">
                  Siguiente
                </button>
              </div>
            </div>
          }
        }
      </div>
    </div>
  `,
  styles: []
})
export class ProductsListComponent implements OnInit {
  private apiService = inject(ApiService);

  products = signal<Product[]>([]);
  categories = signal<Category[]>([]);
  isLoading = signal(false);
  deletingId = signal<string | null>(null);
  togglingId = signal<string | null>(null);
  searchTerm = '';
  categoryFilter = '';
  statusFilter = '';
  stockFilter = '';
  pagination = signal({ total: 0, page: 1, limit: 10, totalPages: 1 });

  filteredProducts = computed(() => {
    let filtered = this.products();
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(term) ||
        p.sku.toLowerCase().includes(term) ||
        p.description?.toLowerCase().includes(term)
      );
    }
    if (this.categoryFilter) {
      filtered = filtered.filter(p => p.categoryId === this.categoryFilter);
    }
    if (this.statusFilter !== '') {
      filtered = filtered.filter(p => p.isActive === (this.statusFilter === 'true'));
    }
    if (this.stockFilter === 'low') {
      filtered = filtered.filter(p => p.isLowStock);
    } else if (this.stockFilter === 'out') {
      filtered = filtered.filter(p => p.stock === 0);
    }
    return filtered;
  });

  paginatedProducts = computed(() => {
    const filtered = this.filteredProducts();
    const start = (this.pagination().page - 1) * this.pagination().limit;
    return filtered.slice(start, start + this.pagination().limit);
  });

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();
  }

  loadCategories(): void {
    this.apiService.getCategories().subscribe(cats => {
      this.categories.set(cats.filter(c => c.isActive));
    });
  }

  loadProducts(): void {
    this.isLoading.set(true);
    this.apiService.getProducts({ limit: 100 }).subscribe({
      next: (res) => {
        this.products.set(res.data);
        this.pagination.set(res.pagination);
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false)
    });
  }

  onSearch(): void {
    this.pagination.update(p => ({ ...p, page: 1 }));
  }

  toggleStatus(product: Product): void {
    this.togglingId.set(product.id);
    this.apiService.toggleProductStatus(product.id).subscribe({
      next: (res) => {
        this.products.update(prods =>
          prods.map(p => p.id === product.id ? { ...p, isActive: res.isActive } : p)
        );
        this.togglingId.set(null);
      },
      error: () => this.togglingId.set(null)
    });
  }

  deleteProduct(id: string): void {
    if (confirm('¿Está seguro de eliminar este producto?')) {
      this.deletingId.set(id);
      this.apiService.deleteProduct(id).subscribe({
        next: () => {
          this.products.update(prods => prods.filter(p => p.id !== id));
          this.deletingId.set(null);
        },
        error: () => this.deletingId.set(null)
      });
    }
  }

  goToPage(page: number): void {
    this.pagination.update(p => ({ ...p, page }));
  }

  protected readonly Math = Math;
}
