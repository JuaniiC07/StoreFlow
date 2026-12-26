import { Injectable, signal, computed, effect } from '@angular/core';

export interface CartItem {
  productId: string;
  productName: string;
  productSku: string;
  productImage?: string;
  unitPrice: number;
  quantity: number;
  stock: number;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private readonly STORAGE_KEY = 'storeflow_cart';

  items = signal<CartItem[]>([]);

  constructor() {
    // Load from localStorage on init
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved) {
      try {
        this.items.set(JSON.parse(saved));
      } catch {
        this.items.set([]);
      }
    }

    // Persist to localStorage on changes
    effect(() => {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.items()));
    });
  }

  // Computed values
  itemCount = computed(() => this.items().reduce((sum, item) => sum + item.quantity, 0));
  subtotal = computed(() => this.items().reduce((sum, item) => sum + item.unitPrice * item.quantity, 0));
  isEmpty = computed(() => this.items().length === 0);

  // Actions
  addItem(item: CartItem): void {
    this.items.update(current => {
      const existingIndex = current.findIndex(i => i.productId === item.productId);
      if (existingIndex >= 0) {
        const updated = [...current];
        const newQuantity = Math.min(updated[existingIndex].quantity + item.quantity, item.stock);
        updated[existingIndex] = { ...updated[existingIndex], quantity: newQuantity };
        return updated;
      }
      return [...current, { ...item, quantity: Math.min(item.quantity, item.stock) }];
    });
  }

  removeItem(productId: string): void {
    this.items.update(current => current.filter(item => item.productId !== productId));
  }

  updateQuantity(productId: string, quantity: number): void {
    this.items.update(current => {
      const item = current.find(i => i.productId === productId);
      if (!item) return current;

      const newQuantity = Math.max(1, Math.min(quantity, item.stock));
      return current.map(i => i.productId === productId ? { ...i, quantity: newQuantity } : i);
    });
  }

  increment(productId: string): void {
    this.items.update(current => {
      const item = current.find(i => i.productId === productId);
      if (!item) return current;
      if (item.quantity >= item.stock) return current;
      return current.map(i => i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i);
    });
  }

  decrement(productId: string): void {
    this.items.update(current => {
      const item = current.find(i => i.productId === productId);
      if (!item) return current;
      if (item.quantity <= 1) return current;
      return current.map(i => i.productId === productId ? { ...i, quantity: i.quantity - 1 } : i);
    });
  }

  clear(): void {
    this.items.set([]);
  }

  // For checkout - convert to order items format
  getOrderItems(): { productId: string; quantity: number }[] {
    return this.items().map(item => ({
      productId: item.productId,
      quantity: item.quantity
    }));
  }
}