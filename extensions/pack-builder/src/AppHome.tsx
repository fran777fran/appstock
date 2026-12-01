// ---------------------------------------------------------------------------
// Punto de entrada de la App Home UI extension.
// Shopify renderiza esto EMBEBIDO en el admin (sin backend).
//
// Dos vistas con una navegación simple por estado:
//   • "Crear pack"  → asistente de 3 pasos (PackBuilderPage)
//   • "Mis packs"   → lista de bundles creados + sus componentes (MyPacksPage)
// ---------------------------------------------------------------------------
import { render } from 'preact';
import { useState } from 'preact/hooks';
import { ErrorBoundary } from 'preact-iso';
import { t } from './i18n';
import { PackBuilderPage } from './pages/PackBuilderPage';
import { MyPacksPage } from './pages/MyPacksPage';

type View = 'build' | 'packs';

function Nav({ view, onChange }: { view: View; onChange: (v: View) => void }) {
  return (
    <s-stack direction="inline" gap="base">
      <s-button
        variant={view === 'build' ? 'primary' : 'secondary'}
        onClick={() => onChange('build')}
      >
        {t('navBuild')}
      </s-button>
      <s-button
        variant={view === 'packs' ? 'primary' : 'secondary'}
        onClick={() => onChange('packs')}
      >
        {t('navMyPacks')}
      </s-button>
    </s-stack>
  );
}

function App() {
  const [view, setView] = useState<View>('build');
  return (
    <ErrorBoundary>
      <s-stack direction="block" gap="large">
        <Nav view={view} onChange={setView} />
        {view === 'build' ? <PackBuilderPage /> : <MyPacksPage />}
      </s-stack>
    </ErrorBoundary>
  );
}

export default async () => {
  render(<App />, document.body);
};
