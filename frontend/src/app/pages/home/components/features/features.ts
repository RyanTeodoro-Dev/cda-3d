import { Component } from '@angular/core';
import { RevealOnScrollDirective } from '../../../../shared/reveal-on-scroll.directive';

interface Feature {
  icon: string;
  title: string;
  desc: string;
}

@Component({
  selector: 'app-features',
  standalone: true,
  imports: [RevealOnScrollDirective],
  templateUrl: './features.html',
  styleUrl: './features.scss'
})
export class Features {
  readonly items: Feature[] = [
    { icon: 'ri-shapes-line', title: 'Impressão de precisão', desc: 'Acabamento cuidadoso em cada camada, com materiais de qualidade.' },
    { icon: 'ri-truck-line', title: 'Envio rápido', desc: 'Produção sob encomenda com prazos combinados no pedido.' },
    { icon: 'ri-refresh-line', title: 'Trocas facilitadas', desc: 'Algum problema com a peça? A gente resolve com você.' },
    { icon: 'ri-whatsapp-line', title: 'Pedido seguro pelo WhatsApp', desc: 'Combine detalhes, pagamento e entrega direto com a gente.' }
  ];
}
