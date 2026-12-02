import { useState } from 'react';
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import {
  Compass,
  LayoutDashboard,
  Map,
  CalendarDays,
  Wallet,
  Ticket,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Plus,
  Plane,
  Search,
} from 'lucide-react';
import { useApp } from '../features/app-context';
import { TripForm } from '../features/trips/trip-form';
const links = [
  { to: '/', label: 'Visão geral', icon: LayoutDashboard },
  { to: '/viagens', label: 'Minhas viagens', icon: Map },
  { to: '/roteiro', label: 'Roteiro', icon: CalendarDays },
  { to: '/financas', label: 'Finanças', icon: Wallet },
  { to: '/reservas', label: 'Reservas', icon: Ticket },
];
export function Layout() {
  const { user, demo, logout, notice, notify, trips } = useApp();
  const [open, setOpen] = useState(false),
    [create, setCreate] = useState(false);
  const location = useLocation();
  const current =
    links.find((l) =>
      l.to === '/' ? location.pathname === '/' : location.pathname.startsWith(l.to),
    )?.label ?? 'Meu perfil';
  return (
    <div className="app-shell">
      <a href="#main" className="skip-link">
        Pular para o conteúdo
      </a>
      {open && (
        <button
          className="sidebar-overlay"
          aria-label="Fechar navegação"
          onClick={() => setOpen(false)}
        />
      )}
      <aside className={`sidebar ${open ? 'is-open' : ''}`}>
        <Link to="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark">
            <Compass size={25} />
          </span>
          <span>
            travel<span className="brand-light">planner</span>
            <small>MENOS PLANOS SOLTOS. MAIS MUNDO.</small>
          </span>
        </Link>
        <button
          className="mobile-close icon-button"
          onClick={() => setOpen(false)}
          aria-label="Fechar menu"
        >
          <X />
        </button>
        <div className="workspace">
          <span className="workspace-avatar">{user?.name.charAt(0).toUpperCase()}</span>
          <div>
            <strong>Meu espaço de viagens</strong>
            <span>Seu próximo capítulo começa aqui</span>
          </div>
        </div>
        <p className="nav-label">EXPLORAR</p>
        <nav aria-label="Principal">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              onClick={() => setOpen(false)}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <l.icon size={20} />
              <span>{l.label}</span>
              {l.to === '/viagens' && <small>{trips.length}</small>}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="adventure-note">
            <span className="mini-plane">
              <Plane size={23} />
            </span>
            <h3>O mundo está lá fora.</h3>
            <p>Que tal tirar aquela viagem do papel?</p>
            <button
              onClick={() => {
                setCreate(true);
                setOpen(false);
              }}
            >
              <Plus size={15} />
              Planejar uma viagem
            </button>
          </div>
          <NavLink to="/perfil" className="nav-item" onClick={() => setOpen(false)}>
            <Settings size={20} />
            Configurações
          </NavLink>
          <button
            className="profile-shortcut"
            onClick={() => void logout().catch((e) => notify(e.message))}
          >
            <span className="avatar">{user?.name.charAt(0).toUpperCase()}</span>
            <span>
              <strong>{user?.name}</strong>
              <small>{demo ? 'Conta de demonstração' : 'Minha conta'}</small>
            </span>
            <LogOut size={17} aria-label="Sair" />
          </button>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button mobile-menu"
              onClick={() => setOpen(true)}
              aria-label="Abrir menu"
            >
              <Menu size={22} />
            </button>
            <span>Meu espaço</span>
            <ChevronRight size={14} />
            <strong>{current}</strong>
          </div>
          <div className="topbar-right">
            <Link to="/viagens" className="search-shortcut">
              <Search size={17} />
              <span>Encontrar uma viagem</span>
            </Link>
            <span className="topbar-divider" />
            <Link to="/perfil" className="avatar" aria-label="Meu perfil">
              {user?.name.charAt(0).toUpperCase()}
            </Link>
          </div>
        </header>
        {demo && (
          <div className="demo-banner">
            <span>
              <strong>Modo demonstração</strong> · Dados fictícios salvos somente neste navegador.
            </span>
            <button onClick={() => void logout()}>Entrar na minha conta</button>
          </div>
        )}
        <main id="main" className="content">
          <Outlet />
        </main>
        <footer className="footer">
          <span>Feito para quem coleciona momentos.</span>
          <span>Travel Planner © {new Date().getFullYear()}</span>
        </footer>
      </div>
      {create && <TripForm onClose={() => setCreate(false)} />}{' '}
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </div>
  );
}
