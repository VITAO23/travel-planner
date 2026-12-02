import React, { Component, Suspense, lazy, type ReactNode } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AppProvider, useApp } from './features/app-context';
import { Layout } from './components/layout';
import { Loading, Empty } from './components/ui';
import { AuthPage } from './features/auth/auth-page';
const ProfilePage = lazy(() =>
  import('./features/auth/profile-page').then((m) => ({ default: m.ProfilePage })),
);
const Dashboard = lazy(() =>
  import('./features/dashboard/dashboard').then((m) => ({ default: m.Dashboard })),
);
const TripsPage = lazy(() =>
  import('./features/trips/trips-page').then((m) => ({ default: m.TripsPage })),
);
const TripDetail = lazy(() =>
  import('./features/trips/trip-detail').then((m) => ({ default: m.TripDetail })),
);
const CollectionPage = lazy(() =>
  import('./features/items/collection-page').then((m) => ({ default: m.CollectionPage })),
);
import './styles.css';
class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="fatal-error">
        <h1>Não foi possível abrir esta página.</h1>
        <p>Recarregue para tentar novamente. Seus dados da conta continuam salvos.</p>
        <button className="button primary" onClick={() => window.location.reload()}>
          Recarregar
        </button>
      </div>
    ) : (
      this.props.children
    );
  }
}
function Protected() {
  const { user } = useApp();
  return user ? <Layout /> : <Navigate to="/entrar" replace />;
}
function App() {
  const { loading } = useApp();
  if (loading) return <Loading />;
  return (
    <Routes>
      {['entrar', 'cadastro', 'recuperar-senha', 'redefinir-senha'].map((path) => (
        <Route key={path} path={`/${path}`} element={<AuthPage key={path} />} />
      ))}
      <Route element={<Protected />}>
        <Route index element={<Dashboard />} />
        <Route path="viagens" element={<TripsPage />} />
        <Route path="viagens/:id" element={<TripDetail />} />
        <Route path="roteiro" element={<CollectionPage key="activities" kind="activities" />} />
        <Route path="financas" element={<CollectionPage key="expenses" kind="expenses" />} />
        <Route
          path="reservas"
          element={<CollectionPage key="reservations" kind="reservations" />}
        />
        <Route path="perfil" element={<ProfilePage />} />
        <Route
          path="*"
          element={
            <Empty
              title="Parece que saímos do roteiro"
              text="Esta página não existe. Vamos voltar aos seus planos?"
              action={
                <Link to="/" className="button primary">
                  Voltar ao início
                </Link>
              }
            />
          }
        />
      </Route>
    </Routes>
  );
}
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <AppProvider>
          <Suspense fallback={<Loading />}>
            <App />
          </Suspense>
        </AppProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </React.StrictMode>,
);
