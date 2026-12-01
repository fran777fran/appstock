// ---------------------------------------------------------------------------
// Lista de componentes elegidos: cantidades, quitar y "packs factibles".
// ---------------------------------------------------------------------------
import { t } from '../i18n';
import type { PackComponent } from '../types';
import { formatMoney, parseMoney } from '../utils/money';
import { computeFeasibility, type Feasibility } from '../utils/feasibility';

interface Props {
  components: PackComponent[];
  currency: string;
  onQuantityChange: (variantId: string, quantity: number) => void;
  onRemove: (variantId: string) => void;
}

export function PackCart({ components, currency, onQuantityChange, onRemove }: Props) {
  const feasibility = computeFeasibility(components);

  return (
    <s-section heading={t('selectedComponents')}>
      {components.length === 0 ? (
        <s-text tone="subdued">{t('emptyCart')}</s-text>
      ) : (
        <s-stack direction="block" gap="base">
          {components.map((c) => (
            <s-box key={c.variantId} padding="base" border="base" borderRadius="base">
              <s-stack
                direction="inline"
                gap="base"
                inlineAlignment="space-between"
                blockAlignment="center"
              >
                <s-stack direction="block" gap="small">
                  <s-text fontWeight="bold">{c.productTitle}</s-text>
                  <s-text tone="subdued">
                    {c.variantTitle} · {t('unitPrice')}:{' '}
                    {formatMoney(parseMoney(c.unitPrice), currency)} · {t('stock')}:{' '}
                    {c.inventoryQuantity ?? t('untracked')}
                  </s-text>
                </s-stack>
                <s-stack direction="inline" gap="base" blockAlignment="center">
                  <s-number-field
                    label={t('quantity')}
                    value={String(c.quantity)}
                    min={1}
                    onInput={(e: Event) => {
                      const n = parseInt((e.target as HTMLInputElement).value, 10);
                      onQuantityChange(c.variantId, Number.isFinite(n) && n > 0 ? n : 1);
                    }}
                  />
                  <s-button
                    variant="tertiary"
                    tone="critical"
                    onClick={() => onRemove(c.variantId)}
                  >
                    {t('remove')}
                  </s-button>
                </s-stack>
              </s-stack>
            </s-box>
          ))}

          <s-divider />
          <FeasibilityBanner feasibility={feasibility} />
        </s-stack>
      )}
    </s-section>
  );
}

function FeasibilityBanner({ feasibility }: { feasibility: Feasibility }) {
  const { maxPacks, limiting, hasUntracked } = feasibility;

  if (maxPacks === null) {
    return (
      <s-banner tone="info">
        <s-text>{t('feasibleUnlimited')}</s-text>
      </s-banner>
    );
  }

  const tone = maxPacks === 0 ? 'critical' : maxPacks < 5 ? 'warning' : 'success';
  return (
    <s-banner tone={tone}>
      <s-stack direction="block" gap="small">
        <s-text fontWeight="bold">
          {t('feasiblePacks')}: {maxPacks}
        </s-text>
        {limiting && (
          <s-text tone="subdued">
            {t('limitedBy')}: {limiting.productTitle} ({limiting.variantTitle})
          </s-text>
        )}
        {hasUntracked && <s-text tone="subdued">{t('someUntracked')}</s-text>}
      </s-stack>
    </s-banner>
  );
}
