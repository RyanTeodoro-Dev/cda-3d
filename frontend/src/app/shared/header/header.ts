import { Component, HostListener, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../../core/services/cart.service';

/* Histerese: o header encolhe ao passar de SCROLLED_ON e só volta ao normal
   abaixo de SCROLLED_OFF. Com um limite único, cada mudança de tamanho
   empurrava a página e cruzava o limite de novo, deixando o header tremendo. */
const SCROLLED_ON = 120;
const SCROLLED_OFF = 40;

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.scss'
})
export class Header {
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  readonly cart = inject(CartService);

  readonly isMobileOpen = signal(false);
  readonly isScrolled = signal(false);

  /** Repetições do texto do topbar em loop — bastante pra preencher até telas bem largas. */
  readonly marqueeRepeat = Array.from({ length: 12 });

  toggleMobile(): void {
    if (!this.isMobileOpen()) {
      this.updatePanelOffset();
    }
    this.isMobileOpen.update(v => !v);
    this.syncBodyScroll();
  }

  closeMobile(): void {
    this.isMobileOpen.set(false);
    this.syncBodyScroll();
  }

  onSearchSubmit(event: Event, input: HTMLInputElement): void {
    event.preventDefault();
    const termo = input.value.trim();
    this.closeMobile();
    this.router.navigate(['/loja'], termo ? { queryParams: { busca: termo } } : {});
  }

  @HostListener('window:resize')
  onResize(): void {
    if (window.innerWidth > 900 && this.isMobileOpen()) {
      this.isMobileOpen.set(false);
      this.syncBodyScroll();
    }
  }

  @HostListener('window:scroll')
  onScroll(): void {
    const y = window.scrollY;
    if (this.isScrolled()) {
      if (y < SCROLLED_OFF) this.isScrolled.set(false);
    } else if (y > SCROLLED_ON) {
      this.isScrolled.set(true);
    }
  }

  /** Mede a altura real do header (varia com o topbar recolhido ou não ao
      rolar) e guarda numa CSS var, pro painel mobile encostar exatamente
      embaixo dela em vez de usar um valor fixo que às vezes deixava um
      vão grande, às vezes cobria o header. */
  private updatePanelOffset(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const header = document.querySelector('.site-header') as HTMLElement | null;
    if (header) {
      document.documentElement.style.setProperty('--mobile-panel-offset', `${header.offsetHeight}px`);
    }
  }

  private syncBodyScroll(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    /* Trava tanto o <html> quanto o <body>: só o body não é suficiente em
       todo navegador (o <html> ainda rola por baixo), o que fazia o header
       sticky "descolar" do topo enquanto o painel mobile em tela cheia
       estava aberto. */
    const overflow = this.isMobileOpen() ? 'hidden' : '';
    document.documentElement.style.overflow = overflow;
    document.body.style.overflow = overflow;
  }
}
