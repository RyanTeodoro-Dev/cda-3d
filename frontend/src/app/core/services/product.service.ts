import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_URL } from '../api-url';
import { Product, ProductCategory } from '../models/product.model';

/**
 * Busca o catálogo real do backend (Spring Boot + H2) uma vez, no boot do
 * app (ver `load()` chamado via provideAppInitializer em app.config.ts), e
 * guarda tudo em signals. Os métodos públicos continuam síncronos — só
 * passam a ler dos signals em vez do array fixo de antes — então nenhum
 * dos componentes que consome este service precisou mudar.
 */
@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);

  private readonly productsSignal = signal<Product[]>([]);
  private readonly categoriesSignal = signal<ProductCategory[]>([]);

  /**
   * Nunca lança erro pra fora: se o backend estiver fora do ar (ou, no
   * build de produção, inalcançável porque a extração de rotas do Angular
   * roda o app initializer antes do deploy existir de verdade), o app
   * segue com o catálogo vazio em vez de travar o boot inteiro.
   */
  async load(): Promise<void> {
    try {
      const [products, categories] = await Promise.all([
        firstValueFrom(this.http.get<Product[]>(`${API_URL}/produtos`)),
        firstValueFrom(this.http.get<ProductCategory[]>(`${API_URL}/categorias`))
      ]);
      this.productsSignal.set(products);
      this.categoriesSignal.set(categories);
    } catch {
      console.warn('Não foi possível carregar o catálogo agora.');
    }
  }

  getCategories(): ProductCategory[] {
    return this.categoriesSignal();
  }

  getAll(): Product[] {
    return this.productsSignal();
  }

  getByCategory(categoryId: string): Product[] {
    return this.productsSignal().filter(p => p.category === categoryId);
  }

  getFeatured(): Product[] {
    return this.productsSignal().filter(p => p.featured);
  }

  getBySlug(slug: string): Product | undefined {
    return this.productsSignal().find(p => p.slug === slug);
  }

  getById(id: string): Product | undefined {
    return this.productsSignal().find(p => p.id === id);
  }

  search(term: string): Product[] {
    const q = term.trim().toLowerCase();
    if (!q) return this.productsSignal();
    return this.productsSignal().filter(p => p.name.toLowerCase().includes(q));
  }

  /** Amostra aleatória de `count` produtos, sem repetir. */
  getRandom(count: number): Product[] {
    const shuffled = [...this.productsSignal()].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }
}
