import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_URL } from '../../../core/api-url';
import { ProductService } from '../../../core/services/product.service';
import { Product } from '../../../core/models/product.model';

/**
 * CRUD de produtos do painel admin. As leituras reaproveitam o mesmo
 * catálogo do `ProductService` (não faz sentido ter dois estados
 * separados); criar/editar/excluir chamam a API admin do backend
 * (protegida por JWT via o `adminAuthInterceptor`) e depois recarregam o
 * catálogo, pra loja e o painel ficarem sempre em sincronia.
 */
@Injectable({ providedIn: 'root' })
export class AdminProductService {
  private readonly http = inject(HttpClient);
  private readonly catalog = inject(ProductService);

  getAll(): Product[] {
    return this.catalog.getAll();
  }

  getById(id: string): Product | undefined {
    return this.catalog.getById(id);
  }

  async create(product: Product): Promise<void> {
    await firstValueFrom(this.http.post(`${API_URL}/admin/produtos`, product));
    await this.catalog.load();
  }

  async update(id: string, changes: Product): Promise<void> {
    await firstValueFrom(this.http.put(`${API_URL}/admin/produtos/${id}`, changes));
    await this.catalog.load();
  }

  async delete(id: string): Promise<void> {
    await firstValueFrom(this.http.delete(`${API_URL}/admin/produtos/${id}`));
    await this.catalog.load();
  }
}
