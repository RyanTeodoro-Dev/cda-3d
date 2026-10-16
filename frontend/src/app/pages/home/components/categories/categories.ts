import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../../../core/services/product.service';
import { RevealOnScrollDirective } from '../../../../shared/reveal-on-scroll.directive';

@Component({
  selector: 'app-categories',
  standalone: true,
  imports: [RouterLink, RevealOnScrollDirective],
  templateUrl: './categories.html',
  styleUrl: './categories.scss'
})
export class Categories {
  private readonly products = inject(ProductService);
  readonly categories = this.products.getCategories();
}
