// ---------------------------------------------------------------------------
// Lectura de los PACKS ya creados (bundles) con sus componentes reales.
//
// Clave: Shopify solo deja que la app que creó el bundle gestione/vea sus
// componentes. Por eso el panel estándar del producto NO los lista, pero
// NUESTRA app sí puede leerlos vía `product.bundleComponents`.
// ---------------------------------------------------------------------------
import { adminGraphQL } from './graphql';

/** Un componente de un pack ya creado (producto + cantidad por pack). */
export interface PackComponentSummary {
  productId: string;
  productTitle: string;
  /** Unidades por pack. `null` solo si el bundle usa quantityOption. */
  quantity: number | null;
}

/** Resumen de un pack (bundle) existente en la tienda. */
export interface PackSummary {
  id: string;
  title: string;
  /** ACTIVE | DRAFT | ARCHIVED */
  status: string;
  /** Precio del pack (string de Shopify) o `null`. */
  price: string | null;
  compareAtPrice: string | null;
  /** Packs disponibles (inventario del bundle, calculado por Shopify). */
  inventoryQuantity: number | null;
  components: PackComponentSummary[];
}

interface MyPacksResult {
  products: {
    nodes: Array<{
      id: string;
      title: string;
      status: string;
      variants: {
        nodes: Array<{
          price: string;
          compareAtPrice: string | null;
          inventoryQuantity: number | null;
        }>;
      };
      bundleComponents: {
        nodes: Array<{
          quantity: number | null;
          componentProduct: { id: string; title: string };
        }>;
      };
    }>;
  };
}

// Traemos los productos más recientes con sus componentes de bundle.
// Coste de query acotado (20 × 30) para no superar el límite de la Admin API.
const MY_PACKS_QUERY = `
  query MyPacks {
    products(first: 20, sortKey: CREATED_AT, reverse: true) {
      nodes {
        id
        title
        status
        variants(first: 1) {
          nodes { price compareAtPrice inventoryQuantity }
        }
        bundleComponents(first: 30) {
          nodes {
            quantity
            componentProduct { id title }
          }
        }
      }
    }
  }
`;

/**
 * Devuelve los packs (bundles) de la tienda creados por esta app.
 * Un producto es "pack" si tiene al menos un `bundleComponent`.
 */
export async function fetchPacks(): Promise<PackSummary[]> {
  const data = await adminGraphQL<MyPacksResult>(MY_PACKS_QUERY);

  return data.products.nodes
    .map((n) => {
      const variant = n.variants.nodes[0];
      return {
        id: n.id,
        title: n.title,
        status: n.status,
        price: variant?.price ?? null,
        compareAtPrice: variant?.compareAtPrice ?? null,
        inventoryQuantity: variant?.inventoryQuantity ?? null,
        components: n.bundleComponents.nodes.map((c) => ({
          productId: c.componentProduct.id,
          productTitle: c.componentProduct.title,
          quantity: c.quantity,
        })),
      };
    })
    .filter((p) => p.components.length > 0);
}
