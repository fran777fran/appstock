// ---------------------------------------------------------------------------
// Creación del pack como BUNDLE NATIVO de Shopify.
//
// Flujo (todo por acceso directo a la Admin API, sin backend):
//   1) productBundleCreate  -> operación ASÍNCRONA (devuelve un job).
//   2) productOperation      -> polling hasta estado COMPLETE.
//   3) productVariantsBulkUpdate -> fija precio y precio de referencia.
//
// Al vender el pack, Shopify descuenta el stock de cada componente de forma
// nativa; esta app NO gestiona inventario.
// ---------------------------------------------------------------------------
import { adminGraphQL } from './graphql';
import type { PackComponent, GraphQLUserError } from '../types';

const CREATE_MUTATION = `
  mutation CreatePackBundle($input: ProductBundleCreateInput!) {
    productBundleCreate(input: $input) {
      productBundleOperation { id status }
      userErrors { field message }
    }
  }
`;

const POLL_QUERY = `
  query PackBundleOperation($id: ID!) {
    productOperation(id: $id) {
      ... on ProductBundleOperation {
        id
        status
        product { id title }
        userErrors { field message }
      }
    }
  }
`;

const DEFAULT_VARIANT_QUERY = `
  query PackDefaultVariant($id: ID!) {
    product(id: $id) {
      variants(first: 1) { nodes { id } }
    }
  }
`;

const PRICE_MUTATION = `
  mutation SetPackPrice($productId: ID!, $variants: [ProductVariantsBulkInput!]!) {
    productVariantsBulkUpdate(productId: $productId, variants: $variants) {
      productVariants { id price compareAtPrice }
      userErrors { field message }
    }
  }
`;

export interface CreatePackInput {
  title: string;
  price: string;
  compareAtPrice: string;
  components: PackComponent[];
  /** Callback opcional para reflejar el estado del polling en la UI. */
  onStatus?: (status: string) => void;
}

export interface CreatedPack {
  productId: string;
  productTitle: string;
  priceSet: boolean;
  /** Aviso si el bundle se creó pero no se pudo fijar el precio. */
  priceWarning?: string;
}

interface CreateResult {
  productBundleCreate: {
    productBundleOperation: { id: string; status: string } | null;
    userErrors: GraphQLUserError[];
  };
}

interface PollResult {
  productOperation: {
    id: string;
    status: string;
    product: { id: string; title: string } | null;
    userErrors: GraphQLUserError[];
  } | null;
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Construye el array `components` del input de productBundleCreate.
 * Cada componente exige `optionSelections`: mapeamos los valores de opción del
 * variante elegido al id de la opción correspondiente del producto.
 */
function buildComponentsInput(components: PackComponent[]) {
  return components.map((c) => {
    const optionSelections = c.selectedOptions.map((sel) => {
      const option = c.options.find((o) => o.name === sel.name);
      if (!option) {
        throw new Error(
          `No se pudo resolver la opción "${sel.name}" de "${c.productTitle}".`,
        );
      }
      return {
        componentOptionId: option.id,
        name: option.name,
        values: [sel.value],
      };
    });

    return {
      productId: c.productId,
      quantity: c.quantity,
      optionSelections,
    };
  });
}

/** Crea el pack y devuelve el producto resultante (o lanza un Error legible). */
export async function createPack(input: CreatePackInput): Promise<CreatedPack> {
  // 1) Lanzar la creación (asíncrona).
  const created = await adminGraphQL<CreateResult>(CREATE_MUTATION, {
    input: {
      title: input.title,
      components: buildComponentsInput(input.components),
    },
  });

  const createErrors = created.productBundleCreate.userErrors;
  if (createErrors.length) {
    throw new Error(createErrors.map((e) => e.message).join(' · '));
  }
  const operation = created.productBundleCreate.productBundleOperation;
  if (!operation) {
    throw new Error('Shopify no devolvió la operación de creación del bundle.');
  }

  // 2) Polling hasta COMPLETE (máx. ~30 s).
  let productId: string | null = null;
  let productTitle = input.title;

  for (let attempt = 0; attempt < 30; attempt++) {
    const poll = await adminGraphQL<PollResult>(POLL_QUERY, { id: operation.id });
    const op = poll.productOperation;
    if (op) {
      input.onStatus?.(op.status);
      if (op.userErrors?.length) {
        throw new Error(op.userErrors.map((e) => e.message).join(' · '));
      }
      if (op.status === 'COMPLETE') {
        productId = op.product?.id ?? null;
        productTitle = op.product?.title ?? input.title;
        break;
      }
    }
    await sleep(1000);
  }

  if (!productId) {
    throw new Error(
      'El pack se está creando pero tardó más de lo esperado. Revísalo en Productos en unos segundos.',
    );
  }

  // 3) Fijar precio (y precio de referencia) en el variante del pack.
  let priceSet = false;
  let priceWarning: string | undefined;

  if (input.price && Number(input.price) > 0) {
    try {
      const variantData = await adminGraphQL<{
        product: { variants: { nodes: Array<{ id: string }> } };
      }>(DEFAULT_VARIANT_QUERY, { id: productId });

      const variantId = variantData.product.variants.nodes[0]?.id;
      if (!variantId) {
        throw new Error('No se encontró el variante del pack para fijar el precio.');
      }

      const variantInput: Record<string, string> = { id: variantId, price: input.price };
      if (input.compareAtPrice && Number(input.compareAtPrice) > 0) {
        variantInput.compareAtPrice = input.compareAtPrice;
      }

      const priceRes = await adminGraphQL<{
        productVariantsBulkUpdate: { userErrors: GraphQLUserError[] };
      }>(PRICE_MUTATION, { productId, variants: [variantInput] });

      const priceErrors = priceRes.productVariantsBulkUpdate.userErrors;
      if (priceErrors.length) {
        throw new Error(priceErrors.map((e) => e.message).join(' · '));
      }
      priceSet = true;
    } catch (e) {
      priceWarning =
        'El pack se creó, pero no se pudo fijar el precio automáticamente. Ajústalo en el producto. ' +
        (e instanceof Error ? `(${e.message})` : '');
    }
  }

  return { productId, productTitle, priceSet, priceWarning };
}
