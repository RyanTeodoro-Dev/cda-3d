import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealOnScrollDirective } from '../../../../shared/reveal-on-scroll.directive';

@Component({
  selector: 'app-promo-banner',
  standalone: true,
  imports: [RouterLink, RevealOnScrollDirective],
  templateUrl: './promo-banner.html',
  styleUrl: './promo-banner.scss'
})
export class PromoBanner {}
