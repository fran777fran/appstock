// ---------------------------------------------------------------------------
// Página principal: asistente de 3 pasos para montar un pack.
//   1) Componentes  2) Datos del pack  3) Revisar y crear
// ---------------------------------------------------------------------------
import { useCallback, useEffect, useMemo, useState } from 'preact/hooks';
import { t } from '../i18n';
import { getShopCurrency } from '../lib/products';
import type { PackComponent, PackDraft } from '../types';
import { ProductPicker } from '../components/ProductPicker';
import { PackCart } from '../components/PackCart';
import { PackDetails } from '../components/PackDetails';
import { ReviewAndCreate } from '../components/ReviewAndCreate';
import { MIN_COMPONENTS } from '../utils/validation';
import { parseMoney } from '../utils/money';

type Step = 'components' | 'details' | 'review';

export function PackBuilderPage() {
  const [currency, setCurrency] = useState('EUR');
  const [step, setStep] = useState<Step>('components');
  const [components, setComponents] = useState<PackComponent[]>([]);
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [compareAtPrice, setCompareAtPrice] = useState('');

  useEffect(() => {
    getShopCurrency()
      .then(setCurrency)
      .catch(() => setCurrency('EUR'));
  }, []);

  const addComponent = useCallback((c: PackComponent) => {
    setComponents((prev) =>
      prev.some((x) => x.variantId === c.variantId) ? prev : [...prev, c],
    );
  }, []);

  const updateQuantity = useCallback((variantId: string, quantity: number) => {
    setComponents((prev) =>
      prev.map((c) => (c.variantId === variantId ? { ...c, quantity } : c)),
    );
  }, []);

  const removeComponent = useCallback((variantId: string) => {
    setComponents((prev) => prev.filter((c) => c.variantId !== variantId));
  }, []);

  const selectedVariantIds = useMemo(
    () => new Set(components.map((c) => c.variantId)),
    [components],
  );

  const draft: PackDraft = { title, price, compareAtPrice, components };

  const canGoDetails = components.length >= MIN_COMPONENTS;
  const canGoReview = canGoDetails && title.trim().length > 0 && parseMoney(price) > 0;

  const resetAll = useCallback(() => {
    setComponents([]);
    setTitle('');
    setPrice('');
    setCompareAtPrice('');
    setStep('components');
  }, []);

  return (
    <s-stack direction="block" gap="large">
      <s-stack direction="block" gap="small">
        <s-heading>{t('appTitle')}</s-heading>
        <s-text tone="subdued">{t('appSubtitle')}</s-text>
      </s-stack>

      <StepTabs step={step} />

      {step === 'components' && (
        <s-stack direction="block" gap="large">
          <ProductPicker
            currency={currency}
            selectedVariantIds={selectedVariantIds}
            onAdd={addComponent}
          />
          <PackCart
            components={components}
            currency={currency}
            onQuantityChange={updateQuantity}
            onRemove={removeComponent}
          />
          <s-stack direction="inline" gap="base">
            <s-button
              variant="primary"
              disabled={!canGoDetails}
              onClick={() => setStep('details')}
            >
              {t('next')}
            </s-button>
          </s-stack>
        </s-stack>
      )}

      {step === 'details' && (
        <s-stack direction="block" gap="large">
          <PackDetails
            draft={draft}
            currency={currency}
            onChange={(patch) => {
              if (patch.title !== undefined) setTitle(patch.title);
              if (patch.price !== undefined) setPrice(patch.price);
              if (patch.compareAtPrice !== undefined) setCompareAtPrice(patch.compareAtPrice);
            }}
          />
          <s-stack direction="inline" gap="base">
            <s-button variant="secondary" onClick={() => setStep('components')}>
              {t('back')}
            </s-button>
            <s-button
              variant="primary"
              disabled={!canGoReview}
              onClick={() => setStep('review')}
            >
              {t('next')}
            </s-button>
          </s-stack>
        </s-stack>
      )}

      {step === 'review' && (
        <ReviewAndCreate
          draft={draft}
          currency={currency}
          onBack={() => setStep('details')}
          onCreatedAnother={resetAll}
        />
      )}
    </s-stack>
  );
}

function StepTabs({ step }: { step: Step }) {
  const badge = (key: Step, label: string) => (
    <s-badge tone={step === key ? 'info' : undefined}>{label}</s-badge>
  );
  return (
    <s-stack direction="inline" gap="base">
      {badge('components', t('stepComponents'))}
      {badge('details', t('stepDetails'))}
      {badge('review', t('stepReview'))}
    </s-stack>
  );
}
