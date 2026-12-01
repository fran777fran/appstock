# Creador de Packs — App interna para Shopify

App **interna** (extension-only) para montar **packs (bundles)** sobre el catálogo de una tienda Shopify, **embebida en el admin** y **sin backend**: la aloja Shopify y es **gratis de correr**.

Al vender un pack, **Shopify descuenta el stock de cada componente** de forma nativa. Esta app no gestiona inventario: solo acelera la creación de packs y avisa de cuántos puedes montar según el stock.

> Proyecto hermano del registro en [`../proyecto-app-packs.md`](../proyecto-app-packs.md) y el plan en [`../plan-proyecto.md`](../plan-proyecto.md).

---

## 1. Arquitectura

| Pieza | Elección |
|---|---|
| Tipo de app | **Extension-only** (custom distribution, interna) |
| UI | **App Home UI extension** → página embebida en el admin, alojada por Shopify |
| Framework | **Preact + preact-iso** (ligero; límite de 64 KB por extensión) |
| Componentes | **Web components nativos de Shopify** (`<s-*>`, estilo Polaris) |
| Datos/acciones | **Direct API access** a la Admin GraphQL API (`shopify:admin/api/graphql.json`) — **sin backend** |
| Crear el pack | Mutación `productBundleCreate` (**asíncrona** → polling de `productOperation`) |
| Precio | `productVariantsBulkUpdate` sobre el variante del pack |
| API version | `2026-10` |

## 2. Funcionalidades

- 🔎 **Buscar** productos del catálogo (con stock y precio), con paginación y búsqueda con *debounce*.
- 🧩 **Seleccionar componentes**: elegir variante (si el producto tiene varias) y cantidad por componente.
- 📊 **Packs factibles en vivo**: cuántos packs puedes montar según el componente más escaso (avisa **antes** de crear).
- 💶 **Datos del pack**: nombre, precio de venta, precio de referencia opcional; muestra suma de componentes y **% de descuento**.
- ✅ **Validación**: mínimo 2 componentes, máximo 30 (límite nativo), cantidades 1–2000, sin componentes repetidos, precio > 0.
- 🚀 **Creación** del bundle nativo con seguimiento del estado (CREATED → ACTIVE → COMPLETE) y resultado con enlace al producto.
- 🌐 **i18n** español/inglés (por defecto español).

## 3. Estructura

```
packs-app/
├── shopify.app.toml                      # Config raíz (scopes, direct API access)
├── package.json                          # Scripts (dev/deploy)
├── .gitignore · .env.example
└── extensions/
    └── pack-builder/
        ├── shopify.extension.toml        # App Home UI extension (target admin.app.home.render)
        ├── package.json · tsconfig.json
        └── src/
            ├── AppHome.tsx               # Entrada (render Preact + router)
            ├── globals.d.ts              # Tipos JSX para los web components s-*
            ├── types.ts                  # Modelo de dominio
            ├── lib/
            │   ├── graphql.ts            # Acceso directo a la Admin API
            │   ├── products.ts           # Lectura de catálogo + moneda
            │   └── bundles.ts            # Crear bundle + polling + precio
            ├── utils/
            │   ├── feasibility.ts        # Cálculo de packs factibles
            │   ├── money.ts              # Formato/suma/descuento
            │   └── validation.ts         # Reglas y límites nativos
            ├── i18n/index.ts             # Traducciones es/en
            ├── pages/
            │   ├── PackBuilderPage.tsx   # Asistente de 3 pasos
            │   └── MyPacksPage.tsx       # Pestaña "Mis packs"
            └── components/
                ├── ProductPicker.tsx     # Buscador + añadir
                ├── PackCart.tsx          # Componentes + factibilidad
                ├── PackDetails.tsx       # Nombre/precio/descuento
                └── ReviewAndCreate.tsx   # Revisión + creación + resultado
```

> 📖 **Recorrido del código** comentado para desarrolladores (no afecta a la app): [`docs/RECORRIDO-CODIGO.md`](docs/RECORRIDO-CODIGO.md).

## 4. Requisitos

- **Node 18+** y **npm** → ya instalados en el equipo (Node 24).
- **Shopify CLI** → instálalo con:
  ```powershell
  npm i -g @shopify/cli@latest
  ```
- **Cuenta de Shopify Partner** (para registrar la app) y una **dev store** para desarrollar.
- La tienda debe tener la **feature de bundles** activada (incluida en la mayoría de planes).

## 5. Puesta en marcha (desarrollo)

```powershell
cd "C:\Users\PC\Documents\app stock\packs-app"
```

```powershell
npm install
```

