import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { Product as ProductModel } from '../../core/models/product.model';
import { ProductCard } from '../../shared/product-card/product-card';

interface Highlight {
  icon: string;
  text: string;
}

const HIGHLIGHTS: Highlight[] = [
  { icon: 'ri-shapes-line', text: 'Impressão 3D com acabamento cuidadoso, camada por camada' },
  { icon: 'ri-magic-line', text: 'Sob encomenda — pode ser personalizado sob consulta' },
  { icon: 'ri-whatsapp-line', text: 'Combine detalhes, pagamento e entrega direto pelo WhatsApp' },
  { icon: 'ri-shield-check-line', text: 'Problema com a peça? A gente resolve a troca' }
];

@Component({
  imports: [RouterLink, ProductCard],
  selector: 'app-product',
  styleUrl: './product.scss',
  templateUrl: './product.html',
})
export class Product implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productsSvc = inject(ProductService);
  private readonly cart = inject(CartService);

  readonly product = signal<ProductModel | undefined>(undefined);
  readonly qty = signal(1);
  readonly selectedImage = signal(0);
  readonly selectedColorIndex = signal(0);
  readonly highlights = HIGHLIGHTS;

  readonly relatedProducts = computed(() => {
    const p = this.product();
    if (!p) return [];
    return this.productsSvc
      .getByCategory(p.category)
      .filter(item => item.id !== p.id)
      .slice(0, 4);
  });

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      const slug = params.get('slug');
      this.product.set(slug ? this.productsSvc.getBySlug(slug) : undefined);
      this.qty.set(1);
      this.selectedImage.set(0);
      this.selectedColorIndex.set(0);
    });
  }

  selectImage(index: number): void {
    this.selectedImage.set(index);
  }

  selectColor(index: number): void {
    this.selectedColorIndex.set(index);
  }

  increment(): void {
    this.qty.update(v => v + 1);
  }

  decrement(): void {
    this.qty.update(v => Math.max(1, v - 1));
  }

  addToCart(): void {
    const p = this.product();
    if (!p) return;
    this.cart.add(p.id, this.qty());
  }

  buyNow(): void {
    this.addToCart();
    this.router.navigate(['/carrinho']);
  }

  onRelatedAddToCart(product: ProductModel): void {
    this.cart.add(product.id);
  }

  formatPrice(value: number): string {
    return `R$ ${value.toFixed(2).replace('.', ',')}`;
  }

  discountPercent(p: ProductModel): number | null {
    if (!p.compareAtPrice || p.compareAtPrice <= p.price) return null;
    return Math.round((1 - p.price / p.compareAtPrice) * 100);
  }
}
