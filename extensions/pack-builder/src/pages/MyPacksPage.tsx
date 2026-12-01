// ---------------------------------------------------------------------------
// Página "Mis packs": lista los bundles creados con la app y sus componentes
// REALES (consultados a Shopify), que el panel estándar del producto no muestra.
// Sirve para verificar que un pack quedó bien montado sin tener que venderlo.
// ---------------------------------------------------------------------------
import { useCallback, useEffect, useState } from 'preact/hooks';
import { t } from '../i18n';
import { fetchPacks, type PackSummary } from '../lib/packs';
import { getShopCurrency } from '../lib/products';
import { formatMoney, parseMoney } from '../utils/money';

export function MyPacksPage() {
  const [currency, setCurrency] = useState('EUR');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [packs, setPacks] = useState<PackSummary[]>([]);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    fetchPacks()
      .then(setPacks)
      .catch((e) => setError(e instanceof Error ? e.message : String(e)))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    getShopCurrency()
      .then(setCurrency)
      .catch(() => setCurrency('EUR'));
    load();
  }, [load]);

  return (
    <s-stack direction="block" gap="large">
      <s-stack direction="block" gap="small">
        <s-heading>{t('myPacksTitle')}</s-heading>
        <s-text tone="subdued">{t('myPacksSubtitle')}</s-text>
      </s-stack>

      <s-stack direction="inline" gap="base">
        <s-button variant="secondary" disabled={loading} onClick={load}>
          {t('refresh')}
        </s-button>
      </s-stack>

      {loading && (
        <s-stack direction="inline" gap="base" blockAlignment="center">
          <s-spinner accessibilityLabel={t('loading')} />
          <s-text tone="subdued">{t('loading')}</s-text>
        </s-stack>
      )}

      {!loading && error && (
        <s-banner tone="critical">
          <s-stack direction="block" gap="small">
            <s-text>{t('packsLoadError')}</s-text>
            <s-text tone="subdued">{error}</s-text>
          </s-stack>
        </s-banner>
      )}

      {!loading && !error && packs.length === 0 && (
        <s-banner tone="info">
          <s-text>{t('noPacks')}</s-text>
        </s-banner>
      )}

      {!loading && !error && packs.length > 0 && (
        <s-stack direction="block" gap="base">
          {packs.map((p) => (
            <PackCard key={p.id} pack={p} currency={currency} />
          ))}
        </s-stack>
      )}
    </s-stack>
  );
}

function PackCard({ pack, currency }: { pack: PackSummary; currency: string }) {
  const numericId = pack.id.split('/').pop() ?? '';
  const isActive = pack.status === 'ACTIVE';

  const priceLine = [
    pack.price ? formatMoney(parseMoney(pack.price), currency) : null,
    pack.compareAtPrice
      ? `${t('wasLabel')} ${formatMoney(parseMoney(pack.compareAtPrice), currency)}`
      : null,
    pack.inventoryQuantity != null ? `${t('available')}: ${pack.inventoryQuantity}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <s-box padding="base" border="base" borderRadius="base">
      <s-stack direction="block" gap="small">
        <s-stack
          direction="inline"
          gap="base"
          inlineAlignment="space-between"
          blockAlignment="center"
        >
          <s-text fontWeight="bold">{pack.title}</s-text>
          <s-badge tone={isActive ? 'success' : undefined}>
            {isActive ? t('packStatusActive') : t('packStatusDraft')}
          </s-badge>
        </s-stack>

        {priceLine && <s-text tone="subdued">{priceLine}</s-text>}

        <s-divider />

        <s-text fontWeight="bold">{t('includes')}:</s-text>
        <s-stack direction="block" gap="small">
          {pack.components.map((c) => (
            <s-text key={c.productId}>
              • {c.quantity ?? '—'} × {c.productTitle}
            </s-text>
          ))}
        </s-stack>

        <s-link href={`shopify://admin/products/${numericId}`}>{t('openProduct')}</s-link>
      </s-stack>
    </s-box>
  );
}
