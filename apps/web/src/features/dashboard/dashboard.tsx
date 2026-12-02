import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Wallet,
  CalendarDays,
  TrendingUp,
  Plane,
  Sun,
  Ticket,
  Plus,
  CheckCircle2,
} from 'lucide-react';
import { money, spent, daysUntil, today, dateLabel } from '@travel/shared';
import { useApp } from '../app-context';
import { TripForm } from '../trips/trip-form';
import { PageHeading, AddButton, TripCard, Empty, ErrorBox, Progress } from '../../components/ui';
import { covers } from '../../lib/images';
import { FinanceChart } from '../finance/finance-chart';
export function Dashboard() {
  const { user, trips, error, refresh } = useApp();
  const [create, setCreate] = useState(false),
    [currency, setCurrency] = useState('BRL');
  const upcoming = trips
      .filter((t) => t.endDate >= today())
      .sort((a, b) => a.startDate.localeCompare(b.startDate)),
    next = upcoming[0];
  const scoped = upcoming.filter((t) => t.currency === currency),
    budget = scoped.reduce((s, t) => s + t.budget, 0),
    total = scoped.reduce((s, t) => s + spent(t), 0);
  const events = upcoming
    .flatMap((t) =>
      t.items
        .filter((i) => i.kind === 'reservations' && i.date >= today())
        .map((i) => ({ ...i, trip: t })),
    )
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);
  return (
    <>
      <PageHeading
        eyebrow="SEU MUNDO, BEM ORGANIZADO"
        title={`Olá, ${user?.name.split(' ')[0]}. Para onde vamos?`}
        description="Um novo destino, novas histórias. Seus planos estão todos aqui."
        action={<AddButton onClick={() => setCreate(true)} />}
      />
      {error && <ErrorBox message={error} retry={() => void refresh().catch(() => {})} />}
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-icon mint">
            <Plane size={21} />
          </span>
          <span>Próximas viagens</span>
          <strong>{upcoming.length.toString().padStart(2, '0')}</strong>
          <small>{upcoming.length ? 'Novas memórias a caminho' : 'O mundo espera por você'}</small>
        </div>
        <div className="stat-card">
          <span className="stat-icon blue">
            <Wallet size={21} />
          </span>
          <span>
            Orçamento planejado{' '}
            <select
              aria-label="Moeda do resumo"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            >
              {['BRL', 'USD', 'EUR', 'GBP'].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </span>
          <strong>{money(budget, currency)}</strong>
          <small>Das próximas viagens em {currency}</small>
        </div>
        <div className="stat-card">
          <span className="stat-icon sand">
            <TrendingUp size={21} />
          </span>
          <span>Despesas registradas</span>
          <strong>{money(total, currency)}</strong>
          <small>
            {budget
              ? `${Math.round((total / budget) * 100)}% do orçamento utilizado`
              : 'Nenhuma previsão de orçamento'}
          </small>
        </div>
        <div className="stat-card">
          <span className="stat-icon lavender">
            <CalendarDays size={21} />
          </span>
          <span>Próximo embarque</span>
          <strong>
            {next ? (
              daysUntil(next.startDate) <= 0 ? (
                'É agora!'
              ) : (
                <>
                  {daysUntil(next.startDate)} <em>dias</em>
                </>
              )
            ) : (
              '—'
            )}
          </strong>
          <small>
            {next ? next.destinations[0]?.name : 'Sua próxima aventura começa com um plano'}
          </small>
        </div>
      </div>
      {next ? (
        <section className="next-trip">
          <img
            className="next-trip-image"
            src={covers[next.cover].url}
            alt={covers[next.cover].label}
          />
          <div className="next-trip-gradient" />
          <div className="next-trip-info">
            <span className="hero-tag">
              <span />
              SUA PRÓXIMA AVENTURA
            </span>
            <h2>{next.title}</h2>
            <div className="hero-meta">
              <span>
                <MapPin size={17} />
                {next.destinations.map((d) => d.name).join(' · ')}
              </span>
              <span>
                <CalendarDays size={17} />
                {dateLabel(next.startDate)} — {dateLabel(next.endDate)}
              </span>
            </div>
            <Link className="button lime" to={`/viagens/${next.id}`}>
              Explorar minha viagem
            </Link>
          </div>
          <div className="countdown">
            <Sun size={25} />
            <span>
              {daysUntil(next.startDate) <= 0 ? 'Aproveite cada momento' : 'CONTAGEM REGRESSIVA'}
            </span>
            <strong>
              {Math.max(daysUntil(next.startDate), 0).toString().padStart(2, '0')}
              <small>dias</small>
            </strong>
            <p>até a próxima história</p>
          </div>
        </section>
      ) : (
        <section className="welcome-banner">
          <CompassArt />
          <div>
            <p className="eyebrow">VAMOS COMEÇAR?</p>
            <h2>Há um mundo inteiro esperando por você.</h2>
            <p>Escolha um destino. A gente ajuda a organizar o resto.</p>
            <AddButton onClick={() => setCreate(true)}>Planejar minha primeira viagem</AddButton>
          </div>
        </section>
      )}
      <div className="dashboard-columns">
        <section>
          <div className="section-title">
            <div>
              <h2>Suas viagens</h2>
              <p>Planos que estão ganhando vida.</p>
            </div>
            <Link className="text-button" to="/viagens">
              Ver todas
            </Link>
          </div>
          {upcoming.length ? (
            <div className="trip-grid two">
              {upcoming.slice(0, 2).map((t) => (
                <TripCard key={t.id} trip={t} />
              ))}
            </div>
          ) : (
            <Empty action={<AddButton onClick={() => setCreate(true)} />} />
          )}
          <div className="section-title lower">
            <div>
              <h2>No seu radar</h2>
              <p>As próximas reservas para ficar de olho.</p>
            </div>
            <Link className="text-button" to="/reservas">
              Ver reservas
            </Link>
          </div>
          <div className="radar-list">
            {events.length ? (
              events.map((event) => (
                <Link
                  key={event.id}
                  to={`/viagens/${event.trip.id}?tab=reservas`}
                  className="radar-item"
                >
                  <span className="radar-icon">
                    <Ticket size={20} />
                  </span>
                  <div>
                    <strong>{event.title}</strong>
                    <small>
                      {event.trip.title} · {dateLabel(event.date)}
                    </small>
                  </div>
                  <span className="badge green">Registrada</span>
                </Link>
              ))
            ) : (
              <div className="radar-empty">
                <CheckCircle2 size={22} />
                <p>Nenhuma reserva próxima. Tudo no seu tempo.</p>
              </div>
            )}
          </div>
        </section>
        <aside className="dashboard-aside">
          <section className="panel finance-panel">
            <div className="section-title">
              <h2>Seu orçamento</h2>
              <Wallet size={18} className="muted" />
            </div>
            <p className="muted">Próximas viagens · {currency}</p>
            <FinanceChart trips={scoped} currency={currency} />
            <div className="available">
              <span>Saldo disponível</span>
              <strong className={budget - total < 0 ? 'negative' : ''}>
                {money(budget - total, currency)}
              </strong>
            </div>
            <Progress value={total} total={budget} />
            <Link to="/financas" className="button secondary full">
              Ver minhas finanças
            </Link>
          </section>
          <section className="travel-tip">
            <span className="tip-icon">
              <Sun size={22} />
            </span>
            <p className="eyebrow">VIAJE MAIS LEVE</p>
            <h3>Deixe espaço para o inesperado.</h3>
            <p>
              Um bom roteiro também tem tempo livre. Às vezes, o melhor da viagem não está nos
              planos.
            </p>
            <span className="tip-line" />
          </section>
        </aside>
      </div>
      {create && <TripForm onClose={() => setCreate(false)} />}
    </>
  );
}
function CompassArt() {
  return (
    <span className="welcome-art">
      <Plus size={30} />
      <Plane size={80} />
    </span>
  );
}
