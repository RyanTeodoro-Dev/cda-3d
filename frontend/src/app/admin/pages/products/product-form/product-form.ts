import { HttpClient } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  AbstractControl,
  FormArray,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { API_URL } from '../../../../core/api-url';
import { AdminProductService } from '../../../core/services/admin-product.service';
import { ProductService } from '../../../../core/services/product.service';
import { Product, ProductColor } from '../../../../core/models/product.model';

type ColorGroup = FormGroup<{ name: FormControl<string>; hex: FormControl<string> }>;
type DetailGroup = FormGroup<{ label: FormControl<string>; value: FormControl<string> }>;
type BadgeOption = '' | 'Novo' | 'Mais vendido' | 'Oferta';

const DEFAULT_ICON = 'ri-box-3-line';
const DEFAULT_TINT = '#f5f6fb';
const FEATURED_LIMIT = 5;

/* Formatos e tamanho que a API aceita em /admin/upload (ver admin_upload.php).
   Conferidos aqui também pra avisar na hora, em vez de só falhar no envio. */
const PHOTO_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
const PHOTO_MAX_MB = 10;
const PHOTO_MAX_BYTES = PHOTO_MAX_MB * 1024 * 1024;

/** O preço "de" (opcional) só é válido se for MAIOR que o preço de venda — senão não é desconto. */
function compareAtPriceValidator(control: AbstractControl): ValidationErrors | null {
  const compareAt = control.value;
  if (compareAt === null || compareAt === undefined || compareAt === '') return null;

  const price = Number(control.parent?.get('price')?.value ?? 0);
  return Number(compareAt) > price ? null : { compareAtNotGreater: true };
}

/** Paleta de cores comuns pra escolher com 1 clique; "personalizada" cobre o resto via input RGB/hex. */
export const COLOR_PALETTE: ProductColor[] = [
  { name: 'Branco', hex: '#ffffff' },
  { name: 'Preto', hex: '#111111' },
  { name: 'Vermelho', hex: '#e63946' },
  { name: 'Azul', hex: '#1d4ed8' },
  { name: 'Azul claro', hex: '#60a5fa' },
  { name: 'Verde', hex: '#22c55e' },
  { name: 'Amarelo', hex: '#facc15' },
  { name: 'Laranja', hex: '#f97316' },
  { name: 'Rosa', hex: '#f472b6' },
  { name: 'Roxo', hex: '#8b5cf6' },
  { name: 'Marrom', hex: '#8b5e3c' },
  { name: 'Dourado', hex: '#c0a03a' },
  { name: 'Prata', hex: '#c0c0c0' },
  { name: 'Cinza', hex: '#9ca3af' }
];

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-+|-+$)/g, '');
}

