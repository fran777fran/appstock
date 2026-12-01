// ---------------------------------------------------------------------------
// Utilidades de importes.
// ---------------------------------------------------------------------------

/** Convierte un string de precio ("19,90" o "19.90") a número. */
export function parseMoney(value: string): number {
  const n = Number(String(value).replace(',', '.').trim());
  return Number.isFinite(n) ? n : 0;
}

/** Formatea un importe en la moneda de la tienda. */
export function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

/** Suma el precio de los componentes (precio unitario × cantidad). */
export function sumComponents(
  components: Array<{ unitPrice: string; quantity: number }>,
): number {
  return components.reduce((acc, c) => acc + parseMoney(c.unitPrice) * c.quantity, 0);
}

/** Porcentaje de descuento del pack respecto a la suma de componentes. */
export function discountPercent(packPrice: number, componentsTotal: number): number {
  if (componentsTotal <= 0) return 0;
  const pct = (1 - packPrice / componentsTotal) * 100;
  return Math.round(pct);
}
