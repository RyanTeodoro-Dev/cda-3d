import { Component } from '@angular/core';
import { RevealOnScrollDirective } from '../../../../shared/reveal-on-scroll.directive';

interface Testimonial {
  quote: string;
  name: string;
  rating: number;
  color: string;
}

/** Cores variadas pro ícone-avatar — troque por foto real do cliente quando tiver. */
const AVATAR_COLORS = ['#6C63FF', '#FF6B6B', '#2EC4B6', '#F4A62A', '#EF5DA8', '#4CC9F0', '#9D4EDD', '#06D6A0', '#F77F00'];

const RAW_TESTIMONIALS: Omit<Testimonial, 'color'>[] = [
  { quote: 'A miniatura ficou idêntica à referência que enviei. Acabamento impecável.', name: 'Marina Alves', rating: 5 },
  { quote: 'Combinei tudo pelo WhatsApp, foi super rápido e sem complicação.', name: 'Rafael Souza', rating: 5 },
  { quote: 'Peça personalizada de presente, todo mundo perguntou onde eu fiz.', name: 'Camila Rocha', rating: 5 },
  { quote: 'Entrega no prazo combinado e o organizador encaixou perfeito na minha mesa.', name: 'Bruno Lima', rating: 4.5 },
  { quote: 'Atendimento atencioso, me ajudaram a escolher o material certo.', name: 'Juliana Prado', rating: 5 },
  { quote: 'Já fiz três pedidos, sempre com a mesma qualidade.', name: 'Diego Martins', rating: 5 },
  { quote: 'Comprei de presente pro meu namorado e ele amou o detalhe personalizado.', name: 'Fernanda Costa', rating: 5 },
  { quote: 'O suporte pro meu controle ficou show, resolveu a bagunça da minha mesa.', name: 'Lucas Andrade', rating: 4.5 },
  { quote: 'As letrinhas com nossos nomes ficaram lindas, virou enfeite da sala.', name: 'Patrícia Nunes', rating: 5 }
];

@Component({
  selector: 'app-testimonials',
  standalone: true,
  imports: [RevealOnScrollDirective],
  templateUrl: './testimonials.html',
  styleUrl: './testimonials.scss'
})
export class Testimonials {
  private readonly items: Testimonial[] = RAW_TESTIMONIALS.map((t, i) => ({
    ...t,
    color: AVATAR_COLORS[i % AVATAR_COLORS.length]
  }));

  // Duplicada (2x) pra rolagem vertical infinita sem costura: ao mover a
  // trilha por -50%, ela volta exatamente pro topo do segundo conjunto,
  // idêntico ao primeiro — o "salto" fica invisível.
  readonly firstColumn = this.loop(this.items.slice(0, 3));
  readonly secondColumn = this.loop(this.items.slice(3, 6));
  readonly thirdColumn = this.loop(this.items.slice(6, 9));

  readonly stars = [0, 1, 2, 3, 4];

  private loop(list: Testimonial[]): Testimonial[] {
    return [...list, ...list];
  }

  starState(rating: number, index: number): 'full' | 'half' | 'empty' {
    const diff = rating - index;
    if (diff >= 0.75) return 'full';
    if (diff >= 0.25) return 'half';
    return 'empty';
  }

  starIcon(state: 'full' | 'half' | 'empty'): string {
    if (state === 'full') return 'ri-star-fill';
    if (state === 'half') return 'ri-star-half-fill';
    return 'ri-star-line';
  }
}
