import { useState } from 'react';
import {
  Pencil,
  Trash2,
  MapPin,
  Plane,
  Building2,
  TrainFront,
  Bus,
  Clock,
  Receipt,
  CalendarDays,
} from 'lucide-react';
import { money, dateLabel, type Trip, type Kind, type TripItem } from '@travel/shared';
import { useApp } from '../app-context';
import { Empty, Confirm, AddButton } from '../../components/ui';
import { ItemForm } from './item-form';
const typeIcon = { Hospedagem: Building2, Voo: Plane, Trem: TrainFront, Ônibus: Bus };
export function ItemList({ trip, kind, date }: { trip: Trip; kind: Kind; date?: string }) {
  const { deleteItem } = useApp();
  const [editing, setEditing] = useState<TripItem | true | null>(null),
    [deleting, setDeleting] = useState<TripItem | null>(null);
  const items = trip.items
    .filter((i) => i.kind === kind && (!date || i.date === date))
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
  const label = kind === 'activities' ? 'atividade' : kind === 'expenses' ? 'despesa' : 'reserva';
  return (
    <>
      <div className="section-title item-list-heading">
        <h3>
          {kind === 'activities'
            ? 'Seu dia, do seu jeito'
            : kind === 'expenses'
              ? 'Despesas registradas'
              : 'Suas reservas'}{' '}
          <span className="count-label">{items.length}</span>
        </h3>
        <AddButton onClick={() => setEditing(true)}>Adicionar {label}</AddButton>
      </div>
      {items.length ? (
        <div className={kind === 'activities' ? 'timeline' : 'entry-list'}>
          {items.map((i) => {
            const Icon =
              kind === 'reservations'
                ? typeIcon[i.reservationType ?? 'Hospedagem']
                : kind === 'expenses'
                  ? Receipt
                  : Clock;
            return (
              <article className="entry" key={i.id}>
                {kind === 'activities' && (
                  <div className="timeline-time">
                    {i.time}
                    <span />
                  </div>
                )}
                <div className="entry-content">
                  <span className="entry-icon">
                    <Icon size={20} />
                  </span>
                  <div className="entry-info">
                    <div className="entry-topline">
                      <span className="category-label">
                        {kind === 'reservations' ? i.reservationType : i.category}
                      </span>
                      {kind === 'activities' && !date && (
                        <span className="muted">{dateLabel(i.date)}</span>
                      )}
                    </div>
                    <h4>{i.title}</h4>
                    <div className="entry-meta">
                      {kind !== 'activities' && (
                        <span>
                          <CalendarDays size={13} />
                          {dateLabel(i.date)}
                          {i.endDate ? ` — ${dateLabel(i.endDate)}` : ''}
                          {kind === 'reservations' ? ` · ${i.time}` : ''}
                        </span>
                      )}
                      {i.location && (
                        <span>
                          <MapPin size={13} />
                          {i.location}
                        </span>
                      )}
                    </div>
                    {i.notes && <p className="entry-notes">{i.notes}</p>}
                  </div>
                  <div className="entry-end">
                    <strong>{money(i.amount, trip.currency)}</strong>
                    <span className="field-hint">{kind === 'expenses' ? 'Pago' : 'Previsto'}</span>
                    <div className="entry-actions">
                      <button
                        className="icon-button"
                        title="Editar"
                        aria-label={`Editar ${i.title}`}
                        onClick={() => setEditing(i)}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        className="icon-button"
                        title="Excluir"
                        aria-label={`Excluir ${i.title}`}
                        onClick={() => setDeleting(i)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <Empty
          title={`Nenhuma ${label} por aqui ainda`}
          text={
            kind === 'activities'
              ? 'Reserve um tempo para descobrir, experimentar e se surpreender.'
              : kind === 'expenses'
                ? 'Registre os pagamentos para acompanhar seu orçamento.'
                : 'Reúna passagens e hospedagens para ter tudo à mão.'
          }
        />
      )}{' '}
      {editing && (
        <ItemForm
          trip={trip}
          kind={kind}
          item={editing === true ? undefined : editing}
          onClose={() => setEditing(null)}
        />
      )}{' '}
      {deleting && (
        <Confirm
          title={`Excluir ${label}?`}
          text={`O registro “${deleting.title}” será removido. Essa ação não pode ser desfeita.`}
          onClose={() => setDeleting(null)}
          onConfirm={() => deleteItem(trip.id, kind, deleting.id)}
        />
      )}
    </>
  );
}
