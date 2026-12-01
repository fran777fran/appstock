// ---------------------------------------------------------------------------
// i18n ligero (es por defecto, en de respaldo). Sin dependencias.
// Detecta el idioma del admin; si no, usa español (el cliente es español).
// ---------------------------------------------------------------------------

type Vars = Record<string, string | number>;

const es = {
  appTitle: 'Creador de Packs',
  appSubtitle:
    'Monta packs (bundles) sobre tu catálogo. Al vender, Shopify descuenta el stock de cada componente.',

  // Pasos
  stepComponents: '1 · Componentes',
  stepDetails: '2 · Datos del pack',
  stepReview: '3 · Revisar y crear',
  back: 'Atrás',
  next: 'Siguiente',

  // Buscador / selección
  searchLabel: 'Buscar productos',
  searchPlaceholder: 'Escribe para buscar en el catálogo…',
  search: 'Buscar',
  loading: 'Cargando…',
  noResults: 'No hay productos que coincidan.',
  loadMore: 'Cargar más',
  add: 'Añadir',
  added: 'Añadido',
  chooseVariant: 'Elige variante',
  stock: 'Stock',
  untracked: 'sin seguimiento',

  // Carrito de componentes
  selectedComponents: 'Componentes del pack',
  emptyCart: 'Aún no has añadido componentes. Búscalos arriba y añádelos.',
  quantity: 'Cantidad',
  unitPrice: 'Precio unit.',
  remove: 'Quitar',
  feasiblePacks: 'Packs que puedes montar ahora',
  feasibleUnlimited: 'Sin límite de stock (componentes sin seguimiento)',
  limitedBy: 'Limitado por',
  someUntracked: 'Algún componente no tiene seguimiento de stock.',

  // Datos del pack
  packName: 'Nombre del pack',
  packNamePlaceholder: 'Ej.: Pack Verano (camiseta + gorra)',
  salePrice: 'Precio de venta',
  comparePrice: 'Precio de referencia (opcional)',
  componentsTotal: 'Suma de componentes',
  discount: 'Descuento',

  // Revisión
  reviewTitle: 'Revisa antes de crear',
  componentsCount: '{n} componentes',
  create: 'Crear pack',
  creating: 'Creando el pack…',
  statusCreated: 'Operación creada…',
  statusActive: 'Creando en Shopify…',
  statusComplete: 'Finalizando…',

  // Resultado
  successTitle: '¡Pack creado!',
  successBody: 'El pack "{title}" se creó correctamente como bundle nativo.',
  priceOk: 'Precio fijado correctamente.',
  createAnother: 'Crear otro pack',
  openProduct: 'Ver en Productos',

  // Errores
  fixErrors: 'Revisa estos puntos:',
  loadError: 'No se pudo cargar el catálogo.',
  retry: 'Reintentar',

  // Navegación / Mis packs
  navBuild: 'Crear pack',
  navMyPacks: 'Mis packs',
  myPacksTitle: 'Mis packs',
  myPacksSubtitle:
    'Packs creados con esta app y sus componentes reales. (Shopify no muestra los componentes en el panel normal del producto; aquí sí.)',
  refresh: 'Actualizar',
  noPacks: 'Aún no hay packs creados con esta app. Crea uno en la pestaña «Crear pack».',
  packsLoadError: 'No se pudieron cargar los packs.',
  includes: 'Incluye',
  available: 'Disponibles',
  wasLabel: 'antes',
  packStatusActive: 'Activo',
  packStatusDraft: 'Borrador',
};

type Dict = typeof es;

const en: Dict = {
  appTitle: 'Pack Builder',
  appSubtitle:
    'Build packs (bundles) from your catalog. On sale, Shopify deducts each component’s stock.',

  stepComponents: '1 · Components',
  stepDetails: '2 · Pack details',
  stepReview: '3 · Review & create',
  back: 'Back',
  next: 'Next',

  searchLabel: 'Search products',
  searchPlaceholder: 'Type to search your catalog…',
  search: 'Search',
  loading: 'Loading…',
  noResults: 'No matching products.',
  loadMore: 'Load more',
  add: 'Add',
  added: 'Added',
  chooseVariant: 'Choose variant',
  stock: 'Stock',
  untracked: 'untracked',

  selectedComponents: 'Pack components',
  emptyCart: 'No components yet. Search above and add them.',
  quantity: 'Quantity',
  unitPrice: 'Unit price',
  remove: 'Remove',
  feasiblePacks: 'Packs you can build now',
  feasibleUnlimited: 'No stock limit (untracked components)',
  limitedBy: 'Limited by',
  someUntracked: 'Some component has no stock tracking.',

  packName: 'Pack name',
  packNamePlaceholder: 'E.g.: Summer Pack (tee + cap)',
  salePrice: 'Sale price',
  comparePrice: 'Compare-at price (optional)',
  componentsTotal: 'Components total',
  discount: 'Discount',

  reviewTitle: 'Review before creating',
  componentsCount: '{n} components',
  create: 'Create pack',
  creating: 'Creating the pack…',
  statusCreated: 'Operation created…',
  statusActive: 'Creating in Shopify…',
  statusComplete: 'Finishing…',

  successTitle: 'Pack created!',
  successBody: 'The pack "{title}" was created as a native bundle.',
  priceOk: 'Price set correctly.',
  createAnother: 'Create another pack',
  openProduct: 'Open in Products',

  fixErrors: 'Please review:',
  loadError: 'Could not load the catalog.',
  retry: 'Retry',

  // Navigation / My packs
  navBuild: 'Create pack',
  navMyPacks: 'My packs',
  myPacksTitle: 'My packs',
  myPacksSubtitle:
    'Packs created with this app and their real components. (Shopify doesn’t show components on the normal product page; here they are.)',
  refresh: 'Refresh',
  noPacks: 'No packs created with this app yet. Create one in the “Create pack” tab.',
  packsLoadError: 'Could not load packs.',
  includes: 'Includes',
  available: 'Available',
  wasLabel: 'was',
  packStatusActive: 'Active',
  packStatusDraft: 'Draft',
};

function detectLocale(): 'es' | 'en' {
  try {
    const fromShopify =
      typeof shopify !== 'undefined' ? shopify?.i18n?.locale : undefined;
    const fromNav =
      typeof navigator !== 'undefined' ? navigator.language : undefined;
    const loc = String(fromShopify || fromNav || 'es').toLowerCase();
    return loc.startsWith('en') ? 'en' : 'es';
  } catch {
    return 'es';
  }
}

const dict: Dict = detectLocale() === 'en' ? en : es;

/** Traduce una clave, con sustitución opcional de variables `{x}`. */
export function t(key: keyof Dict, vars?: Vars): string {
  let s: string = dict[key] ?? es[key] ?? String(key);
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      s = s.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
    }
  }
  return s;
}
