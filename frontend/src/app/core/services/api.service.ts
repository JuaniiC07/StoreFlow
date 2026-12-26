import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  isActive: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface Category {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  _count?: { products: number };
  products?: Product[];
  createdAt: string;
  updatedAt: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description: string | null;
  price: number;
  costPrice: number;
  stock: number;
  minStock: number;
  weight: number | null;
  images: string[];
  isActive: boolean;
  categoryId: string;
  category?: Category;
  brandId: string | null;
  brand?: Brand;
  isLowStock: boolean;
  inStock?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Brand {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryMovement {
  id: string;
  productId: string;
  product?: { id: string; name: string; sku: string; stock: number };
  type: 'IN' | 'OUT' | 'ADJUSTMENT';
  quantity: number;
  reason: string;
  userId: string;
  user?: { id: string; firstName: string; lastName: string };
  referenceId: string | null;
  createdAt: string;
}

export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  address: string | null;
  _count?: { orders: number };
  orders?: Order[];
  createdAt: string;
  updatedAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  product?: { id: string; name: string; sku: string; price: number };
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  status: 'PENDING' | 'DELIVERED' | 'CANCELLED';
  paymentStatus: string;
  shippingAddress: string;
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateCategoryDto {
  name: string;
  description?: string;
}

export interface UpdateCategoryDto {
  name?: string;
  description?: string;
  isActive?: boolean;
}

export interface CreateProductDto {
  sku: string;
  name: string;
  description?: string;
  price: number;
  costPrice: number;
  stock?: number;
  minStock?: number;
  weight?: number;
  images?: string[];
  categoryId: string;
  brandId?: string;
}

export interface UpdateProductDto {
  name?: string;
  description?: string;
  price?: number;
  costPrice?: number;
  minStock?: number;
  weight?: number;
  images?: string[];
  isActive?: boolean;
  categoryId?: string;
  brandId?: string;
}

export interface CreateInventoryMovementDto {
  productId: string;
  type: 'IN' | 'OUT' | 'ADJUSTMENT';
  quantity: number;
  reason: string;
}

export interface CreateCustomerDto {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
}

export interface UpdateCustomerDto {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  address?: string;
}

export interface CreateSupplierDto {
  name: string;
  email: string;
  phone?: string;
  address?: string;
}

export interface UpdateSupplierDto {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  isActive?: boolean;
}

export interface CreateOrderItemDto {
  productId: string;
  quantity: number;
}

export interface CreateOrderDto {
  items: CreateOrderItemDto[];
  customerId: string;
  discount?: number;
  shippingCost?: number;
}

export interface UpdateOrderDto {
  status?: 'PENDING' | 'DELIVERED' | 'CANCELLED';
  discount?: number;
}

export interface ProductQueryParams {
  search?: string;
  categoryId?: string;
  isActive?: boolean;
  lowStock?: boolean;
  sortBy?: string;
  order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface PublicProductQueryParams {
  search?: string;
  categoryId?: string;
  brandId?: string;
  isActive?: boolean;
  inStock?: boolean;
  sortBy?: 'name' | 'price' | 'createdAt';
  order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface PublicCategoryQueryParams {
  search?: string;
  isActive?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private getParams(params: Record<string, any>): HttpParams {
    let httpParams = new HttpParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        httpParams = httpParams.set(key, value);
      }
    });
    return httpParams;
  }

  // Categories
  getCategories(): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.baseUrl}/categories`);
  }

  getCategory(id: string): Observable<Category> {
    return this.http.get<Category>(`${this.baseUrl}/categories/${id}`);
  }

  createCategory(dto: CreateCategoryDto): Observable<Category> {
    return this.http.post<Category>(`${this.baseUrl}/categories`, dto);
  }

  updateCategory(id: string, dto: UpdateCategoryDto): Observable<Category> {
    return this.http.put<Category>(`${this.baseUrl}/categories/${id}`, dto);
  }

  deleteCategory(id: string): Observable<Category> {
    return this.http.delete<Category>(`${this.baseUrl}/categories/${id}`);
  }

  // Products
  getProducts(params: ProductQueryParams = {}): Observable<PaginatedResponse<Product>> {
    return this.http.get<PaginatedResponse<Product>>(`${this.baseUrl}/products`, {
      params: this.getParams(params)
    });
  }

  getProduct(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/products/${id}`);
  }

  createProduct(dto: CreateProductDto): Observable<Product> {
    return this.http.post<Product>(`${this.baseUrl}/products`, dto);
  }

  updateProduct(id: string, dto: UpdateProductDto): Observable<Product> {
    return this.http.put<Product>(`${this.baseUrl}/products/${id}`, dto);
  }

  deleteProduct(id: string): Observable<Product> {
    return this.http.delete<Product>(`${this.baseUrl}/products/${id}`);
  }

  toggleProductStatus(id: string): Observable<{ id: string; isActive: boolean; message: string }> {
    return this.http.put<{ id: string; isActive: boolean; message: string }>(
      `${this.baseUrl}/products/${id}/toggle`, {});
  }

  // Inventory
  getInventoryMovements(): Observable<InventoryMovement[]> {
    return this.http.get<InventoryMovement[]>(`${this.baseUrl}/inventory/movements`);
  }

  createInventoryMovement(dto: CreateInventoryMovementDto): Observable<InventoryMovement> {
    return this.http.post<InventoryMovement>(`${this.baseUrl}/inventory/movements`, dto);
  }

  // Customers
  getCustomers(): Observable<Customer[]> {
    return this.http.get<Customer[]>(`${this.baseUrl}/customers`);
  }

  getCustomer(id: string): Observable<Customer> {
    return this.http.get<Customer>(`${this.baseUrl}/customers/${id}`);
  }

  createCustomer(dto: CreateCustomerDto): Observable<Customer> {
    return this.http.post<Customer>(`${this.baseUrl}/customers`, dto);
  }

  updateCustomer(id: string, dto: UpdateCustomerDto): Observable<Customer> {
    return this.http.put<Customer>(`${this.baseUrl}/customers/${id}`, dto);
  }

  deleteCustomer(id: string): Observable<Customer> {
    return this.http.delete<Customer>(`${this.baseUrl}/customers/${id}`);
  }

  // Suppliers
  getSuppliers(): Observable<Supplier[]> {
    return this.http.get<Supplier[]>(`${this.baseUrl}/suppliers`);
  }

  getSupplier(id: string): Observable<Supplier> {
    return this.http.get<Supplier>(`${this.baseUrl}/suppliers/${id}`);
  }

  createSupplier(dto: CreateSupplierDto): Observable<Supplier> {
    return this.http.post<Supplier>(`${this.baseUrl}/suppliers`, dto);
  }

  updateSupplier(id: string, dto: UpdateSupplierDto): Observable<Supplier> {
    return this.http.put<Supplier>(`${this.baseUrl}/suppliers/${id}`, dto);
  }

  deleteSupplier(id: string): Observable<Supplier> {
    return this.http.delete<Supplier>(`${this.baseUrl}/suppliers/${id}`);
  }

  // Orders
  getOrders(params: Record<string, any> = {}): Observable<PaginatedResponse<Order>> {
    return this.http.get<PaginatedResponse<Order>>(`${this.baseUrl}/orders`, {
      params: this.getParams(params)
    });
  }

  getOrder(id: string): Observable<Order> {
    return this.http.get<Order>(`${this.baseUrl}/orders/${id}`);
  }

  createOrder(dto: CreateOrderDto): Observable<Order> {
    return this.http.post<Order>(`${this.baseUrl}/orders`, dto);
  }

  updateOrder(id: string, dto: UpdateOrderDto): Observable<Order> {
    return this.http.put<Order>(`${this.baseUrl}/orders/${id}`, dto);
  }

  deleteOrder(id: string): Observable<Order> {
    return this.http.delete<Order>(`${this.baseUrl}/orders/${id}`);
  }

  // Public Storefront API
  getPublicProducts(params: PublicProductQueryParams = {}): Observable<PaginatedResponse<Product>> {
    return this.http.get<PaginatedResponse<Product>>(`${this.baseUrl}/public/products`, {
      params: this.getParams(params)
    });
  }

  getPublicProduct(id: string): Observable<Product> {
    return this.http.get<Product>(`${this.baseUrl}/public/products/${id}`);
  }

  getPublicCategories(params: PublicCategoryQueryParams = {}): Observable<Category[]> {
    return this.http.get<Category[]>(`${this.baseUrl}/public/categories`, {
      params: this.getParams(params)
    });
  }

  getPublicBrands(): Observable<Brand[]> {
    return this.http.get<Brand[]>(`${this.baseUrl}/public/brands`);
  }

  // Authenticated client orders
  createPublicOrder(dto: { items: CreateOrderItemDto[]; shippingAddress: string; discount?: number; shippingCost?: number }): Observable<Order> {
    return this.http.post<Order>(`${this.baseUrl}/public/orders`, dto);
  }

  getMyOrders(params: Record<string, any> = {}): Observable<PaginatedResponse<Order>> {
    return this.http.get<PaginatedResponse<Order>>(`${this.baseUrl}/public/orders`, {
      params: this.getParams(params)
    });
  }
}