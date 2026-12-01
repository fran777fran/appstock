// ---------------------------------------------------------------------------
// Datos del pack: nombre, precio de venta y precio de referencia.
// Muestra la suma de componentes y el descuento implícito.
// ---------------------------------------------------------------------------
import { t } from '../i18n';
import type { PackDraft } from '../types';
import { formatMoney, parseMoney, sumComponents, discountPercent } from '../utils/money';

interface Props {
  draft: PackDraft;
  currency: string;
  onChange: (patch: Partial<Pick<PackDraft, 'title' | 'price' | 'compareAtPrice'>>) => void;
}

export function PackDetails({ draft, currency, onChange }: Props) {
  const total = sumComponents(draft.components);
  const price = parseMoney(draft.price);
  const discount = price > 0 ? discountPercent(price, total) : 0;

  return (
    <s-section heading={t('stepDetails')}>
      <s-stack direction="block" gap="base">
        <s-text-field
          label={t('packName')}
          placeholder={t('packNamePlaceholder')}
          value={draft.title}
          onInput={(e: Event) => onChange({ title: (e.target as HTMLInputElement).value })}
        />

        <s-stack direction="inline" gap="base">
          <s-money-field
            label={t('salePrice')}
            value={draft.price}
            onInput={(e: Event) => onChange({ price: (e.target as HTMLInputElement).value })}
          />
          <s-money-field
            label={t('comparePrice')}
            value={draft.compareAtPrice}
            onInput={(e: Event) =>
              onChange({ compareAtPrice: (e.target as HTMLInputElement).value })
            }
          />
        </s-stack>

        <s-divider />

        <s-stack direction="block" gap="small">
          <s-text>
            {t('componentsTotal')}: {formatMoney(total, currency)}
          </s-text>
          {price > 0 && (
            <s-text tone={discount > 0 ? 'success' : 'subdued'}>
              {t('discount')}: {discount}% · {formatMoney(price, currency)}
            </s-text>
          )}
        </s-stack>
      </s-stack>
    </s-section>
  );
}
