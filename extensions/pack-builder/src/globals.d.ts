// ---------------------------------------------------------------------------
// Tipos globales del runtime de la extensión.
// ---------------------------------------------------------------------------

// Permite usar los web components nativos de Shopify (`s-*`) dentro del JSX de
// Preact sin que TypeScript se queje: no exponen tipos de JSX propios.
// Restringimos el índice a `s-*` para conservar el tipado del resto.
import {} from 'preact';

declare module 'preact' {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      [tagName: `s-${string}`]: Record<string, unknown> & {
        children?: unknown;
      };
    }
  }
}

// Objeto global que Shopify inyecta en el runtime de la extensión.
// Lo tipamos de forma laxa: solo usamos `fetch('shopify:admin/...')`, pero
// dejamos accesibles helpers como `shopify.i18n` o `shopify.toast` por si se usan.
declare global {
  const shopify: {
    i18n?: {
      locale?: string;
      translate?: (key: string, opts?: Record<string, unknown>) => string;
    };
    toast?: { show: (message: string, opts?: Record<string, unknown>) => void };
    data?: unknown;
    query?: (q: string, opts?: { variables?: Record<string, unknown> }) => Promise<unknown>;
    [key: string]: unknown;
  };
}
