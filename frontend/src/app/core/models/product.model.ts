export interface ProductDetail {
  label: string;
  value: string;
}

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  badge?: 'Novo' | 'Mais vendido' | 'Oferta';
  /** Marca o produto para aparecer na vitrine "Produtos em destaque" da home. */
  featured?: boolean;
  /** Cor de fundo do placeholder visual, usada quando o produto não tem `images`. */
  tint: string;
  /** Classe do ícone (Remix Icon) usada como placeholder quando o produto não tem `images`. */
  icon: string;
  /** Fotos reais do produto (public/img/produtos/), em ordem de exibição. */
  images?: string[];
  /** Opções de cor de impressão. Se ausente/vazio, o produto só sai numa cor (mostra "Cor: Única"). */
  colors?: ProductColor[];
  description: string;
  details: ProductDetail[];
}

export interface ProductCategory {
  id: string;
  name: string;
  icon: string;
  /** Foto redonda da categoria (public/img/produtos/), estilo vitrine da Gocase. */
  photo: string;
}
