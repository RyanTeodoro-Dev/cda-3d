import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AdminProductService } from '../../../core/services/admin-product.service';
import { ProductService } from '../../../../core/services/product.service';

@Component({
  selector: 'app-admin-dashboard-home',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './dashboard-home.html'
})
export class DashboardHome {
  private readonly adminProducts = inject(AdminProductService);
  private readonly catalog = inject(ProductService);

  readonly totalProducts = computed(() => this.adminProducts.getAll().length);
  readonly featuredCount = computed(() => this.adminProducts.getAll().filter(p => p.featured).length);
  readonly onOfferCount = computed(() =>
    this.adminProducts.getAll().filter(p => !!p.compareAtPrice && p.compareAtPrice > p.price).length
  );
  readonly categoryCount = computed(() => this.catalog.getCategories().length);

  readonly recentProducts = computed(() => [...this.adminProducts.getAll()].reverse().slice(0, 5));

  categoryName(id: string): string {
    return this.catalog.getCategories().find(c => c.id === id)?.name ?? id;
  }

  formatPrice(value: number): string {
    return `R$ ${value.toFixed(2).replace('.', ',')}`;
  }
}
