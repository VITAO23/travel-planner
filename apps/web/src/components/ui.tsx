import { useEffect, useRef, useState, type ReactNode, type FormEvent } from 'react';
import { X, Plus, MapPin, CalendarDays, Compass, AlertCircle, LoaderCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { type Trip, money, spent, dateLabel, daysUntil, today } from '@travel/shared';
import { covers } from '../lib/images';
export function Loading() {
  return (
    <div className="loading" role="status">
      <LoaderCircle className="spin" size={28} />
      <span>Preparando sua próxima aventura…</span>
    </div>
  );
}
export function ErrorBox({ message, retry }: { message: string; retry?: () => void }) {
  return (
    <div className="error-box" role="alert">
      <AlertCircle size={20} />
      <span>{message}</span>
      {retry && (
        <button className="text-button" onClick={retry}>
          Tentar novamente
        </button>
      )}
    </div>
  );
}
export function Empty({
  title = 'Ainda há muito para explorar',
  text = 'Comece criando sua primeira viagem. O próximo destino espera por você.',
  action,
}: {
  title?: string;
  text?: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <Compass size={32} />
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}
export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}
export function AddButton({
  children = 'Nova viagem',
  onClick,
}: {
  children?: ReactNode;
  onClick: () => void;
}) {
  return (
    <button className="button primary" onClick={onClick}>
      <Plus size={18} />
      {children}
    </button>
  );
}
export function Progress({ value, total }: { value: number; total: number }) {
  const percent = total > 0 ? Math.round((value / total) * 100) : value > 0 ? 100 : 0;
  return (
    <div
      className={`progress ${value > total ? 'over' : ''}`}
      role="progressbar"
      aria-label="Orçamento utilizado"
      aria-valuenow={Math.min(percent, 100)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span style={{ width: `${Math.min(percent, 100)}%` }} />
    </div>
  );
}
export function TripCard({ trip }: { trip: Trip }) {
  const done = trip.endDate < today(),
    active = trip.startDate <= today() && !done;
  return (
    <Link to={`/viagens/${trip.id}`} className="trip-card">
      <div className="trip-image">
        <img src={covers[trip.cover].url} alt={covers[trip.cover].label} loading="lazy" />
        <span className={`badge ${done ? 'neutral' : 'light'}`}>
          {done ? 'Concluída' : active ? 'Em viagem' : `Em ${daysUntil(trip.startDate)} dias`}
        </span>
      </div>
      <div className="trip-card-body">
        <div className="muted icon-label">
          <MapPin size={14} />
          {trip.destinations.map((d) => d.name).join(' · ')}
        </div>
        <h3>{trip.title}</h3>
        <div className="icon-label muted">
          <CalendarDays size={15} />
          {dateLabel(trip.startDate)} — {dateLabel(trip.endDate)} de {trip.endDate.slice(0, 4)}
        </div>
        <div className="trip-budget">
          <span>Orçamento utilizado</span>
          <strong>
            {money(spent(trip), trip.currency)} <small>/ {money(trip.budget, trip.currency)}</small>
          </strong>
        </div>
        <Progress value={spent(trip)} total={trip.budget} />
      </div>
    </Link>
  );
}
export function Modal({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = ref.current;
    const previous = document.activeElement as HTMLElement | null;
    element?.showModal();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      element?.close();
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="modal"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const rect = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < rect.left ||
            e.clientX > rect.right ||
            e.clientY < rect.top ||
            e.clientY > rect.bottom
          )
            onClose();
        }
      }}
    >
      <div className="modal-header">
        <h2>{title}</h2>
        <button type="button" className="icon-button" aria-label="Fechar" onClick={onClose}>
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Confirm({
  title,
  text,
  onClose,
  onConfirm,
}: {
  title: string;
  text: string;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erro ao excluir');
      setBusy(false);
    }
  }
  return (
    <Modal
      title={title}
      onClose={() => {
        if (!busy) onClose();
      }}
    >
      <form onSubmit={submit}>
        <p className="muted">{text}</p>
        {error && <ErrorBox message={error} />}
        <div className="form-actions">
          <button type="button" className="button secondary" onClick={onClose} disabled={busy}>
            Cancelar
          </button>
          <button className="button danger" disabled={busy}>
            {busy ? 'Excluindo…' : 'Excluir'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