```powershell
shopify app dev
```

- La **primera vez**, `shopify app dev` abre el navegador para **iniciar sesión** en tu cuenta Partner, crea/vincula el registro de la app y rellena `client_id` y los UUID en `.env` y en los `.toml`. **Ese login es tuyo** (son tus credenciales).
- Elige la **dev store** cuando lo pida. Luego pulsa `p` para abrir la vista previa de la app embebida en el admin.
- Deja `shopify app dev` corriendo: recarga en vivo mientras se edita el código.

## 6. Despliegue e instalación por tienda

```powershell
shopify app deploy
```

Esto publica la **versión** de la app en Shopify (la aloja Shopify; no es "subir un archivo"). Después, para instalarla en **otra** tienda:

1. **IP allowlist (obligatoria desde el 20-nov-2026 para instalar en tiendas fuera de tu organización).** Como esta app es **extension-only** (no llama a la Admin API con token propio; todo va por *direct API access*, que Shopify **nunca bloquea**), basta con **bloquear todas las direcciones**:
   - Dev Dashboard → tu app → **Settings → IP allowlist → Manage** → elige la opción que **bloquea todas las peticiones** → *Run test* → **Guardar** y confirmar.
   - La app sigue funcionando igual: las llamadas de la extensión embebida están **exentas** del bloqueo.
2. **Distribución Custom** (irreversible; una App Home UI extension **solo** admite custom, nunca App Store): Dev Dashboard → app (Home) → tarjeta **Distribution** → **Select distribution method** → **Custom**.
3. **Genera el enlace de instalación**: **Manage custom install link** → dominio `*.myshopify.com` de la tienda → (opcional: desmarca *Allow multi-store installs* para limitarlo a una sola tienda) → **Generate link** → copia.
4. Envía el enlace; el dueño de la tienda lo abre **con sesión iniciada en su admin** e **instala** (aprobando los permisos).

- **Misma organización Plus:** un enlace puede instalar en varias tiendas de esa organización.
- **Organizaciones distintas:** genera e instala un enlace **por cada tienda**.
- La tienda destino debe tener la **feature de bundles** (incluida en la mayoría de planes).

> Nota: el antiguo **Partner Dashboard** pasó a llamarse **Dev Dashboard** para la gestión de apps.

## 7. Permisos por fases

En `shopify.app.toml` → `[access_scopes]`:

- **Fase 1 (solo lectura, riesgo 0):** deja `read_products,read_inventory` (quita `write_products`). La app lee, selecciona, calcula factibilidad y previsualiza, pero **el botón de crear fallará** por falta de permiso — ideal para validar el flujo sin tocar la tienda.
- **Fase 2 (escritura):** añade `write_products` (ya incluido por defecto) para **crear** los bundles.

## 8. Qué revisar en la primera ejecución (honesto)

> ✅ **Actualización 2026-11-30:** la app ya se **validó** en una dev store — crea bundles reales con componentes enlazados (confirmado con la vista "Mis packs") y los `s-*` renderizan bien. Esta sección queda como checklist por si tocas el código o cambias de versión de API.

El código se escribió contra la documentación oficial de Shopify sin poder ejecutar el scaffolder del CLI. La **lógica** (acceso a la API, `productBundleCreate` + polling, factibilidad, validación) está construida sobre campos verificados. Donde conviene mirar al correr `shopify app dev`:

- **Atributos de los web components `s-*`** (p. ej. `gap`, `tone`, `fontWeight`, `inlineAlignment`): siguen Polaris, pero algún nombre puede necesitar un ajuste menor según la versión `2026-10`. No rompen el build (esbuild transpila; los atributos desconocidos se ignoran), solo afectan a detalles visuales.
- **`api_version`**: fijada a `2026-10`. Si el CLI scaffolda otra, alínéala en `shopify.extension.toml`.
- **`productBundleCreate`**: confirma con un **pedido de prueba** que, al vender el pack, el stock de componentes baja bien.
- **Stock agregado, no por ubicación** (límite nativo): si trabajáis con varios almacenes, tenlo en cuenta.
- **Sin operaciones *bulk*** desde la extensión: la creación masiva (CSV) queda fuera de este MVP (necesitaría backend).

## 9. Mantenimiento (quién hace qué)

- **Cliente (uso diario):** usar la app embebida. Sin pagar hosting, sin servidor que vigilar.
- **Desarrollo (cambios):** editar el código y volver a `shopify app deploy`. Shopify versiona la Admin API ~cada trimestre; conviene una revisión periódica.

---

_App interna. Uso privado del cliente; no se publica en el App Store._
