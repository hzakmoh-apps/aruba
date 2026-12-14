export type Gender = 'men' | 'women' | 'unisex';
export type ProductType = 'sneakers' | 'casual' | 'formal' | 'boots' | 'sandals';

export interface ProductColor {
  /** Short code used inside variant SKUs, e.g. BRN. */
  code: string;
  name: string;
  hex: string;
}

/** One sellable unit: a colour × size of a product, with its own SKU and stock. */
export interface ProductVariant {
  sku: string;
  color: string;
  size: number;
  stock: number;
}

export interface Product {
  id: string;
  /** Base (style) SKU, e.g. ARB-FRM-003. Variant SKUs extend it. */
  sku: string;
  slug: string;
  name: string;
  type: ProductType;
  gender: Gender;
  price: number;
  oldPrice?: number;
  description: string;
  images: string[];
  colors: ProductColor[];
  sizes: number[];
  variants: ProductVariant[];
  material: string;
  sole: string;
  origin: string;
  isNew: boolean;
  soldCount: number;
  createdAt: string;
}

/** A browsable collection: either a gender (رجالي) or a product type (بوت). */
export interface Category {
  slug: string;
  title: string;
  kind: 'gender' | 'type';
  value: Gender | ProductType;
  intro: string;
  image: string;
}

export interface CartItem {
  /** Variant SKU; unique per cart line. */
  sku: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  price: number;
  size: number;
  color: ProductColor;
  qty: number;
  /** Stock when added; the server must re-check at checkout. */
  stock: number;
}
