import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../../../core/services/product.service';
import { CartService } from '../../../../core/services/cart.service';
import { Product } from '../../../../core/models/product.model';
import { ProductCard } from '../../../../shared/product-card/product-card';
import { RevealOnScrollDirective } from '../../../../shared/reveal-on-scroll.directive';

@Component({
  selector: 'app-trending-products',
  standalone: true,
  imports: [RouterLink, ProductCard, RevealOnScrollDirective],
  templateUrl: './trending-products.html',
  styleUrl: './trending-products.scss'
})
export class TrendingProducts {
  private readonly products = inject(ProductService);
  private readonly cart = inject(CartService);

  readonly items = this.products.getFeatured().slice(0, 5);

  onAddToCart(product: Product): void {
    this.cart.add(product.id);
  }
}
