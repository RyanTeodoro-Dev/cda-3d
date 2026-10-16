import { Component } from '@angular/core';
import { RevealOnScrollDirective } from '../../../../shared/reveal-on-scroll.directive';

@Component({
  selector: 'app-perks',
  standalone: true,
  imports: [RevealOnScrollDirective],
  templateUrl: './perks.html',
  styleUrl: './perks.scss'
})
export class Perks {}
