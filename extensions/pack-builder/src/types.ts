// ---------------------------------------------------------------------------
// Modelo de dominio de la app.
// ---------------------------------------------------------------------------

/** Una opción seleccionada de un variante (p. ej. { name: "Talla", value: "M" }). */
export interface VariantOption {
  name: string;
  value: string;
}

/** Variante concreta de un producto (lo que realmente entra en el pack). */
export interface ProductVariant {
  id: string;
  title: string;
  /** Precio unitario como string (formato Shopify, p. ej. "19.90"). */
  price: string;
  /** Stock disponible (agregado entre ubicaciones). `null` = sin seguimiento. */
  inventoryQuantity: number | null;
  selectedOptions: VariantOption[];
  imageUrl?: string | null;
}

/** Opción de producto (necesaria para derivar las `optionSelections` del bundle). */
export interface ProductOption {
  id: string;
  name: string;
}

/** Producto del catálogo, con sus variantes. */
export interface Product {
  id: string;
  title: string;
  status: string;
  featuredImageUrl?: string | null;
  options: ProductOption[];
  variants: ProductVariant[];
}

/** Un componente ya elegido para el pack (variante + cantidad). */
export interface PackComponent {
  productId: string;
  productTitle: string;
  variantId: string;
  variantTitle: string;
  /** Precio unitario del componente. */
  unitPrice: string;
  /** Stock disponible del componente (agregado). `null` = sin seguimiento. */
  inventoryQuantity: number | null;
  /** Valores de opción del variante elegido (para construir el bundle). */
  selectedOptions: VariantOption[];
  /** Opciones del producto (id + nombre) para resolver `componentOptionId`. */
  options: ProductOption[];
  /** Unidades de este componente que lleva cada pack. */
  quantity: number;
}

/** Borrador del pack que el usuario está montando. */
export interface PackDraft {
  title: string;
  /** Precio de venta del pack (lo que paga el cliente). */
  price: string;
  /** Precio de referencia tachado (opcional). */
  compareAtPrice: string;
  components: PackComponent[];
}

/** Error devuelto por una mutación de la Admin API. */
export interface GraphQLUserError {
  field?: string[] | null;
  message: string;
}
