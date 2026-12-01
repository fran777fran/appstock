# Recorrido del código — Creador de Packs

> **Documentación para el desarrollador.** Esta guía explica cómo está organizado el código, archivo por archivo.
>
> **No forma parte de la app.** Es un `.md` dentro de `docs/`, **fuera** de `extensions/pack-builder/src/`, así que **no se empaqueta ni se despliega**: esbuild solo bundlea el `.tsx` de entrada (`AppHome.tsx`) y lo que este importa, y el Markdown nunca se importa. Puedes editarlo o borrarlo sin tocar la app.
>
> _Última actualización: 2026-12-01._

---

## 1. Mapa mental

La app son ~18 archivos de código en **3 capas**:

- 🔌 **Cómo habla con Shopify** (`src/lib/`) — pedir productos, crear el bundle, leer packs.
- 🧠 **La lógica** (`src/utils/`, `src/types.ts`) — factibilidad, validación, dinero, tipos.
- 🖼️ **La interfaz** (`src/pages/`, `src/components/`, `src/i18n/`) — lo que el usuario ve y toca.

Más dos archivos de **configuración** (`shopify.app.toml`, `extensions/pack-builder/shopify.extension.toml`).

---

## 2. Flujo de crear un pack

El mejor hilo para entender el código es seguir **qué pasa al crear un pack**. Cada paso vive en un archivo concreto:

```mermaid
flowchart TD
    A["1 · Buscar productos<br/>ProductPicker.tsx → products.ts"] --> B["2 · Elegir + factibilidad<br/>PackCart.tsx → feasibility.ts"]
    B --> C["3 · Nombre y precio<br/>PackDetails.tsx"]
    C --> D["4 · Validar<br/>validation.ts"]
    D --> E["5 · Crear el bundle (escribe en Shopify)<br/>bundles.ts"]
```

En texto plano, por si tu visor no pinta el diagrama:

1. **Buscar productos** → `ProductPicker.tsx` (usa `products.ts`).
2. **Elegir variante + factibilidad** → `PackCart.tsx` (usa `feasibility.ts`).
3. **Nombre y precio** → `PackDetails.tsx`.
4. **Validar** → `validation.ts`.
5. **Crear el bundle** (único paso que **escribe** en Shopify) → `bundles.ts`.

---

## 3. Archivos por capa

### 🔌 Cómo habla con Shopify — `src/lib/`

| Archivo | Qué hace |
|---|---|
| `graphql.ts` | La "centralita": `adminGraphQL()` manda cualquier consulta/mutación a la Admin API por *direct API access* (`shopify:admin/api/graphql.json`) y gestiona errores. **Todo pasa por aquí.** |
| `products.ts` | Lee el catálogo (productos, variantes, stock, precio) con búsqueda y paginación. Consulta: `PRODUCTS_QUERY`. |
| `bundles.ts` | **El corazón**: crea el bundle (`productBundleCreate`), espera a que termine (*polling*) y le pone precio. Ver §4. |
| `packs.ts` | Lee los componentes de los packs ya creados (`product.bundleComponents`) → pestaña "Mis packs". |

### 🧠 La lógica — `src/utils/` y `src/types.ts`

| Archivo | Qué hace |
|---|---|
| `types.ts` | El "diccionario" de tipos (Producto, Variante, Componente, Pack). No ejecuta nada; solo da nombres. |
| `feasibility.ts` | **Packs factibles** = el componente más escaso: `min(⌊stock ÷ cantidad⌋)`. `null` = sin límite (componentes sin seguimiento de stock). |
| `validation.ts` | Reglas antes de crear: mín. 2 / máx. 30 componentes, cantidad 1–2000, precio > 0, precio de referencia > precio, sin variantes repetidas. |
| `money.ts` | Formatea importes (`Intl.NumberFormat`) y calcula el **% de descuento**. |

### 🖼️ La interfaz — `src/pages/`, `src/components/`, `src/i18n/`

| Archivo | Qué hace |
|---|---|
| `AppHome.tsx` | Puerta de entrada: arranca Preact y alterna entre "Crear pack" y "Mis packs". |
| `pages/PackBuilderPage.tsx` | Asistente de 3 pasos; orquesta los componentes de abajo. |
| `pages/MyPacksPage.tsx` | Pestaña "Mis packs": lista bundles y sus componentes reales. |
| `components/ProductPicker.tsx` | Buscador (con *debounce* de 300 ms) + elegir variante + añadir. |
| `components/PackCart.tsx` | Componentes elegidos, cantidades y aviso de factibilidad. |
| `components/PackDetails.tsx` | Nombre, precio, precio de referencia y descuento. |
| `components/ReviewAndCreate.tsx` | Revisión final + botón crear + estado del proceso + resultado. |
| `i18n/index.ts` | Todos los textos es/en en un solo sitio (`t('clave')`). |

### ⚙️ Configuración

| Archivo | Qué hace |
|---|---|
| `shopify.app.toml` | Permisos (`access_scopes`) y *direct API access*. |
| `extensions/pack-builder/shopify.extension.toml` | Declara la extensión como página de admin (`target admin.app.home.render`, API `2026-10`). |
| `src/globals.d.ts` | Tipos para que TypeScript acepte los web components `s-*` y el objeto global `shopify`. |

---

## 4. El corazón: `bundles.ts`

`createPack()` hace **3 cosas en orden** (todo por *direct API access*, sin backend):

1. **`productBundleCreate`** — pide crear el bundle. Es **asíncrono**: Shopify devuelve un `productBundleOperation` (un "trabajo en marcha"), aún no el producto.
2. **Polling de `productOperation`** — pregunta cada ~1 s hasta que el estado es `COMPLETE`; entonces obtiene el producto creado (máx. ~30 intentos).
3. **`productVariantsBulkUpdate`** — fija el precio y el precio de referencia en el variante del pack.

La función `buildComponentsInput()` es la clave del enlazado: **traduce** cada componente elegido al formato que Shopify exige, en especial el `optionSelections` (`componentOptionId` + `name` + `values`), que es lo que conecta el bundle con la variante correcta de cada producto.

> ⚠️ **Dato verificado:** solo la app que **crea** el bundle puede gestionar/ver sus componentes. Por eso el panel estándar del producto no los muestra, pero `packs.ts` (pestaña "Mis packs") sí los lee.

---

## 5. Cómo ejecutar y comprobar

Type-check (no genera nada, solo valida tipos):

```powershell
cd "C:\Users\PC\Documents\app stock\packs-app\extensions\pack-builder"
npx tsc --noEmit
```

Ejecutar la app embebida (con recarga en vivo):

```powershell
cd "C:\Users\PC\Documents\app stock\packs-app"
shopify app dev
```

---

## 6. Notas técnicas

- **Framework**: Preact (no React) + web components `s-*` (estilo Polaris, sin librería que importar). Límite de **64 KB** por extensión compilada.
- **Bundler**: esbuild (transpila e **ignora los tipos**, así que un error de `tsc` no rompe el build; aun así conviene que `tsc` pase limpio).
- **API version**: `2026-10` en la extensión.
- **Límites nativos de bundles**: máx. 30 componentes, cantidad ≤ 2000, inventario **agregado** (no por ubicación), sin operaciones *bulk* desde la extensión.
- Contexto del proyecto: [`../../proyecto-app-packs.md`](../../proyecto-app-packs.md) · Guía de uso/instalación: [`../README.md`](../README.md).

---

_Documentación para el desarrollador. No se incluye en el paquete de la app ni en el despliegue._
