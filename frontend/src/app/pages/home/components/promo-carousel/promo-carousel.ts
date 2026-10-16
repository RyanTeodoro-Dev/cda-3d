import { Component, OnDestroy, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RevealOnScrollDirective } from '../../../../shared/reveal-on-scroll.directive';

interface Slide {
  image: string;
  alt: string;
}

const AUTOPLAY_MS = 5000;
/** Precisa bater com a duração de `transition: transform` no .scss. */
const TRANSITION_MS = 500;

/** Carrossel de banners promocionais — cantos bem arredondados, como o
 * carrossel de destaque da Gocase. As imagens já vêm prontas (arte +
 * texto embutidos), então o componente só cuida da navegação/autoplay.
 *
 * Loop infinito "de verdade": clona o primeiro slide no final e o último
 * no início da trilha. Ao ultrapassar o último slide real, a animação
 * continua para frente até o clone; passado o tempo da transição, a
 * trilha é teleportada sem animação de volta pro slide real equivalente —
 * o usuário nunca vê o "salto" de volta ao início. O teleporte usa um
 * temporizador (não o evento `transitionend`) porque esse evento não
 * dispara de forma confiável quando a aba fica em segundo plano ou com
 * "reduzir movimento" ativo, o que deixaria o carrossel travado no clone.
 */
@Component({
  selector: 'app-promo-carousel',
  standalone: true,
  imports: [RevealOnScrollDirective],
  templateUrl: './promo-carousel.html',
  styleUrl: './promo-carousel.scss'
})
export class PromoCarousel implements OnInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private autoplayTimer?: ReturnType<typeof setInterval>;
  private snapTimer?: ReturnType<typeof setTimeout>;

  readonly slides: Slide[] = [
    { image: 'img/carrossel/slide-1.png', alt: 'Nossa loja completa, com super descontos de até 60% OFF' },
    { image: 'img/carrossel/slide-2.png', alt: 'Confira nossa nova coleção, com preços a partir de R$ 39,00' },
    { image: 'img/carrossel/slide-3.png', alt: 'Envio para todo o Brasil, compra segura e satisfação garantida' },
    { image: 'img/carrossel/slide-4.png', alt: 'CDA 3D — encontre seu desejo ideal' }
  ];

  /** [clone do último, ...slides reais, clone do primeiro] — é isso que o template renderiza. */
  readonly trackSlides: Slide[] = [
    this.slides[this.slides.length - 1],
    ...this.slides,
    this.slides[0]
  ];

  private readonly lastRealIndex = this.trackSlides.length - 2;
  private readonly cloneIndex = this.trackSlides.length - 1;

  /** Índice dentro de trackSlides; 1 == primeiro slide real. */
  readonly trackIndex = signal(1);
  readonly noTransition = signal(false);

  /** Índice do slide real atual, pros dots. */
  readonly current = computed(() => (this.trackIndex() - 1 + this.slides.length) % this.slides.length);

  ngOnInit(): void {
    this.startAutoplay();
  }

  ngOnDestroy(): void {
    this.stopAutoplay();
    this.clearSnapTimer();
  }

  goTo(index: number): void {
    this.moveTo(((index % this.slides.length) + this.slides.length) % this.slides.length + 1);
    this.restartAutoplay();
  }

  next(): void {
    // clampeado: se já estamos animando pro clone final, cliques extras não
    // devem ultrapassar o limite da trilha antes do teleporte acontecer.
    this.moveTo(Math.min(this.trackIndex() + 1, this.cloneIndex));
    this.restartAutoplay();
  }

  prev(): void {
    this.moveTo(Math.max(this.trackIndex() - 1, 0));
    this.restartAutoplay();
  }

  private moveTo(index: number): void {
    this.trackIndex.set(index);
    this.scheduleSnapIfAtBoundary(index);
  }

  /** Se paramos num slide-clone, agenda o teleporte sem transição pro slide real equivalente. */
  private scheduleSnapIfAtBoundary(index: number): void {
    this.clearSnapTimer();

    if (!isPlatformBrowser(this.platformId)) return;

    if (index === this.cloneIndex) {
      this.snapTimer = setTimeout(() => this.snapTo(1), TRANSITION_MS + 30);
    } else if (index === 0) {
      this.snapTimer = setTimeout(() => this.snapTo(this.lastRealIndex), TRANSITION_MS + 30);
    }
  }

  private snapTo(index: number): void {
    this.noTransition.set(true);
    this.trackIndex.set(index);

    // setTimeout em vez de requestAnimationFrame: rAF fica suspenso em abas
    // em segundo plano/ocultas, o que travaria a transição desligada pra
    // sempre. Um timer curto ainda dá tempo do navegador pintar o "salto"
    // sem transição antes dela voltar a ligar.
    setTimeout(() => this.noTransition.set(false), 20);
  }

  private clearSnapTimer(): void {
    if (this.snapTimer) {
      clearTimeout(this.snapTimer);
      this.snapTimer = undefined;
    }
  }

  private startAutoplay(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.stopAutoplay();
    this.autoplayTimer = setInterval(() => this.moveTo(Math.min(this.trackIndex() + 1, this.cloneIndex)), AUTOPLAY_MS);
  }

  private stopAutoplay(): void {
    if (this.autoplayTimer) {
      clearInterval(this.autoplayTimer);
      this.autoplayTimer = undefined;
    }
  }

  private restartAutoplay(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.startAutoplay();
    }
  }
}
