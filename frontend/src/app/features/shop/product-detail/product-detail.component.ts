import { Component, signal, computed, effect, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService, Product } from '../../../core/services/api.service';
import { CartService, CartItem } from '../../../core/services/cart.service';
import { catchError, of } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    @if (isLoading()) {
      <!-- Skeleton Loading -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-12" aria-busy="true" aria-label="Cargando producto">
        <div class="animate-pulse">
          <div class="aspect-square bg-slate-200 dark:bg-slate-700 rounded-2xl mb-4"></div>
          <div class="grid grid-cols-4 gap-2">
            @for (i of [1,2,3,4]; track i) {
              <div class="aspect-square bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
            }
          </div>
        </div>
        <div class="space-y-6 animate-pulse">
          <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/3"></div>
          <div class="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
          <div class="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/4"></div>
          <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
          <div class="h-4 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
          <div class="h-12 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
        </div>
      </div>
    } @else if (!product()) {
      <!-- Not Found -->
      <div class="text-center py-16">
        <svg class="mx-auto h-16 w-16 text-slate-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
        </svg>
        <h1 class="mt-4 text-2xl font-bold text-slate-900 dark:text-white">Producto no encontrado</h1>
        <p class="mt-2 text-slate-600 dark:text-slate-400">El producto que buscas no existe o ha sido eliminado.</p>
        <a
          routerLink="/shop/catalog"
          class="mt-6 inline-flex items-center px-6 py-3 text-base font-semibold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900">
          <svg class="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
          </svg>
          Volver al catálogo
        </a>
      </div>
    } @else {
      <article class="grid grid-cols-1 lg:grid-cols-2 gap-12" itemprop="product" itemscope itemtype="https://schema.org/Product">
        <!-- Image Gallery -->
        <section class="space-y-4" aria-label="Galería de imágenes del producto">
          <!-- Main Image -->
          <div class="relative aspect-square bg-slate-50 dark:bg-slate-900 rounded-2xl overflow-hidden">
            @if (product()!.images && product()!.images.length > 0) {
              <img
                [src]="product()!.images[selectedImageIndex()]"
                [alt]="product()!.name"
                class="w-full h-full object-cover"
                itemprop="image">
            } @else {
              <div class="w-full h-full flex items-center justify-center">
                <svg class="h-24 w-24 text-slate-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                </svg>
              </div>
            }

            <!-- Stock Badge Overlay -->
            <div class="absolute top-4 left-4 flex flex-col gap-2">
              @if (!product()!.inStock) {
                <span class="px-3 py-1 text-sm font-semibold text-white bg-rose-600 rounded-full shadow-lg">Agotado</span>
              } @else if (product()!.isLowStock) {
                <span class="px-3 py-1 text-sm font-semibold text-white bg-amber-600 rounded-full shadow-lg">Pocas unidades ({{ product()!.stock }} restantes)</span>
              } @else {
                <span class="px-3 py-1 text-sm font-semibold text-white bg-emerald-600 rounded-full shadow-lg">En stock ({{ product()!.stock }} disponibles)</span>
              }
            </div>

            <!-- Wishlist/Share -->
            <div class="absolute top-4 right-4 flex flex-col gap-2">
              <button
                class="p-2 bg-white/90 dark:bg-slate-900/90 rounded-full shadow-lg hover:shadow-xl hover:bg-white dark:hover:bg-slate-900 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                aria-label="Agregar a favoritos">
                <svg class="h-5 w-5 text-slate-600 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path>
                </svg>
              </button>
              <button
                class="p-2 bg-white/90 dark:bg-slate-900/90 rounded-full shadow-lg hover:shadow-xl hover:bg-white dark:hover:bg-slate-900 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                aria-label="Compartir producto">
                <svg class="h-5 w-5 text-slate-600 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"></path>
                </svg>
              </button>
            </div>
          </div>

          <!-- Thumbnails -->
          @if (product()!.images && product()!.images.length > 1) {
            <div class="grid grid-cols-4 gap-2" role="tablist" aria-label="Miniaturas del producto">
              @for (image of product()!.images; track image; let i = $index) {
                <button
                  (click)="selectedImageIndex.set(i)"
                  [class.ring-2]="selectedImageIndex() === i"
                  [class.ring-indigo-500]="selectedImageIndex() === i"
                  [class.ring-offset-2]="selectedImageIndex() === i"
                  [class.ring-offset-white]="selectedImageIndex() === i"
                  [class.ring-offset-slate-900]="selectedImageIndex() === i"
                  class="aspect-square rounded-lg overflow-hidden border-2 border-transparent hover:border-indigo-300 dark:hover:border-indigo-700 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
                  role="tab"
                  [attr.aria-selected]="selectedImageIndex() === i"
                  [attr.aria-label]="'Imagen ' + (i + 1)">
                  <img [src]="image" [alt]="'Vista ' + (i + 1) + ' de ' + product()!.name" class="w-full h-full object-cover">
                </button>
              }
            </div>
          }
        </section>

        <!-- Product Info -->
        <section class="lg:sticky lg:top-24 space-y-6" itemprop="offers" itemtype="https://schema.org/Offer">
          <!-- Breadcrumb / Category -->
          <div class="flex flex-wrap items-center gap-2 text-sm">
            <a routerLink="/shop/catalog" class="text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Catálogo</a>
            <span class="text-slate-300 dark:text-slate-600">/</span>
            @if (product()!.category) {
              <a
                [routerLink]="['/shop/catalog']"
                [queryParams]="{categoryId: product()!.category.id}"
                class="text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                {{ product()!.category.name }}
              </a>
              <span class="text-slate-300 dark:text-slate-600">/</span>
            }
            <span class="text-slate-900 dark:text-white font-medium truncate">{{ product()!.name }}</span>
          </div>

          <!-- Category Badge & Brand -->
          <div class="flex flex-wrap items-center gap-3">
            @if (product()!.category) {
              <span class="inline-flex items-center px-3 py-1 text-sm font-medium text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-900/30 rounded-full">
                <svg class="h-3.5 w-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path></svg>
                {{ product()!.category.name }}
              </span>
            }
            @if (product()!.brand) {
              <span class="inline-flex items-center px-3 py-1 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-full">
                <svg class="h-3.5 w-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"></path><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"></path></svg>
                {{ product()!.brand.name }}
              </span>
            }
          </div>

          <!-- Product Name -->
          <h1 class="text-3xl sm:text-4xl font-bold font-outfit text-slate-900 dark:text-white" itemprop="name">
            {{ product()!.name }}
          </h1>

          <!-- SKU -->
          @if (product()!.sku) {
            <p class="text-sm text-slate-500 dark:text-slate-400 font-mono">
              SKU: <span itemprop="sku">{{ product()!.sku }}</span>
            </p>
          }

          <!-- Rating Placeholder -->
          <div class="flex items-center gap-3">
            <div class="flex items-center gap-1" role="img" aria-label="4.5 de 5 estrellas">
              @for (star of [1,2,3,4,5]; track star) {
                <svg class="h-5 w-5 text-amber-400 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"></path>
                </svg>
              }
            </div>
            <span class="text-sm text-slate-600 dark:text-slate-400">(12 reseñas)</span>
            <a href="#" class="text-sm text-indigo-600 dark:text-indigo-400 hover:underline">Escribir reseña</a>
          </div>

          <!-- Price -->
          <div class="flex items-baseline gap-4 flex-wrap" itemprop="price" itemtype="https://schema.org/PriceSpecification">
            <meta [attr.content]="product()!.price" itemprop="price" />
            <meta content="USD" itemprop="priceCurrency" />
            <span class="text-4xl font-bold text-slate-900 dark:text-white tabular-nums font-outfit">
              {{ formatPrice(product()!.price) }}
            </span>
          </div>

          <!-- Description -->
          @if (product()!.description) {
            <div class="prose prose-slate dark:prose-invert max-w-none" itemprop="description">
              <p class="text-slate-700 dark:text-slate-300 leading-relaxed">{{ product()!.description }}</p>
            </div>
          }

          <!-- Specs / Meta -->
          <dl class="grid grid-cols-2 gap-4 border-t border-slate-200 dark:border-slate-700 pt-6">
            <div>
              <dt class="text-sm text-slate-500 dark:text-slate-400">Stock disponible</dt>
              <dd class="text-lg font-semibold text-slate-900 dark:text-white">{{ product()!.stock }} unidades</dd>
            </div>
            <div>
              <dt class="text-sm text-slate-500 dark:text-slate-400">Stock mínimo</dt>
              <dd class="text-lg font-semibold text-slate-900 dark:text-white">{{ product()!.minStock }} unidades</dd>
            </div>
            @if (product()!.weight) {
              <div>
                <dt class="text-sm text-slate-500 dark:text-slate-400">Peso</dt>
                <dd class="text-lg font-semibold text-slate-900 dark:text-white">{{ product()!.weight }} kg</dd>
              </div>
            }
            <div>
              <dt class="text-sm text-slate-500 dark:text-slate-400">Estado</dt>
              <dd class="text-lg font-semibold">
                @if (product()!.isActive) {
                  <span class="text-emerald-600 dark:text-emerald-400">Activo</span>
                } @else {
                  <span class="text-slate-500 dark:text-slate-400">Inactivo</span>
                }
              </dd>
            </div>
          </dl>

          <!-- Quantity Selector & Add to Cart -->
          <div class="space-y-4 border-t border-slate-200 dark:border-slate-700 pt-6">
            <div>
              <label for="quantity" class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Cantidad</label>
              <div class="flex items-center gap-3">
                <div class="flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
                  <button
                    (click)="decrementQuantity()"
                    [disabled]="quantity() <= 1"
                    class="px-4 py-2 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    aria-label="Disminuir cantidad">
                    <svg class="h-5 w-5 text-slate-600 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4"></path>
                    </svg>
                  </button>
                  <input
                    id="quantity"
                    type="number"
                    [(ngModel)]="quantity"
                    [min]="1"
                    [max]="product()!.stock"
                    class="w-20 text-center text-lg font-semibold text-slate-900 dark:text-white bg-transparent border-none focus:outline-none focus:ring-0"
                    [attr.aria-valuemin]="1"
                    [attr.aria-valuemax]="product()!.stock"
                    aria-label="Cantidad">
                  <button
                    (click)="incrementQuantity()"
                    [disabled]="quantity() >= product()!.stock"
                    class="px-4 py-2 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    aria-label="Aumentar cantidad">
                    <svg class="h-5 w-5 text-slate-600 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                    </svg>
                  </button>
                </div>
                <span class="text-sm text-slate-500 dark:text-slate-400">Máx: {{ product()!.stock }}</span>
              </div>
            </div>

            <div class="flex flex-col sm:flex-row gap-3">
              <button
                (click)="addToCart()"
                [disabled]="!product()!.inStock || quantity() > product()!.stock"
                class="flex-1 px-6 py-4 text-lg font-semibold text-white bg-indigo-600 rounded-xl hover:bg-indigo-700 disabled:bg-slate-300 dark:disabled:bg-slate-600 disabled:cursor-not-allowed disabled:text-slate-500 dark:disabled:text-slate-400 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
                [attr.aria-label]="'Agregar ' + quantity() + ' unidad(es) de ' + product()!.name + ' al carrito'">
                <svg class="h-5 w-5 inline-block mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path>
                </svg>
                {{ product()!.inStock ? 'Agregar al Carrito' : 'Agotado' }}
              </button>

              <button
                class="flex-1 px-6 py-4 text-lg font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl hover:bg-indigo-100 dark:hover:bg-indigo-900/50 border border-indigo-200 dark:border-indigo-800 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
                aria-label="Comprar ahora">
                Comprar Ahora
              </button>
            </div>

            <!-- Trust Badges -->
            <div class="flex flex-wrap items-center gap-4 text-sm text-slate-600 dark:text-slate-400">
              <div class="flex items-center gap-1.5">
                <svg class="h-5 w-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                <span>Garantía de satisfacción</span>
              </div>
              <div class="flex items-center gap-1.5">
                <svg class="h-5 w-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                <span>Devoluciones 30 días</span>
              </div>
              <div class="flex items-center gap-1.5">
                <svg class="h-5 w-5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                <span>Pago seguro</span>
              </div>
            </div>
          </div>
        </section>
      </article>

      <!-- Related Products Section -->
      @if (relatedProducts().length > 0) {
        <section class="mt-16" aria-labelledby="related-heading">
          <h2 id="related-heading" class="text-2xl font-bold font-outfit text-slate-900 dark:text-white mb-6">Productos Relacionados</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            @for (related of relatedProducts(); track related.id) {
              <article class="group bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden hover:shadow-lg hover:border-indigo-200 dark:hover:border-indigo-800 transition-all duration-300">
                <div class="relative aspect-square bg-slate-50 dark:bg-slate-900 overflow-hidden">
                  @if (related.images && related.images.length > 0) {
                    <img [src]="related.images[0]" [alt]="related.name" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300">
                  } @else {
                    <div class="w-full h-full flex items-center justify-center">
                      <svg class="h-12 w-12 text-slate-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                    </div>
                  }
                </div>
                <div class="p-4">
                  @if (related.category) {
                    <span class="inline-block text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-2">{{ related.category.name }}</span>
                  }
                  <h3 class="font-semibold text-slate-900 dark:text-white text-base mb-1 line-clamp-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    <a [routerLink]="['/shop/products', related.id]">{{ related.name }}</a>
                  </h3>
                  <div class="flex items-baseline justify-between">
                    <span class="text-lg font-bold text-slate-900 dark:text-white tabular-nums font-outfit">
                      {{ formatPrice(related.price) }}
                    </span>
                    <button
                      (click)="addRelatedToCart(related)"
                      [disabled]="!related.inStock"
                      class="p-2 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      aria-label="Agregar {{ related.name }} al carrito">
                      <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                    </button>
                  </div>
                </div>
              </article>
            }
          </div>
        </section>
      }
    }
  `,
  styles: []
})
export class ProductDetailComponent implements OnInit {
  product = signal<Product | null>(null);
  relatedProducts = signal<Product[]>([]);
  isLoading = signal(true);
  selectedImageIndex = signal(0);
  quantity = signal(1);

  constructor(
    private api: ApiService,
    private cartService: CartService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.loadProduct(id);
      }
    });
  }

  private loadProduct(id: string): void {
    this.isLoading.set(true);
    this.selectedImageIndex.set(0);
    this.quantity.set(1);

    this.api.getPublicProduct(id).subscribe({
      next: (product) => {
        this.product.set(product);
        this.isLoading.set(false);
        this.loadRelatedProducts(product.categoryId, product.id);
      },
      error: (err) => {
        console.error('Error loading product:', err);
        this.product.set(null);
        this.isLoading.set(false);
      }
    });
  }

  private loadRelatedProducts(categoryId: string, excludeId: string): void {
    this.api.getPublicProducts({ categoryId, limit: 4, isActive: true }).subscribe({
      next: (res) => {
        this.relatedProducts.set(res.data.filter(p => p.id !== excludeId).slice(0, 4));
      },
      error: (err) => console.error('Error loading related products:', err)
    });
  }

  incrementQuantity(): void {
    const product = this.product();
    if (product && this.quantity() < product.stock) {
      this.quantity.update(q => q + 1);
    }
  }

  decrementQuantity(): void {
    if (this.quantity() > 1) {
      this.quantity.update(q => q - 1);
    }
  }

  addToCart(): void {
    const product = this.product();
    if (!product || !product.inStock) return;

    const cartItem: CartItem = {
      productId: product.id,
      productName: product.name,
      productSku: product.sku,
      productImage: product.images?.[0],
      unitPrice: product.price,
      quantity: this.quantity(),
      stock: product.stock
    };

    this.cartService.addItem(cartItem);
    this.quantity.set(1); // Reset quantity after adding
  }

  addRelatedToCart(related: Product): void {
    if (!related.inStock) return;

    const cartItem: CartItem = {
      productId: related.id,
      productName: related.name,
      productSku: related.sku,
      productImage: related.images?.[0],
      unitPrice: related.price,
      quantity: 1,
      stock: related.stock
    };

    this.cartService.addItem(cartItem);
  }

  formatPrice(price: number): string {
    return price.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  protected Math = Math;
}