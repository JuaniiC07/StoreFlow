import { Component, signal, computed, effect, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService, Product, Category, Brand, PublicProductQueryParams } from '../../../core/services/api.service';
import { CartService, CartItem } from '../../../core/services/cart.service';
import { debounceTime, distinctUntilChanged, switchMap, startWith, catchError, of } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="space-y-8">
      <!-- Hero / Page Header -->
      <section class="relative rounded-2xl bg-gradient-to-r from-indigo-600 to-indigo-700 p-8 sm:p-12 md:p-16 text-white overflow-hidden">
        <div class="relative z-10 max-w-2xl">
          <h1 class="text-3xl sm:text-4xl md:text-5xl font-bold font-outfit tracking-tight mb-4">
            Descubre Nuestros Productos
          </h1>
          <p class="text-lg text-indigo-100 mb-6 max-w-md">
            Encuentra lo que necesitas en nuestro catálogo. Productos de calidad, stock en tiempo real y envío rápido.
          </p>
          <div class="flex flex-wrap items-center gap-4">
            <a
              routerLink="/shop/catalog"
              queryParams="{categoryId: ''}"
              class="px-6 py-3 bg-white text-indigo-600 font-semibold rounded-lg hover:bg-indigo-50 transition-colors focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-indigo-600">
              Ver Todo el Catálogo
            </a>
          </div>
        </div>
        <!-- Decorative elements -->
        <div class="absolute inset-0 overflow-hidden" aria-hidden="true">
          <div class="absolute -top-20 -right-20 w-72 h-72 bg-white/10 rounded-full blur-3xl"></div>
          <div class="absolute -bottom-20 -left-20 w-72 h-72 bg-white/10 rounded-full blur-3xl"></div>
        </div>
      </section>

      <!-- Filters & Results Bar -->
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <!-- Category Filters -->
        <div class="flex flex-wrap gap-2" role="group" aria-label="Filtrar por categoría">
          <button
            (click)="setCategoryFilter('')"
            [class]="categoryFilter() === '' ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700'"
            class="px-4 py-2 text-sm font-medium rounded-full transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
            [attr.aria-pressed]="categoryFilter() === ''">
            Todas
          </button>
          @for (cat of categories(); track cat.id) {
            <button
              (click)="setCategoryFilter(cat.id)"
              [class]="categoryFilter() === cat.id ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700'"
              class="px-4 py-2 text-sm font-medium rounded-full transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
              [attr.aria-pressed]="categoryFilter() === cat.id">
              {{ cat.name }} ({{ cat.productCount }})
            </button>
          }
        </div>

        <!-- Results Count & Sort -->
        <div class="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
          <p class="text-sm text-slate-600 dark:text-slate-400">
            {{ paginatedProducts()?.pagination?.total || 0 }} producto{{ (paginatedProducts()?.pagination?.total || 0) !== 1 ? 's' : '' }} encontrado{{ (paginatedProducts()?.pagination?.total || 0) !== 1 ? 's' : '' }}
          </p>
          <div class="flex items-center gap-2">
            <label for="sort" class="text-sm text-slate-600 dark:text-slate-400">Ordenar:</label>
            <select
              id="sort"
              [(ngModel)]="sortBy"
              (ngModelChange)="onSortChange($event)"
              class="px-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent">
              <option value="createdAt">Más nuevos</option>
              <option value="price">Precio: Menor a Mayor</option>
              <option value="priceDesc">Precio: Mayor a Menor</option>
              <option value="name">Nombre A-Z</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Product Grid -->
      @if (isLoading()) {
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" aria-busy="true" aria-label="Cargando productos">
          @for (i of [1,2,3,4,5,6,7,8]; track i) {
            <div class="animate-pulse">
              <div class="aspect-square bg-slate-200 dark:bg-slate-700 rounded-xl mb-3"></div>
              <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mb-2"></div>
              <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2 mb-1"></div>
              <div class="h-5 bg-slate-200 dark:bg-slate-700 rounded w-1/4"></div>
            </div>
          }
        </div>
      } @else if (products().length === 0) {
        <!-- Empty State -->
        <div class="text-center py-16">
          <svg class="mx-auto h-16 w-16 text-slate-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
          </svg>
          <h3 class="mt-4 text-lg font-medium text-slate-900 dark:text-white">No se encontraron productos</h3>
          <p class="mt-2 text-slate-600 dark:text-slate-400">Intenta cambiar los filtros o busca con otros términos.</p>
          <button
            (click)="clearFilters()"
            class="mt-4 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900">
            Limpiar filtros
          </button>
        </div>
      } @else {
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" role="list" aria-label="Lista de productos">
          @for (product of products(); track product.id) {
            <article class="group relative bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden hover:shadow-lg hover:border-indigo-200 dark:hover:border-indigo-800 transition-all duration-300 flex flex-col" role="listitem">
              <!-- Product Image -->
              <div class="relative aspect-square bg-slate-50 dark:bg-slate-900 overflow-hidden">
                @if (product.images && product.images.length > 0) {
                  <img
                    [src]="product.images[0]"
                    [alt]="product.name"
                    class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy">
                } @else {
                  <div class="w-full h-full flex items-center justify-center">
                    <svg class="h-16 w-16 text-slate-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                    </svg>
                  </div>
                }

                <!-- Stock Badge -->
                <div class="absolute top-3 left-3 flex flex-col gap-1.5">
                  @if (!product.inStock) {
                    <span class="px-2 py-1 text-xs font-semibold text-white bg-rose-600 rounded-full shadow-sm">Agotado</span>
                  } @else if (product.isLowStock) {
                    <span class="px-2 py-1 text-xs font-semibold text-white bg-amber-600 rounded-full shadow-sm">Pocas unidades</span>
                  } @else {
                    <span class="px-2 py-1 text-xs font-semibold text-white bg-emerald-600 rounded-full shadow-sm">En stock</span>
                  }
                </div>

                <!-- Wishlist/Quick Actions (hover) -->
                <div class="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200 space-y-2">
                  <button
                    class="p-2 bg-white/90 dark:bg-slate-900/90 rounded-full shadow-lg hover:shadow-xl hover:bg-white dark:hover:bg-slate-900 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    aria-label="Agregar a favoritos">
                    <svg class="h-5 w-5 text-slate-600 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                    </svg>
                  </button>
                  <button
                    class="p-2 bg-white/90 dark:bg-slate-900/90 rounded-full shadow-lg hover:shadow-xl hover:bg-white dark:hover:bg-slate-900 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    aria-label="Vista rápida">
                    <svg class="h-5 w-5 text-slate-600 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                    </svg>
                  </button>
                </div>
              </div>

              <!-- Product Info -->
              <div class="p-4 flex flex-col flex-1">
                <!-- Category -->
                @if (product.category) {
                  <span class="inline-block text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-2 px-2 py-0.5 bg-indigo-50 dark:bg-indigo-900/30 rounded-full">
                    {{ product.category.name }}
                  </span>
                }

                <h3 class="font-semibold text-slate-900 dark:text-white text-base mb-1 line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  <a [routerLink]="['/shop/products', product.id]">{{ product.name }}</a>
                </h3>

                @if (product.brand) {
                  <p class="text-xs text-slate-500 dark:text-slate-400 mb-2">{{ product.brand.name }}</p>
                }

                @if (product.description) {
                  <p class="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mb-3 flex-1">{{ product.description }}</p>
                } @else {
                  <div class="flex-1"></div>
                }

                <!-- Price & Add to Cart -->
                <div class="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700">
                  <div class="flex items-baseline gap-2">
                    <span class="text-xl font-bold text-slate-900 dark:text-white tabular-nums font-outfit">
                      {{ formatPrice(product.price) }}
                    </span>
                  </div>

                  <button
                    (click)="addToCart(product)"
                    [disabled]="!product.inStock"
                    class="px-3 py-2 text-sm font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:bg-slate-300 dark:disabled:bg-slate-600 disabled:cursor-not-allowed disabled:text-slate-500 dark:disabled:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
                    [attr.aria-label]="'Agregar ' + product.name + ' al carrito'">
                    <svg class="h-4 w-4 inline-block mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                    </svg>
                    Agregar
                  </button>
                </div>
              </div>
            </article>
          }
        </div>

        <!-- Pagination -->
        @if (pagination() && pagination()!.totalPages > 1) {
          <nav class="flex items-center justify-center gap-2" aria-label="Paginación">
            <button
              (click)="goToPage(currentPage() - 1)"
              [disabled]="currentPage() === 1"
              class="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900">
              Anterior
            </button>

            <div class="flex items-center gap-1">
              @for (page of getPageNumbers(); track page) {
                <button
                  (click)="goToPage(page)"
                  [class]="currentPage() === page ? 'bg-indigo-600 text-white border-indigo-600' : 'text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'"
                  class="w-10 h-10 flex items-center justify-center text-sm font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
                  [attr.aria-current]="currentPage() === page ? 'page' : null"
                  [attr.aria-label]="'Página ' + page">
                  {{ page }}
                </button>
              }
            </div>

            <button
              (click)="goToPage(currentPage() + 1)"
              [disabled]="currentPage() === pagination()!.totalPages"
              class="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900">
              Siguiente
            </button>
          </nav>
        }
      }
    </div>
  `,
  styles: []
})
export class CatalogComponent implements OnInit {
  // Signals
  products = signal<Product[]>([]);
  isLoading = signal(true);
  paginatedProducts = signal<{ data: Product[]; pagination: any } | null>(null);
  categories = signal<Category[]>([]);
  brands = signal<Brand[]>([]);

  // Filter signals
  searchQuery = signal('');
  categoryFilter = signal('');
  sortBy = signal<'name' | 'price' | 'createdAt' | 'priceDesc'>('createdAt');
  currentPage = signal(1);

  // Computed pagination
  pagination = computed(() => this.paginatedProducts()?.pagination);

  constructor(
    private api: ApiService,
    private cartService: CartService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadCategories();
    this.loadBrands();
    this.setupRouteParams();
  }

  private setupRouteParams(): void {
    // Sync URL params with signals
    this.route.queryParams.subscribe(params => {
      this.categoryFilter.set(params['categoryId'] || '');
      this.currentPage.set(parseInt(params['page']) || 1);
      this.searchQuery.set(params['search'] || '');
      this.loadProducts();
    });
  }

  private loadCategories(): void {
    this.api.getPublicCategories().subscribe({
      next: (cats) => this.categories.set(cats),
      error: (err) => console.error('Error loading categories:', err)
    });
  }

  private loadBrands(): void {
    this.api.getPublicBrands().subscribe({
      next: (brands) => this.brands.set(brands),
      error: (err) => console.error('Error loading brands:', err)
    });
  }

  loadProducts(): void {
    this.isLoading.set(true);

    const params: PublicProductQueryParams = {
      page: this.currentPage(),
      limit: 12,
      sortBy: this.sortBy() === 'priceDesc' ? 'price' : (this.sortBy() as 'name' | 'price' | 'createdAt'),
      order: this.sortBy() === 'priceDesc' ? 'desc' : 'asc',
      isActive: true,
    };

    if (this.searchQuery()) {
      params.search = this.searchQuery();
    }

    if (this.categoryFilter()) {
      params.categoryId = this.categoryFilter();
    }

    this.api.getPublicProducts(params).subscribe({
      next: (res) => {
        this.paginatedProducts.set(res);
        this.products.set(res.data);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Error loading products:', err);
        this.products.set([]);
        this.isLoading.set(false);
      }
    });
  }

  setCategoryFilter(categoryId: string): void {
    this.categoryFilter.set(categoryId);
    this.currentPage.set(1);
    this.updateUrl();
  }

  onSortChange(value: string): void {
    this.sortBy.set(value as any);
    this.currentPage.set(1);
    this.updateUrl();
  }

  goToPage(page: number): void {
    if (page < 1 || (this.pagination() && page > this.pagination()!.totalPages)) return;
    this.currentPage.set(page);
    this.updateUrl();
  }

  getPageNumbers(): number[] {
    const total = this.pagination()?.totalPages || 1;
    const current = this.currentPage();
    const pages: number[] = [];

    const start = Math.max(1, current - 2);
    const end = Math.min(total, current + 2);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  }

  clearFilters(): void {
    this.categoryFilter.set('');
    this.searchQuery.set('');
    this.sortBy.set('createdAt');
    this.currentPage.set(1);
    this.updateUrl();
  }

  private updateUrl(): void {
    const params: any = {};
    if (this.categoryFilter()) params.categoryId = this.categoryFilter();
    if (this.searchQuery()) params.search = this.searchQuery();
    if (this.currentPage() > 1) params.page = this.currentPage();
    this.router.navigate(['/shop/catalog'], { queryParams: params, replaceUrl: true });
  }

  addToCart(product: Product): void {
    if (!product.inStock) return;

    const cartItem: CartItem = {
      productId: product.id,
      productName: product.name,
      productSku: product.sku,
      productImage: product.images?.[0],
      unitPrice: product.price,
      quantity: 1,
      stock: product.stock
    };

    this.cartService.addItem(cartItem);
  }

  formatPrice(price: number): string {
    return price.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
}