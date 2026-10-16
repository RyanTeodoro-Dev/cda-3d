import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { API_URL } from '../../core/api-url';
import { CartService } from '../../core/services/cart.service';
import { WhatsappOrderService, OrderAddress } from '../../core/services/whatsapp-order.service';

interface ViaCepResponse {
  logradouro?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
  erro?: boolean;
}

interface FreteOpcao {
  servico: string;
  preco: number;
  prazoDias: number | null;
}

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.scss'
})
export class Checkout {
  readonly cart = inject(CartService);
  private readonly whatsappOrder = inject(WhatsappOrderService);
  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);

  readonly cepLoading = signal(false);
  readonly cepError = signal('');
  readonly cepFound = signal(false);

  readonly freteLoading = signal(false);
  readonly freteError = signal('');
  readonly freteOpcoes = signal<FreteOpcao[]>([]);
  readonly freteServicoSelecionado = signal<string | null>(null);

  readonly frete = computed<FreteOpcao | null>(() => {
    const opcoes = this.freteOpcoes();
    if (opcoes.length === 0) return null;
    const selecionado = opcoes.find(o => o.servico === this.freteServicoSelecionado());
    return selecionado ?? opcoes[0];
  });

  readonly total = computed(() => this.cart.subtotal() + (this.frete()?.preco ?? 0));

  readonly form = new FormGroup({
    zip: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.pattern(/^\d{5}-?\d{3}$/)] }),
    street: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    number: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    complement: new FormControl('', { nonNullable: true }),
    district: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    city: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    state: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    note: new FormControl('', { nonNullable: true })
  });

  formatPrice(value: number): string {
    return `R$ ${value.toFixed(2).replace('.', ',')}`;
  }

  /** Máscara simples "00000-000" enquanto a pessoa digita o CEP. */
  onCepInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 8);
    const masked = digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
    this.form.controls.zip.setValue(masked, { emitEvent: false });

    if (digits.length === 8) {
      this.lookupCep();
    } else {
      this.cepFound.set(false);
    }
  }

  async lookupCep(): Promise<void> {
    const digits = this.form.controls.zip.value.replace(/\D/g, '');
    if (digits.length !== 8) {
      this.cepError.set('CEP inválido — digite os 8 números.');
      return;
    }

    this.cepLoading.set(true);
    this.cepError.set('');
    this.cepFound.set(false);

    try {
      const data = await firstValueFrom(this.http.get<ViaCepResponse>(`https://viacep.com.br/ws/${digits}/json/`));

      if (data.erro) {
        this.cepError.set('CEP não encontrado — confira o número ou preencha o endereço manualmente.');
        return;
      }

      this.form.patchValue({
        street: data.logradouro || this.form.controls.street.value,
        district: data.bairro || this.form.controls.district.value,
        city: data.localidade || this.form.controls.city.value,
        state: data.uf || this.form.controls.state.value
      });
      this.cepFound.set(true);
      this.calcularFrete(digits);
    } catch {
      this.cepError.set('Não deu pra buscar o CEP agora — pode preencher o endereço manualmente.');
    } finally {
      this.cepLoading.set(false);
    }
  }

  async calcularFrete(cepDestino: string): Promise<void> {
    this.freteLoading.set(true);
    this.freteError.set('');
    this.freteOpcoes.set([]);

    try {
      const opcoes = await firstValueFrom(
        this.http.post<FreteOpcao[]>(`${API_URL}/frete/calcular`, {
          cep: cepDestino,
          quantidade: this.cart.totalQty(),
          valorDeclarado: this.cart.subtotal()
        })
      );
      this.freteOpcoes.set(opcoes ?? []);
      this.freteServicoSelecionado.set(opcoes?.[0]?.servico ?? null);
      if (!opcoes || opcoes.length === 0) {
        this.freteError.set('Não conseguimos calcular o frete pra esse CEP agora — combinamos direto no WhatsApp.');
      }
    } catch {
      this.freteError.set('Não conseguimos calcular o frete agora — combinamos direto no WhatsApp.');
    } finally {
      this.freteLoading.set(false);
    }
  }

  selecionarFrete(servico: string): void {
    this.freteServicoSelecionado.set(servico);
  }

  confirmOrder(): void {
    if (this.cart.lines().length === 0) return;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const address: OrderAddress = {
      street: value.street,
      number: value.number,
      complement: value.complement || undefined,
      district: value.district,
      city: value.city,
      state: value.state,
      zip: value.zip
    };

    const message = this.whatsappOrder.buildOrderMessage(
      this.cart.lines(),
      this.cart.subtotal(),
      address,
      value.note,
      this.frete()
    );
    const link = this.whatsappOrder.buildOrderLink(message);

    window.open(link, '_blank');
    this.cart.clear();
    this.router.navigate(['/']);
  }
}
