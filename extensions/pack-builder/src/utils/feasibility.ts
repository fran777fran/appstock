// ---------------------------------------------------------------------------
// Cálculo de "packs factibles": cuántos packs se pueden montar según el
// componente más escaso. Es el valor diferencial: avisa ANTES de crear.
// ---------------------------------------------------------------------------
import type { PackComponent } from '../types';

export interface Feasibility {
  /** Máximo de packs montables. `null` = ilimitado (sin componentes con stock). */
  maxPacks: number | null;
  /** Componente que limita el total (el más escaso). */
  limiting: PackComponent | null;
  /** Hay algún componente sin seguimiento de stock (no limita). */
  hasUntracked: boolean;
}

export function computeFeasibility(components: PackComponent[]): Feasibility {
  if (components.length === 0) {
    return { maxPacks: 0, limiting: null, hasUntracked: false };
  }

  let maxPacks = Infinity;
  let limiting: PackComponent | null = null;
  let hasUntracked = false;

  for (const c of components) {
    if (c.inventoryQuantity == null) {
      hasUntracked = true; // sin seguimiento: no limita el total
      continue;
    }
    const possible = c.quantity > 0 ? Math.floor(c.inventoryQuantity / c.quantity) : 0;
    if (possible < maxPacks) {
      maxPacks = possible;
      limiting = c;
    }
  }

  if (maxPacks === Infinity) {
    // Todos los componentes son sin seguimiento.
    return { maxPacks: null, limiting: null, hasUntracked };
  }
  return { maxPacks, limiting, hasUntracked };
}
