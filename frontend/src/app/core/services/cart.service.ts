import { Injectable, PLATFORM_ID, Signal, afterNextRender, computed, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ProductService } from './product.service';
import { Product } from '../models/product.model';

export interface CartItem {
  productId: string;
  qty: number;
}

export interface CartLine {
  item: CartItem;
  product: Product;
}

const STORAGE_KEY = 'cda3d-carrinho';

/**
 * Estado do carrinho em signals, persistido no localStorage (mesma ideia
 * do LanguageService da CConect: lê no boot, grava a cada mudança via
 * effect, sempre guardado por isPlatformBrowser pra não quebrar o SSR).
 */
@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly products = inject(ProductService);

  private readonly itemsSignal = signal<CartItem[]>([]);
  readonly items: Signal<CartItem[]> = this.itemsSignal.asReadonly();

  readonly lines: Signal<CartLine[]> = computed(() =>
    this.itemsSignal()
      .map(item => ({ item, product: this.products.getById(item.productId) }))
      .filter((line): line is CartLine => !!line.product)
  );

  readonly totalQty = computed(() => this.itemsSignal().reduce((sum, i) => sum + i.qty, 0));

  readonly subtotal = computed(() =>
    this.lines().reduce((sum, line) => sum + line.product.price * line.item.qty, 0)
  );

  private hydrated = false;

  constructor() {
    /* Lido só depois do primeiro render (nunca durante SSR) pra não gerar
       divergência entre o HTML pré-renderizado e o carrinho real do
       navegador, o que quebraria a hidratação. */
    afterNextRender(() => {
      this.itemsSignal.set(this.readFromStorage());
      this.hydrated = true;
    });

    effect(() => {
      const items = this.itemsSignal();
      /* Sem essa guarda, o primeiro disparo do effect (antes da leitura
         acima) grava "[]" no storage e sobrescreve o carrinho salvo. */
      if (isPlatformBrowser(this.platformId) && this.hydrated) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      }
    });
  }

  add(productId: string, qty = 1): void {
    const items = this.itemsSignal();
    const idx = items.findIndex(i => i.productId === productId);
    if (idx >= 0) {
      const next = [...items];
      next[idx] = { ...next[idx], qty: next[idx].qty + qty };
      this.itemsSignal.set(next);
    } else {
      this.itemsSignal.set([...items, { productId, qty }]);
    }
  }

  updateQty(productId: string, qty: number): void {
    if (qty <= 0) {
      this.remove(productId);
      return;
    }
    this.itemsSignal.set(this.itemsSignal().map(i => (i.productId === productId ? { ...i, qty } : i)));
  }

  remove(productId: string): void {
    this.itemsSignal.set(this.itemsSignal().filter(i => i.productId !== productId));
  }

  clear(): void {
    this.itemsSignal.set([]);
  }

  private readFromStorage(): CartItem[] {
    if (!isPlatformBrowser(this.platformId)) return [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  }
}
