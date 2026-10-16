import { Component, signal } from '@angular/core';
import { RevealOnScrollDirective } from '../../../../shared/reveal-on-scroll.directive';

interface FaqItem {
  question: string;
  answer: string;
  icon?: string;
  iconColor?: string;
  iconPosition?: 'left' | 'right';
  isWhatsapp?: boolean;
}

@Component({
  selector: 'app-faq',
  standalone: true,
  imports: [RevealOnScrollDirective],
  templateUrl: './faq.html',
  styleUrl: './faq.scss'
})
export class Faq {
  readonly items: FaqItem[] = [
    {
      question: 'Qual o prazo de produção e entrega?',
      answer: 'O prazo varia por produto (indicado na página de cada peça) — em geral de 1 a 4 dias úteis para produção, mais o prazo de entrega combinado no WhatsApp.',
      icon: 'ri-archive-2-fill',
      iconColor: '#F4A62A',
      iconPosition: 'right'
    },
    {
      question: 'Como funciona o pedido pelo WhatsApp?',
      answer: 'Você monta o carrinho no site, informa o endereço e uma observação (se precisar). Ao confirmar, uma mensagem com todos os detalhes do pedido é enviada para o nosso WhatsApp, onde combinamos pagamento e entrega.',
      isWhatsapp: true,
      iconColor: 'var(--cor-whatsapp)',
      iconPosition: 'left'
    },
    {
      question: 'Quais materiais vocês usam?',
      answer: 'Trabalhamos principalmente com PLA premium e PETG, escolhidos conforme o uso da peça (decorativa, uso diário ou externa).',
      icon: 'ri-heart-fill',
      iconColor: '#EF5DA8',
      iconPosition: 'left'
    },
    {
      question: 'Posso trocar ou devolver um produto?',
      answer: 'Sim. Qualquer problema com a peça recebida, é só chamar a gente pelo WhatsApp que resolvemos a troca.',
      icon: 'ri-refresh-line',
      iconColor: '#4CC9F0',
      iconPosition: 'right'
    },
    {
      question: 'Como funciona o pagamento?',
      answer: 'O pagamento é combinado diretamente pelo WhatsApp após a confirmação do pedido, com as formas disponíveis no momento.'
    }
  ];

  readonly openIndex = signal<number | null>(null);

  toggle(index: number): void {
    this.openIndex.set(this.openIndex() === index ? null : index);
  }
}
