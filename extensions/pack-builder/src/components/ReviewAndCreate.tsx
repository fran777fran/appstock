// ---------------------------------------------------------------------------
// Revisión final + creación del pack (con estados de progreso y resultado).
// ---------------------------------------------------------------------------
import { useState } from 'preact/hooks';
import { t } from '../i18n';
import type { PackDraft } from '../types';
import { formatMoney, parseMoney, sumComponents, discountPercent } from '../utils/money';
import { computeFeasibility } from '../utils/feasibility';
import { validatePack } from '../utils/validation';
import { createPack, type CreatedPack } from '../lib/bundles';

type Phase = 'idle' | 'creating' | 'done' | 'error';

interface Props {
  draft: PackDraft;
  currency: string;
  onBack: () => void;
  onCreatedAnother: () => void;
}

export function ReviewAndCreate({ draft, currency, onBack, onCreatedAnother }: Props) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [statusText, setStatusText] = useState('');
  const [result, setResult] = useState<CreatedPack | null>(null);
  const [error, setError] = useState<string | null>(null);

  const validation = validatePack(draft);
  const total = sumComponents(draft.components);
  const price = parseMoney(draft.price);
  const discount = price > 0 ? discountPercent(price, total) : 0;
  const feasibility = computeFeasibility(draft.components);

  async function handleCreate() {
    setPhase('creating');
    setError(null);
    try {
      const created = await createPack({
        title: draft.title,
        price: draft.price,
        compareAtPrice: draft.compareAtPrice,
        components: draft.components,
        onStatus: (s) =>
          setStatusText(
            s === 'CREATED'
              ? t('statusCreated')
              : s === 'ACTIVE'
                ? t('statusActive')
                : t('statusComplete'),
          ),
      });
      setResult(created);
      setPhase('done');
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setPhase('error');
    }
  }

  // --- Resultado: pack creado ---
  if (phase === 'done' && result) {
    const numericId = result.productId.split('/').pop();
    return (
      <s-section heading={t('successTitle')}>
        <s-stack direction="block" gap="base">
          <s-banner tone="success">
            <s-text>{t('successBody', { title: result.productTitle })}</s-text>
          </s-banner>
          {result.priceSet && <s-text tone="subdued">{t('priceOk')}</s-text>}
          {result.priceWarning && (
            <s-banner tone="warning">
              <s-text>{result.priceWarning}</s-text>
            </s-banner>
          )}
          <s-stack direction="inline" gap="base" blockAlignment="center">
            {numericId && (
              <s-link href={`shopify://admin/products/${numericId}`}>{t('openProduct')}</s-link>
            )}
            <s-button variant="primary" onClick={onCreatedAnother}>
              {t('createAnother')}
            </s-button>
          </s-stack>
        </s-stack>
      </s-section>
    );
  }

  // --- Revisión / creación ---
  return (
    <s-section heading={t('reviewTitle')}>
      <s-stack direction="block" gap="base">
        <s-text fontWeight="bold">{draft.title}</s-text>
        <s-text tone="subdued">{t('componentsCount', { n: draft.components.length })}</s-text>

        <s-stack direction="block" gap="small">
          {draft.components.map((c) => (
            <s-text key={c.variantId}>
              {c.quantity} × {c.productTitle} ({c.variantTitle})
            </s-text>
          ))}
        </s-stack>

        <s-divider />

        <s-text>
          {t('componentsTotal')}: {formatMoney(total, currency)}
        </s-text>
        <s-text>
          {t('salePrice')}: {formatMoney(price, currency)} · {t('discount')}: {discount}%
        </s-text>
        {feasibility.maxPacks !== null && (
          <s-text tone="subdued">
            {t('feasiblePacks')}: {feasibility.maxPacks}
          </s-text>
        )}

        {!validation.ok && (
          <s-banner tone="critical">
            <s-stack direction="block" gap="small">
              <s-text fontWeight="bold">{t('fixErrors')}</s-text>
              {validation.errors.map((err, i) => (
                <s-text key={i}>• {err}</s-text>
              ))}
            </s-stack>
          </s-banner>
        )}

        {phase === 'creating' && (
          <s-stack direction="inline" gap="base" blockAlignment="center">
            <s-spinner accessibilityLabel={t('creating')} />
            <s-text>{statusText || t('creating')}</s-text>
          </s-stack>
        )}

        {phase === 'error' && error && (
          <s-banner tone="critical">
            <s-text>{error}</s-text>
          </s-banner>
        )}

        <s-stack direction="inline" gap="base">
          <s-button variant="secondary" disabled={phase === 'creating'} onClick={onBack}>
            {t('back')}
          </s-button>
          <s-button
            variant="primary"
            disabled={!validation.ok || phase === 'creating'}
            onClick={handleCreate}
          >
            {phase === 'creating' ? t('creating') : t('create')}
          </s-button>
        </s-stack>
      </s-stack>
    </s-section>
  );
}
