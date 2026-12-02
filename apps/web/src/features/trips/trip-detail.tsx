import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { MapPin, CalendarDays, Pencil, Trash2, Map, Wallet, Ticket, Clock } from 'lucide-react';
import { money, spent, planned, daysUntil, dateLabel, type Trip } from '@travel/shared';
import { useApp } from '../app-context';
import { covers } from '../../lib/images';
import { Empty, Confirm, Progress } from '../../components/ui';
import { TripForm } from './trip-form';
import { ItemList } from '../items/item-list';
import { FinanceSummary } from '../finance/finance-summary';
export function Itinerary({ trip }: { trip: Trip }) {
  const [selected, setSelected] = useState(trip.startDate);
  const duration = daysUntil(trip.endDate, trip.startDate) + 1;
  const date = selected < trip.startDate || selected > trip.endDate ? trip.startDate : selected;
  const offset = daysUntil(date, trip.startDate);
  const startOffset = Math.floor(offset / 7) * 7;
  const days = Array.from({ length: Math.min(7, duration - startOffset) }, (_, i) => {
    const d = new Date(trip.startDate + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + startOffset + i);
    return d.toISOString().slice(0, 10);
  });
  function step(amount: number) {
    const d = new Date(date + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + amount);
    const next = d.toISOString().slice(0, 10);
    setSelected(next < trip.startDate ? trip.startDate : next > trip.endDate ? trip.endDate : next);
  }
  return (
    <>
      <div className="calendar-controls">
        <div>
          <h3>Um dia de cada vez.</h3>
          <p className="muted">{duration} dias para fazer valer a viagem.</p>
        </div>
        <label>
          Ir para a data
          <input
            type="date"
            value={date}
            min={trip.startDate}
            max={trip.endDate}
            onChange={(e) => {
              if (e.target.value) setSelected(e.target.value);
            }}
          />
        </label>
      </div>
      <div className="day-strip">
        {days.map((day, i) => (
          <button
            key={day}
            onClick={() => setSelected(day)}
            className={day === date ? 'selected' : ''}
          >
            <span>DIA {startOffset + i + 1}</span>
            <strong>{dateLabel(day)}</strong>
            <small>
              {new Intl.DateTimeFormat('pt-BR', { weekday: 'short', timeZone: 'UTC' }).format(
                new Date(day + 'T12:00:00Z'),
              )}
            </small>
            <i
              className={
                trip.items.some((item) => item.kind === 'activities' && item.date === day)
                  ? 'has-items'
                  : ''
              }
            />
          </button>
        ))}
      </div>
      {duration > 7 && (
        <div className="week-controls">
          <button className="text-button" disabled={offset < 7} onClick={() => step(-7)}>
            Semana anterior
          </button>
          <button
            className="text-button"
            disabled={startOffset + 7 >= duration}
            onClick={() => step(7)}
          >
            Próxima semana
          </button>
        </div>
      )}
      <ItemList trip={trip} kind="activities" date={date} />
    </>
  );
}
export function TripDetail() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { trips, deleteTrip } = useApp();
  const trip = trips.find((t) => t.id === id);
  const [editing, setEditing] = useState(false),
    [deleting, setDeleting] = useState(false);
  const tab = params.get('tab') ?? 'visao-geral';
  if (!trip)
    return (
      <Empty
        title="Viagem não encontrada"
        text="A viagem pode ter sido excluída ou não pertencer à sua conta."
        action={
          <Link className="button primary" to="/viagens">
            Ver minhas viagens
          </Link>
        }
      />
    );
  const tabs = [
    { id: 'visao-geral', name: 'Visão geral', icon: Map },
    { id: 'roteiro', name: 'Roteiro', icon: CalendarDays },
    { id: 'financas', name: 'Finanças', icon: Wallet },
    { id: 'reservas', name: 'Reservas', icon: Ticket },
  ];
  return (
    <>
      <div className="detail-topline">
        <Link to="/viagens" className="text-button">
          Minhas viagens
        </Link>
        <div>
          <button className="button secondary small" onClick={() => setEditing(true)}>
            <Pencil size={16} />
            Editar viagem
          </button>
          <button
            className="icon-button danger-text"
            aria-label="Excluir viagem"
            onClick={() => setDeleting(true)}
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
      <section className="detail-hero">
        <img src={covers[trip.cover].url} alt={covers[trip.cover].label} />
        <div className="detail-hero-overlay" />
        <div>
          <span className="hero-tag">SUA VIAGEM, DO SEU JEITO</span>
          <h1>{trip.title}</h1>
          <p>
            <MapPin size={17} />
            {trip.destinations.map((d) => d.name).join(' · ')}
          </p>
          <p>
            <CalendarDays size={17} />
            {dateLabel(trip.startDate)} — {dateLabel(trip.endDate)} de {trip.endDate.slice(0, 4)}
            <span>·</span>
            {daysUntil(trip.endDate, trip.startDate) + 1} dias
          </p>
        </div>
      </section>
      <div className="tabs detail-tabs">
        {tabs.map((t) => (
          <button
            key={t.id}
            className={tab === t.id ? 'active' : ''}
            onClick={() => setParams({ tab: t.id })}
          >
            <t.icon size={17} />
            {t.name}
          </button>
        ))}
      </div>
      {tab === 'roteiro' ? (
        <Itinerary key={trip.id} trip={trip} />
      ) : tab === 'financas' ? (
        <>
          <FinanceSummary trips={[trip]} currency={trip.currency} />
          <ItemList trip={trip} kind="expenses" />
        </>
      ) : tab === 'reservas' ? (
        <ItemList trip={trip} kind="reservations" />
      ) : (
        <div className="overview-grid">
          <div>
            <section className="panel">
              <h2>O caminho da sua viagem</h2>
              <p className="muted">Cada parada, uma nova descoberta.</p>
              <div className="destination-route">
                {trip.destinations.map((d, i) => (
                  <div key={d.id}>
                    <span>{i + 1}</span>
                    <div>
                      <small>DESTINO {i + 1}</small>
                      <h3>{d.name}</h3>
                    </div>
                    <MapPin size={20} />
                  </div>
                ))}
              </div>
            </section>
            <section className="panel notes-panel">
              <h3>Uma viagem com a sua cara</h3>
              <p>
                {trip.notes ||
                  'Ainda sem observações. Edite a viagem para guardar ideias e detalhes importantes.'}
              </p>
            </section>
          </div>
          <div>
            <section className="panel">
              <h3>Seu plano em números</h3>
              <dl className="detail-numbers">
                <div>
                  <dt>Orçamento total</dt>
                  <dd>{money(trip.budget, trip.currency)}</dd>
                </div>
                <div>
                  <dt>Custos previstos</dt>
                  <dd>{money(planned(trip), trip.currency)}</dd>
                </div>
                <div>
                  <dt>Despesas pagas</dt>
                  <dd>{money(spent(trip), trip.currency)}</dd>
                </div>
                <div>
                  <dt>Saldo disponível</dt>
                  <dd className={spent(trip) > trip.budget ? 'negative' : 'positive'}>
                    {money(trip.budget - spent(trip), trip.currency)}
                  </dd>
                </div>
              </dl>
              <Progress value={spent(trip)} total={trip.budget} />
              <button className="text-button" onClick={() => setParams({ tab: 'financas' })}>
                Acompanhar finanças
              </button>
            </section>
            <section className="panel quick-links">
              <h3>Vamos organizar?</h3>
              <button onClick={() => setParams({ tab: 'roteiro' })}>
                <Clock size={20} />
                <span>
                  <strong>Montar meu roteiro</strong>
                  <small>
                    {trip.items.filter((i) => i.kind === 'activities').length} atividades planejadas
                  </small>
                </span>
              </button>
              <button onClick={() => setParams({ tab: 'reservas' })}>
                <Ticket size={20} />
                <span>
                  <strong>Conferir reservas</strong>
                  <small>
                    {trip.items.filter((i) => i.kind === 'reservations').length} reservas
                    registradas
                  </small>
                </span>
              </button>
            </section>
          </div>
        </div>
      )}
      {editing && <TripForm trip={trip} onClose={() => setEditing(false)} />}{' '}
      {deleting && (
        <Confirm
          title="Excluir esta viagem?"
          text="A viagem, seus destinos, atividades, reservas e despesas serão excluídos permanentemente."
          onClose={() => setDeleting(false)}
          onConfirm={async () => {
            await deleteTrip(trip.id);
            navigate('/viagens');
          }}
        />
      )}
    </>
  );
}
