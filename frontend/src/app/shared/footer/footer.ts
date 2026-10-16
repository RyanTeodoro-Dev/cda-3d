import { Component, ElementRef, PLATFORM_ID, ViewChild, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';

/**
 * Rodapé com o efeito "hover-footer": um nome gigante embaixo que só revela
 * as cores dentro de um círculo que segue o mouse — o resto fica só com o
 * contorno. Adaptado do componente React (motion + SVG mask) pra Angular
 * puro: a posição do "farol" é um signal atualizado no mousemove, e o
 * traço que se desenha sozinho ao carregar é uma animação CSS comum
 * (mesma técnica já usada nos ícones da faixa de vantagens/perks).
 */
@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.scss'
})
export class Footer {
  private readonly platformId = inject(PLATFORM_ID);

  @ViewChild('wordmarkSvg') private svgRef?: ElementRef<SVGSVGElement>;

  readonly year = new Date().getFullYear();
  readonly hovered = signal(false);
  readonly maskCx = signal('50%');
  readonly maskCy = signal('50%');

  onWordmarkEnter(): void {
    this.hovered.set(true);
  }

  onWordmarkLeave(): void {
    this.hovered.set(false);
  }

  onWordmarkMove(event: MouseEvent): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const svg = this.svgRef?.nativeElement;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const cx = ((event.clientX - rect.left) / rect.width) * 100;
    const cy = ((event.clientY - rect.top) / rect.height) * 100;
    this.maskCx.set(`${cx}%`);
    this.maskCy.set(`${cy}%`);
  }
}
