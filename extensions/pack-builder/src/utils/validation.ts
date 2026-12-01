// ---------------------------------------------------------------------------
// Validación del borrador del pack antes de crearlo.
// Los límites reflejan las reglas nativas de bundles de Shopify.
// ---------------------------------------------------------------------------
import type { PackDraft } from '../types';
import { parseMoney } from './money';

export const MIN_COMPONENTS = 2; // un "pack" son 2+ productos
export const MAX_COMPONENTS = 30; // límite nativo de bundles
export const MAX_QTY_PER_COMPONENT = 2000; // límite de la API (quantity ≤ 2000)
export const MAX_TITLE_LENGTH = 255;

export interface ValidationResult {
  ok: boolean;
  errors: string[];
}

export function validatePack(draft: PackDraft): ValidationResult {
  const errors: string[] = [];

  if (!draft.title.trim()) {
    errors.push('El pack necesita un nombre.');
  } else if (draft.title.length > MAX_TITLE_LENGTH) {
    errors.push(`El nombre es demasiado largo (máx. ${MAX_TITLE_LENGTH}).`);
  }

  if (draft.components.length < MIN_COMPONENTS) {
    errors.push(`Añade al menos ${MIN_COMPONENTS} componentes.`);
  }
  if (draft.components.length > MAX_COMPONENTS) {
    errors.push(`Un bundle admite como máximo ${MAX_COMPONENTS} componentes.`);
  }

  for (const c of draft.components) {
    if (!Number.isInteger(c.quantity) || c.quantity < 1) {
      errors.push(`La cantidad de "${c.productTitle}" debe ser un entero ≥ 1.`);
    } else if (c.quantity > MAX_QTY_PER_COMPONENT) {
      errors.push(
        `La cantidad de "${c.productTitle}" supera el máximo (${MAX_QTY_PER_COMPONENT}).`,
      );
    }
  }

  const price = parseMoney(draft.price);
  if (!(price > 0)) {
    errors.push('Indica un precio de venta del pack mayor que 0.');
  }

  const compareAt = parseMoney(draft.compareAtPrice);
  if (draft.compareAtPrice.trim() && compareAt <= price) {
    errors.push('El precio de referencia debe ser mayor que el precio de venta.');
  }

  // Evita el mismo variante repetido como dos componentes.
  const variantIds = draft.components.map((c) => c.variantId);
  if (new Set(variantIds).size !== variantIds.length) {
    errors.push('Hay componentes repetidos; une sus cantidades en una sola línea.');
  }

  return { ok: errors.length === 0, errors };
}
