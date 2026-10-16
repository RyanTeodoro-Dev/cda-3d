import { Component } from '@angular/core';
import { RevealOnScrollDirective } from '../../../../shared/reveal-on-scroll.directive';

@Component({
  selector: 'app-payment-trust',
  standalone: true,
  imports: [RevealOnScrollDirective],
  templateUrl: './payment-trust.html',
  styleUrl: './payment-trust.scss'
})
export class PaymentTrust {}
