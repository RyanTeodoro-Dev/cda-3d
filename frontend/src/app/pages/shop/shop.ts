import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { Product } from '../../core/models/product.model';
import { ProductCard } from '../../shared/product-card/product-card';

@Component({
  selector: 'app-shop',
  standalone: true,
  imports: [ProductCard],
  templateUrl: './shop.html',
  styleUrl: './shop.scss'
})
export class Shop implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productsSvc = inject(ProductService);
  private readonly cart = inject(CartService);

  readonly categories = this.productsSvc.getCategories();
  private readonly allProducts = this.productsSvc.getAll();

  readonly activeCategory = signal<string | null>(null);
  readonly searchTerm = signal('');

  /** Banner grande no topo, trocando conforme a categoria selecionada — mesmas artes 1800x500 do carrossel da home. */
  readonly bannerImage = computed(() => `img/banners/categorias/${this.activeCategory() ?? 'todos'}.png`);

  readonly filtered = computed(() => {
    let list = this.allProducts;
    const cat = this.activeCategory();
    if (cat) {
      list = list.filter(p => p.category === cat);
    }
    const term = this.searchTerm().trim().toLowerCase();
    if (term) {
      list = list.filter(p => p.name.toLowerCase().includes(term));
    }
    return list;
  });

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.activeCategory.set(params.get('categoria'));
    });
    this.route.queryParamMap.subscribe(params => {
      this.searchTerm.set(params.get('busca') ?? '');
    });
  }

  selectCategory(id: string | null): void {
    this.router.navigate(id ? ['/loja', id] : ['/loja'], {
      queryParamsHandling: 'preserve'
    });
  }

  categoryName(id: string): string {
    return this.categories.find(c => c.id === id)?.name ?? id;
  }

  onAddToCart(product: Product): void {
    this.cart.add(product.id);
  }
}
