// ---------------------------------------------------------------------------
// Buscador de productos + selección de variante + añadir como componente.
// ---------------------------------------------------------------------------
import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { t } from '../i18n';
import { fetchProducts } from '../lib/products';
import type { Product, ProductVariant, PackComponent } from '../types';
import { formatMoney, parseMoney } from '../utils/money';

interface Props {
  currency: string;
  selectedVariantIds: Set<string>;
  onAdd: (component: PackComponent) => void;
}

export function ProductPicker({ currency, selectedVariantIds, onAdd }: Props) {
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasNext, setHasNext] = useState(false);
  // Variante elegida por producto (para los que tienen varias).
  const [chosenVariant, setChosenVariant] = useState<Record<string, string>>({});
  const debounce = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const load = useCallback(
    async (searchTerm: string, nextCursor: string | null) => {
      setLoading(true);
      setError(null);
      try {
        const page = await fetchProducts(searchTerm, nextCursor);
        setProducts((prev) => (nextCursor ? [...prev, ...page.products] : page.products));
        setCursor(page.endCursor);
        setHasNext(page.hasNextPage);
      } catch (e) {
        setError(e instanceof Error ? e.message : t('loadError'));
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  // Carga inicial + búsqueda con debounce de 300 ms.
  useEffect(() => {
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => load(search, null), 300);
    return () => {
      if (debounce.current) clearTimeout(debounce.current);
    };
  }, [search, load]);

  function variantFor(p: Product): ProductVariant | undefined {
    if (p.variants.length === 1) return p.variants[0];
    return p.variants.find((v) => v.id === chosenVariant[p.id]);
  }

  function handleAdd(p: Product) {
    const v = variantFor(p);
    if (!v) return;
    onAdd({
      productId: p.id,
      productTitle: p.title,
      variantId: v.id,
      variantTitle: v.title,
      unitPrice: v.price,
      inventoryQuantity: v.inventoryQuantity,
      selectedOptions: v.selectedOptions,
      options: p.options,
      quantity: 1,
    });
  }

  return (
    <s-section heading={t('searchLabel')}>
      <s-stack direction="block" gap="base">
        <s-search-field
          label={t('searchLabel')}
          placeholder={t('searchPlaceholder')}
          value={search}
          onInput={(e: Event) => setSearch((e.target as HTMLInputElement).value)}
        />

        {error && (
          <s-banner tone="critical">
            <s-stack direction="block" gap="small">
              <s-text>{error}</s-text>
              <s-button variant="secondary" onClick={() => load(search, null)}>
                {t('retry')}
              </s-button>
            </s-stack>
          </s-banner>
        )}

        {loading && products.length === 0 && (
          <s-spinner accessibilityLabel={t('loading')} />
        )}

        {!loading && !error && products.length === 0 && (
          <s-text tone="subdued">{t('noResults')}</s-text>
        )}

        <s-stack direction="block" gap="base">
          {products.map((p) => {
            const v = variantFor(p);
            const already = v ? selectedVariantIds.has(v.id) : false;
            const multi = p.variants.length > 1;
            return (
              <s-box key={p.id} padding="base" border="base" borderRadius="base">
                <s-stack
                  direction="inline"
                  gap="base"
                  inlineAlignment="space-between"
                  blockAlignment="center"
                >
                  <s-stack direction="inline" gap="base" blockAlignment="center">
                    {p.featuredImageUrl && (
                      <s-thumbnail src={p.featuredImageUrl} alt={p.title} />
                    )}
                    <s-stack direction="block" gap="small">
                      <s-text fontWeight="bold">{p.title}</s-text>
                      {multi ? (
                        <s-select
                          label={t('chooseVariant')}
                          value={chosenVariant[p.id] ?? ''}
                          onChange={(e: Event) =>
                            setChosenVariant((prev) => ({
                              ...prev,
                              [p.id]: (e.target as HTMLSelectElement).value,
                            }))
                          }
                        >
                          <s-option value="">{t('chooseVariant')}</s-option>
                          {p.variants.map((vr) => (
                            <s-option key={vr.id} value={vr.id}>
                              {vr.title} · {formatMoney(parseMoney(vr.price), currency)} ·{' '}
                              {t('stock')}: {vr.inventoryQuantity ?? t('untracked')}
                            </s-option>
                          ))}
                        </s-select>
                      ) : (
                        <s-text tone="subdued">
                          {formatMoney(parseMoney(p.variants[0]?.price ?? '0'), currency)} ·{' '}
                          {t('stock')}: {p.variants[0]?.inventoryQuantity ?? t('untracked')}
                        </s-text>
                      )}
                    </s-stack>
                  </s-stack>
                  <s-button variant="primary" disabled={!v || already} onClick={() => handleAdd(p)}>
                    {already ? t('added') : t('add')}
                  </s-button>
                </s-stack>
              </s-box>
            );
          })}
        </s-stack>

        {hasNext && !loading && (
          <s-button variant="tertiary" onClick={() => load(search, cursor)}>
            {t('loadMore')}
          </s-button>
        )}
        {loading && products.length > 0 && <s-spinner accessibilityLabel={t('loading')} />}
      </s-stack>
    </s-section>
  );
}
