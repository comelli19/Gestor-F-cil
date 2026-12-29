import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { Suspense, lazy, useState } from 'react';
import { AppShell } from './components/AppShell';
import { GestorProvider, useGestor } from './context/GestorContext';
import { LoginPage } from './pages/LoginPage';

const AdminModulesPage = lazy(() =>
  import('./pages/AdminModulesPage').then((m) => ({ default: m.AdminModulesPage }))
);
const ClientesPage = lazy(() =>
  import('./pages/ClientesPage').then((m) => ({ default: m.ClientesPage }))
);
const ComprasPage = lazy(() =>
  import('./pages/ComprasPage').then((m) => ({ default: m.ComprasPage }))
);
const ConfiguracoesPage = lazy(() =>
  import('./pages/ConfiguracoesPage').then((m) => ({ default: m.ConfiguracoesPage }))
);
const CustomModulePage = lazy(() =>
  import('./pages/CustomModulePage').then((m) => ({ default: m.CustomModulePage }))
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const EstoquePage = lazy(() =>
  import('./pages/EstoquePage').then((m) => ({ default: m.EstoquePage }))
);
const FinanceiroPage = lazy(() =>
  import('./pages/FinanceiroPage').then((m) => ({ default: m.FinanceiroPage }))
);
const OrcamentosPage = lazy(() =>
  import('./pages/OrcamentosPage').then((m) => ({ default: m.OrcamentosPage }))
);
const OrdensServicoPage = lazy(() =>
  import('./pages/OrdensServicoPage').then((m) => ({ default: m.OrdensServicoPage }))
);
const ProdutosServicosPage = lazy(() =>
  import('./pages/ProdutosServicosPage').then((m) => ({ default: m.ProdutosServicosPage }))
);
const VendasPage = lazy(() =>
  import('./pages/VendasPage').then((m) => ({ default: m.VendasPage }))
);
const PublicQuotePage = lazy(() =>
  import('./pages/PublicQuotePage').then((m) => ({ default: m.PublicQuotePage }))
);

function PageLoadingFallback() {
  return (
    <div className="flex min-h-[240px] items-center justify-center text-sm text-slate-500 dark:text-slate-400">
      Carregando módulo...
    </div>
  );
}

function AccessDeniedScreen({
  message,
  onBack,
}: {
  message: string;
  onBack: () => void;
}) {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-rose-200 bg-white p-8 text-center dark:border-rose-900/60 dark:bg-slate-900">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
        <ShieldAlert className="h-6 w-6" />
      </div>
      <h2 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-slate-100">
        Acesso não autorizado (403)
      </h2>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{message}</p>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        A liberação de módulos é controlada exclusivamente pelo administrador da plataforma.
      </p>
      <button
        type="button"
        onClick={onBack}
        className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white hover:bg-teal-800 dark:bg-teal-600"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Voltar ao início autorizado</span>
      </button>
    </div>
  );
}

function GestorRouter() {
  const {
    authLoading,
    isAuthenticated,
    authUser,
    authorizedModules,
    currentPath,
    navigateToPath,
    accessDeniedMessage,
    clearAccessDenied,
  } = useGestor();

  const [adminTab, setAdminTab] = useState<'empresas' | 'modulos' | 'auditoria'>('empresas');

  if (currentPath.startsWith('/orcamento/')) {
    const shareToken = currentPath.slice('/orcamento/'.length).split('/')[0] || '';
    return (
      <Suspense fallback={<PageLoadingFallback />}>
        <PublicQuotePage shareToken={shareToken} />
      </Suspense>
    );
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500 dark:bg-slate-950 dark:text-slate-400">
        Validando sessão e módulos autorizados...
      </div>
    );
  }

  if (!isAuthenticated || !authUser) {
    return <LoginPage />;
  }

  const currentModule = authorizedModules.find((m) => m.route === currentPath);

  const renderModulePage = (mod: typeof currentModule) => {
    if (!mod) return null;
    switch (mod.slug) {
      case 'dashboard':
        return <DashboardPage />;
      case 'clientes':
        return <ClientesPage />;
      case 'produtos':
        return <ProdutosServicosPage />;
      case 'estoque':
        return <EstoquePage />;
      case 'vendas':
        return <VendasPage />;
      case 'orcamentos':
        return <OrcamentosPage />;
      case 'ordens_servico':
        return <OrdensServicoPage />;
      case 'compras':
        return <ComprasPage />;
      case 'financeiro':
        return <FinanceiroPage />;
      case 'configuracoes':
        return <ConfiguracoesPage />;
      default:
        return <CustomModulePage module={mod} />;
    }
  };

  // Administrador Principal (Desenvolvedor): acessa Configurações da Plataforma E todas as telas para visualização e teste
  if (authUser.is_platform_admin) {
    return (
      <AppShell adminTab={adminTab} onAdminTabChange={setAdminTab}>
        <Suspense fallback={<PageLoadingFallback />}>
          {currentPath.startsWith('/admin') || !currentModule ? (
            <AdminModulesPage activeTab={adminTab} onTabChange={setAdminTab} />
          ) : (
            renderModulePage(currentModule)
          )}
        </Suspense>
      </AppShell>
    );
  }

  // Bloqueio explícito (403) ao tentar acessar rota não autorizada / módulo desabilitado / área admin
  if (accessDeniedMessage || !currentModule || !currentModule.is_active) {
    return (
      <AppShell>
        <AccessDeniedScreen
          message={
            accessDeniedMessage ||
            'Este módulo não está habilitado para a sua empresa ou encontra-se desativado.'
          }
          onBack={() => {
            clearAccessDenied();
            navigateToPath('/dashboard');
          }}
        />
      </AppShell>
    );
  }

  return (
    <AppShell>
      <Suspense fallback={<PageLoadingFallback />}>{renderModulePage(currentModule)}</Suspense>
    </AppShell>
  );
}

export default function App() {
  return (
    <GestorProvider>
      <GestorRouter />
    </GestorProvider>
  );
}