@Component({
  selector: 'app-admin-product-form',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule],
  templateUrl: './product-form.html'
})
export class ProductForm implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly http = inject(HttpClient);
  private readonly adminProducts = inject(AdminProductService);
  private readonly catalog = inject(ProductService);

  readonly categories = this.catalog.getCategories();
  readonly colorPalette = COLOR_PALETTE;
  readonly isEditing = signal(false);
  readonly formSubmitted = signal(false);
  readonly uploading = signal(false);
  readonly saving = signal(false);
  readonly uploadErrors = signal<string[]>([]);

  /** Texto e atributo `accept` do campo de fotos, derivados da mesma lista pra nunca ficarem diferentes. */
  readonly photoFormatsText = PHOTO_EXTENSIONS.map(e => e.toUpperCase()).join(', ').replace(/, ([^,]+)$/, ' e $1');
  readonly photoMaxMb = PHOTO_MAX_MB;
  readonly photoAccept = PHOTO_EXTENSIONS.map(e => `.${e}`).join(',');

  private editingId = '';
  /* Slug e ícone/cor de fundo não são mais escolhidos pelo admin (não fazem
     diferença nenhuma pra quem usa a tela) — ficam só guardados aqui pra
     não perder o valor original ao editar um produto existente. O slug
     continua sendo gerado sozinho a partir do nome. */
  private resolvedSlug = '';
  private slugPinned = false;
  private resolvedIcon = DEFAULT_ICON;
  private resolvedTint = DEFAULT_TINT;

  readonly form = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    category: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    price: new FormControl<number>(0, { nonNullable: true, validators: [Validators.required, Validators.min(0.01)] }),
    compareAtPrice: new FormControl<number | null>(null, { validators: [compareAtPriceValidator] }),
    badge: new FormControl<BadgeOption>('', { nonNullable: true }),
    featured: new FormControl(false, { nonNullable: true }),
    description: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    images: new FormArray<FormControl<string>>([]),
    colors: new FormArray<ColorGroup>([]),
    details: new FormArray<DetailGroup>([])
  });

  get images(): FormArray<FormControl<string>> {
    return this.form.controls.images;
  }

  get colors(): FormArray<ColorGroup> {
    return this.form.controls.colors;
  }

  get details(): FormArray<DetailGroup> {
    return this.form.controls.details;
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      const product = this.adminProducts.getById(id);
      if (product) {
        this.isEditing.set(true);
        this.editingId = product.id;
        this.slugPinned = true;
        this.resolvedSlug = product.slug;
        this.resolvedIcon = product.icon || DEFAULT_ICON;
        this.resolvedTint = product.tint || DEFAULT_TINT;
        this.form.patchValue({
          name: product.name,
          category: product.category,
          price: product.price,
          compareAtPrice: product.compareAtPrice ?? null,
          badge: (product.badge ?? '') as BadgeOption,
          featured: !!product.featured,
          description: product.description
        });
        (product.images ?? []).forEach(img => this.pushImage(img));
        (product.colors ?? []).forEach(c => this.addColor(c.name, c.hex));
        (product.details ?? []).forEach(d => this.addDetail(d.label, d.value));
      }
    }

    if (this.details.length === 0) this.addDetail();

    /* O preço "de" depende do preço de venda: se o preço mudar depois, a
       validação do "de" precisa rodar de novo. */
    this.form.controls.price.valueChanges.subscribe(() => {
      this.form.controls.compareAtPrice.updateValueAndValidity();
    });

    this.form.controls.name.valueChanges.subscribe(name => {
      if (!this.slugPinned) {
        this.resolvedSlug = slugify(name);
      }
    });

    /* [attr.disabled] no template não é suficiente aqui: como o input já
       tem formControlName, o Angular re-sincroniza o estado disabled a
       partir do FormControl (setDisabledState) e sobrescreve o binding do
       HTML de volta pra "habilitado". Por isso desabilita o controle em si. */
    if (this.isFeaturedLimitReached()) {
      this.form.controls.featured.disable();
    }
  }

  async onFilesSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const files = input.files;
    if (!files || !files.length) return;

    this.uploading.set(true);
    this.uploadErrors.set([]);
    const errors: string[] = [];

    try {
      for (const file of Array.from(files)) {
        const extension = file.name.split('.').pop()?.toLowerCase() ?? '';

        if (!PHOTO_EXTENSIONS.includes(extension)) {
          errors.push(`"${file.name}" não foi enviada: formato não aceito. Use ${this.photoFormatsText}.`);
          continue;
        }
        if (file.size > PHOTO_MAX_BYTES) {
          errors.push(`"${file.name}" não foi enviada: passa de ${PHOTO_MAX_MB} MB.`);
          continue;
        }

        try {
          const formData = new FormData();
          formData.append('file', file);
          const { url } = await firstValueFrom(
            this.http.post<{ url: string }>(`${API_URL}/admin/upload`, formData)
          );
          this.pushImage(url);
        } catch {
          errors.push(`"${file.name}" não foi enviada: falha na conexão ou no servidor. Tente de novo.`);
        }
      }
    } finally {
      this.uploadErrors.set(errors);
      this.uploading.set(false);
      input.value = '';
    }
  }

  private pushImage(value: string): void {
    this.images.push(new FormControl(value, { nonNullable: true }));
  }

  removeImage(index: number): void {
    this.images.removeAt(index);
  }

  /** Quantos OUTROS produtos (fora este, se estiver editando) já estão marcados como destaque. */
  otherFeaturedCount(): number {
    return this.catalog.getAll().filter(p => p.featured && p.id !== this.editingId).length;
  }

  /* Só a home mostra os 5 primeiros produtos em destaque (ver
     trending-products.ts) — sem esse limite aqui, o admin marca um 6º e
     ele nunca aparece, sem entender por quê. */
  isFeaturedLimitReached(): boolean {
    return !this.form.controls.featured.value && this.otherFeaturedCount() >= FEATURED_LIMIT;
  }

  /** Mostra o erro do preço "de" depois de tocar no campo ou de tentar salvar. */
  compareAtInvalid(): boolean {
    const control = this.form.controls.compareAtPrice;
    return control.hasError('compareAtNotGreater') && (control.touched || this.formSubmitted());
  }

  isColorSelected(name: string): boolean {
    return this.colors.controls.some(c => c.controls.name.value === name);
  }

  togglePaletteColor(swatch: ProductColor): void {
    const index = this.colors.controls.findIndex(c => c.controls.name.value === swatch.name);
    if (index >= 0) {
      this.colors.removeAt(index);
    } else {
      this.addColor(swatch.name, swatch.hex);
    }
  }

  addCustomColor(): void {
    this.addColor('', '#273871');
  }

  addColor(name = '', hex = '#273871'): void {
    this.colors.push(
      new FormGroup({
        name: new FormControl(name, { nonNullable: true, validators: [Validators.required] }),
        hex: new FormControl(hex, { nonNullable: true })
      })
    );
  }

  removeColor(index: number): void {
    this.colors.removeAt(index);
  }

  addDetail(label = '', value = ''): void {
    this.details.push(
      new FormGroup({
        label: new FormControl(label, { nonNullable: true }),
        value: new FormControl(value, { nonNullable: true })
      })
    );
  }

  removeDetail(index: number): void {
    this.details.removeAt(index);
  }

  async save(): Promise<void> {
    this.formSubmitted.set(true);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const images = v.images.map(i => i.trim()).filter(Boolean);
    const colors = v.colors.filter(c => c.name.trim());
    const details = v.details.filter(d => d.label.trim() && d.value.trim());

    const product: Product = {
      id: this.isEditing() ? this.editingId : '',
      slug: this.resolvedSlug || slugify(v.name),
      name: v.name,
      category: v.category,
      price: v.price,
      compareAtPrice: v.compareAtPrice ?? undefined,
      badge: (v.badge || undefined) as Product['badge'],
      featured: v.featured || undefined,
      tint: this.resolvedTint,
      icon: this.resolvedIcon,
      images: images.length ? images : undefined,
      colors: colors.length ? colors : undefined,
      description: v.description,
      details
    };

    this.saving.set(true);
    try {
      if (this.isEditing()) {
        await this.adminProducts.update(this.editingId, product);
      } else {
        await this.adminProducts.create(product);
      }
      this.router.navigate(['/adm-cda/produtos']);
    } finally {
      this.saving.set(false);
    }
  }

  cancel(): void {
    this.router.navigate(['/adm-cda/produtos']);
  }
}
