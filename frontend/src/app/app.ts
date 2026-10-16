import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Header } from './shared/header/header';
import { Footer } from './shared/footer/footer';
import { WhatsappFloatButton } from './shared/whatsapp-float-button/whatsapp-float-button';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer, WhatsappFloatButton],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  private readonly router = inject(Router);

  /* O painel /adm-cda tem layout e navegação próprios — não faz sentido
     mostrar o header, o footer nem o botão de WhatsApp da loja por cima. */
  readonly isAdminRoute = signal(this.router.url.startsWith('/adm-cda'));

  constructor() {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(event => this.isAdminRoute.set(event.urlAfterRedirects.startsWith('/adm-cda')));
  }
}
