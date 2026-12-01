// ---------------------------------------------------------------------------
// Lectura del catálogo: productos con sus variantes, stock y precio.
// ---------------------------------------------------------------------------
import { adminGraphQL } from './graphql';
import type { Product } from '../types';

interface ProductsQueryResult {
  products: {
    pageInfo: { hasNextPage: boolean; endCursor: string | null };
    nodes: Array<{
      id: string;
      title: string;
      status: string;
      featuredImage: { url: string } | null;
      options: Array<{ id: string; name: string }>;
      variants: {
        nodes: Array<{
          id: string;
          title: string;
          price: string;
          inventoryQuantity: number | null;
          image: { url: string } | null;
          selectedOptions: Array<{ name: string; value: string }>;
        }>;
      };
    }>;
  };
}

const PRODUCTS_QUERY = `
  query Products($query: String, $cursor: String) {
    products(first: 20, query: $query, after: $cursor, sortKey: TITLE) {
      pageInfo { hasNextPage endCursor }
      nodes {
        id
        title
        status
        featuredImage { url }
        options { id name }
        variants(first: 100) {
          nodes {
            id
            title
            price
            inventoryQuantity
            image { url }
            selectedOptions { name value }
          }
        }
      }
    }
  }
`;

export interface ProductPage {
  products: Product[];
  hasNextPage: boolean;
  endCursor: string | null;
}

/** Limpia el texto de búsqueda para no romper la sintaxis de queries de Shopify. */
function sanitizeSearch(input: string): string {
  return input.replace(/[:"\\()]/g, ' ').trim();
}

/**
 * Trae una página de productos activos, filtrando por texto de búsqueda.
 * Pasa `cursor = null` para la primera página.
 */
export async function fetchProducts(
  search: string,
  cursor: string | null,
): Promise<ProductPage> {
  const clean = sanitizeSearch(search);
  const query = [clean, 'status:active'].filter(Boolean).join(' ');

  const data = await adminGraphQL<ProductsQueryResult>(PRODUCTS_QUERY, {
    query,
    cursor,
  });

  const products: Product[] = data.products.nodes.map((n) => ({
    id: n.id,
    title: n.title,
    status: n.status,
    featuredImageUrl: n.featuredImage?.url ?? null,
    options: n.options.map((o) => ({ id: o.id, name: o.name })),
    variants: n.variants.nodes.map((v) => ({
      id: v.id,
      title: v.title,
      price: v.price,
      inventoryQuantity: v.inventoryQuantity,
      imageUrl: v.image?.url ?? null,
      selectedOptions: v.selectedOptions.map((s) => ({ name: s.name, value: s.value })),
    })),
  }));

  return {
    products,
    hasNextPage: data.products.pageInfo.hasNextPage,
    endCursor: data.products.pageInfo.endCursor,
  };
}

/** Moneda de la tienda (para formatear importes). */
export async function getShopCurrency(): Promise<string> {
  const data = await adminGraphQL<{ shop: { currencyCode: string } }>(
    `query { shop { currencyCode } }`,
  );
  return data.shop.currencyCode;
}
