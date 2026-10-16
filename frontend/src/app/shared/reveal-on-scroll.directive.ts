import { Directive, ElementRef, Inject, OnDestroy, PLATFORM_ID, AfterViewInit } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * Aplica um efeito de "scroll reveal": observa o próprio host via
 * IntersectionObserver e adiciona `.show` quando ele entra na viewport
 * (classes `.hidden`/`.show` definidas em styles.scss). Cada seção aplica
 * a diretiva em si mesma, evitando manipulação direta do `document` global
 * (o que quebraria a renderização no servidor).
 */
@Directive({
  selector: '[appRevealOnScroll]',
  standalone: true
})
export class RevealOnScrollDirective implements AfterViewInit, OnDestroy {
  private observer?: IntersectionObserver;

  constructor(
    private el: ElementRef<HTMLElement>,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngAfterViewInit(): void {
    const element = this.el.nativeElement;
    element.classList.add('hidden');

    if (!isPlatformBrowser(this.platformId) || typeof IntersectionObserver === 'undefined') {
      return;
    }

    this.observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('show');
          }
        });
      },
      { threshold: 0.1 }
    );

    this.observer.observe(element);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
