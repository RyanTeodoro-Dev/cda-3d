import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WHATSAPP_NUMBER } from '../../core/services/whatsapp-order.service';

@Component({
  selector: 'app-termos-de-uso',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './termos-de-uso.html'
})
export class TermosDeUso {
  readonly whatsappNumber = WHATSAPP_NUMBER;
  readonly updatedAt = '24 de setembro de 2026';
}
