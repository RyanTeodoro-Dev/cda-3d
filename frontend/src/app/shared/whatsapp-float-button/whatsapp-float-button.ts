import { Component } from '@angular/core';
import { WHATSAPP_NUMBER } from '../../core/services/whatsapp-order.service';

/**
 * Botão flutuante de WhatsApp fixo em todas as páginas (mesmo padrão do
 * whatsapp-button.component.ts da CConect) — fica no app root, então não
 * depende de rota.
 */
@Component({
  selector: 'app-whatsapp-float-button',
  standalone: true,
  templateUrl: './whatsapp-float-button.html',
  styleUrl: './whatsapp-float-button.scss'
})
export class WhatsappFloatButton {
  readonly whatsappNumber = WHATSAPP_NUMBER;
}
