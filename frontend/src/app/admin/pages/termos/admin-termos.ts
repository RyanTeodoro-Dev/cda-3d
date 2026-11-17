import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WHATSAPP_NUMBER } from '../../../core/services/whatsapp-order.service';

/**
 * Termos de Uso do perfil "Administração" — o que quem entra no painel
 * /adm-cda pode e não pode fazer. Fica fora do shell do painel (e sem
 * guarda de login) de propósito: a tela de login também linka pra cá,
 * e o texto não tem nada sensível.
 */
@Component({
  selector: 'app-admin-termos',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './admin-termos.html'
})
export class AdminTermos {
  readonly whatsappNumber = WHATSAPP_NUMBER;
  readonly updatedAt = '5 de novembro de 2026';
}
