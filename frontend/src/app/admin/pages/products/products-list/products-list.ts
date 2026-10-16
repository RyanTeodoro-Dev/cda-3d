import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminProductService } from '../../../core/services/admin-product.service';
import { ProductService } from '../../../../core/services/product.service';

@Component({
  selector: 'app-admin-products-list',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './products-list.html'
})
export class ProductsList {
  private readonly adminProducts = inject(AdminProductService);
  private readonly catalog = inject(ProductService);

  readonly search = signal('');
  readonly confirmingDeleteId = signal<string | null>(null);

  readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    const all = this.adminProducts.getAll();
    if (!term) return all;
    return all.filter(p => p.name.toLowerCase().includes(term));
  });

  /* Os mesmos 5 primeiros que trending-products.ts mostra na home — pra
     ficar claro na lista quais dos marcados "em destaque" realmente
     aparecem lá (se tiver mais de 5 marcados, só os 5 primeiros contam). */
  readonly featuredOnHomeIds = computed(() => new Set(this.catalog.getFeatured().slice(0, 5).map(p => p.id)));

  categoryName(id: string): string {
    return this.catalog.getCategories().find(c => c.id === id)?.name ?? id;
  }

  isFeaturedOnHome(id: string): boolean {
    return this.featuredOnHomeIds().has(id);
  }

  onSearchInput(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  askDelete(id: string): void {
    this.confirmingDeleteId.set(id);
  }

  cancelDelete(): void {
    this.confirmingDeleteId.set(null);
  }

  async confirmDelete(id: string): Promise<void> {
    await this.adminProducts.delete(id);
    this.confirmingDeleteId.set(null);
  }

  discountPercent(price: number, compareAtPrice?: number): number | null {
    if (!compareAtPrice || compareAtPrice <= price) return null;
    return Math.round((1 - price / compareAtPrice) * 100);
  }

  formatPrice(value: number): string {
    return `R$ ${value.toFixed(2).replace('.', ',')}`;
  }
}
