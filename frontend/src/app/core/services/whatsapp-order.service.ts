import { Injectable } from '@angular/core';
import { CartLine } from './cart.service';

export const WHATSAPP_NUMBER = '5511973547171';

export interface OrderAddress {
  street: string;
  number: string;
  complement?: string;
  district: string;
  city: string;
  state: string;
  zip: string;
}

export interface OrderFrete {
  servico: string;
  preco: number;
  prazoDias: number | null;
}

function formatBRL(value: number): string {
  return `R$ ${value.toFixed(2).replace('.', ',')}`;
}

/**
 * Monta a mensagem de pedido e o link wa.me, no mesmo mecanismo do
 * whatsapp-button.component.ts da CConect (wa.me/<numero>?text=<mensagem
 * codificada>), aqui com o conteúdo do carrinho, endereço e observação.
 */
@Injectable({ providedIn: 'root' })
export class WhatsappOrderService {
  buildOrderMessage(
    lines: CartLine[],
    subtotal: number,
    address: OrderAddress,
    note: string,
    frete?: OrderFrete | null
  ): string {
    const productLines = lines
      .map(
        line =>
          `• ${line.product.name} (x${line.item.qty}) — ${formatBRL(line.product.price)} un. — ${formatBRL(line.product.price * line.item.qty)}`
      )
      .join('\n');

    const addressLine = [
      `${address.street}, ${address.number}${address.complement ? ` — ${address.complement}` : ''}`,
      `${address.district}, ${address.city} - ${address.state}`,
      `CEP: ${address.zip}`
    ].join('\n');

    const parts = [
      'Olá! Gostaria de fazer o seguinte pedido na CDA 3D:',
      '',
      productLines,
      '',
      `Subtotal: ${formatBRL(subtotal)}`
    ];

    if (frete) {
      const prazo = frete.prazoDias ? ` (prazo de ${frete.prazoDias} dias úteis)` : '';
      const precoFrete = frete.preco === 0 ? 'Grátis' : formatBRL(frete.preco);
      parts.push(`Frete (${frete.servico})${prazo}: ${precoFrete}`);
      parts.push(`Total do pedido: ${formatBRL(subtotal + frete.preco)}`);
    } else {
      parts.push('Frete: a combinar');
      parts.push(`Total do pedido: ${formatBRL(subtotal)}`);
    }

    parts.push('', 'Endereço de entrega:', addressLine);

    if (note.trim()) {
      parts.push('', 'Observação:', note.trim());
    }

    return parts.join('\n');
  }

  buildOrderLink(message: string): string {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }
}
