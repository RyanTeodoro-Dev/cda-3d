import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WHATSAPP_NUMBER } from '../../core/services/whatsapp-order.service';

@Component({
  selector: 'app-politica-de-privacidade',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './politica-de-privacidade.html'
})
export class PoliticaDePrivacidade {
  readonly whatsappNumber = WHATSAPP_NUMBER;
  readonly updatedAt = '24 de setembro de 2026';
}
