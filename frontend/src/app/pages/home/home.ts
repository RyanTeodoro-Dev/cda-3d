import { Component } from '@angular/core';
import { Hero } from './components/hero/hero';
import { PromoCarousel } from './components/promo-carousel/promo-carousel';
import { Perks } from './components/perks/perks';
import { Categories } from './components/categories/categories';
import { TrendingProducts } from './components/trending-products/trending-products';
import { RandomProducts } from './components/random-products/random-products';
import { PromoBanner } from './components/promo-banner/promo-banner';
import { Features } from './components/features/features';
import { Testimonials } from './components/testimonials/testimonials';
import { PaymentTrust } from './components/payment-trust/payment-trust';
import { Faq } from './components/faq/faq';

@Component({
  imports: [Hero, PromoCarousel, Perks, Categories, TrendingProducts, RandomProducts, PromoBanner, Features, Testimonials, PaymentTrust, Faq],
  selector: 'app-home',
  styleUrl: './home.scss',
  templateUrl: './home.html',
})
export class Home { }
