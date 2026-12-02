import { errorMessage } from '../../lib/errors';
import { useState, type FormEvent } from 'react';
import {
  categories,
  reservationTypes,
  parseAmount,
  today,
  type Trip,
  type TripItem,
  type Kind,
} from '@travel/shared';
import { Modal, ErrorBox } from '../../components/ui';
import { useApp } from '../app-context';
const labels = { activities: 'atividade', expenses: 'despesa', reservations: 'reserva' };
export function ItemForm({
  trip,
  kind,
  item,
  onClose,
}: {
  trip: Trip;
  kind: Kind;
  item?: TripItem;
  onClose: () => void;
}) {
  const { saveItem } = useApp();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      await saveItem(
        trip.id,
        kind,
        {
          title: String(f.get('title')),
          date: String(f.get('date')),
          time: String(f.get('time') || '09:00'),
          endDate: kind === 'reservations' ? String(f.get('endDate') || '') || null : null,
          location: String(f.get('location') || ''),
          notes: String(f.get('notes') || ''),
          amount: parseAmount(String(f.get('amount'))),
          category: String(f.get('category')) as TripItem['category'],
          reservationType:
            kind === 'reservations'
              ? (String(f.get('reservationType')) as TripItem['reservationType'])
              : null,
        },
        item?.id,
      );
      onClose();
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }
  return (
    <Modal
      title={`${item ? 'Editar' : 'Adicionar'} ${labels[kind]}`}
      onClose={() => {
        if (!busy) onClose();
      }}
    >
      <form className="form" onSubmit={submit}>
        <label>
          Nome
          <input
            name="title"
            required
            minLength={2}
            maxLength={100}
            defaultValue={item?.title}
            placeholder={kind === 'expenses' ? 'Ex.: Jantar no centro' : 'Ex.: Visita ao museu'}
            autoFocus
          />
        </label>
        {kind === 'reservations' && (
          <label>
            Tipo de reserva
            <select name="reservationType" defaultValue={item?.reservationType ?? 'Hospedagem'}>
              {reservationTypes.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
        )}
        <div className="form-grid">
          <label>
            Data
            <input
              type="date"
              name="date"
              required
              min={kind === 'expenses' ? undefined : trip.startDate}
              max={kind === 'expenses' ? undefined : trip.endDate}
              defaultValue={item?.date ?? (kind === 'expenses' ? today() : trip.startDate)}
            />
          </label>
          {kind !== 'expenses' ? (
            <label>
              Horário
              <input type="time" name="time" required defaultValue={item?.time ?? '09:00'} />
            </label>
          ) : (
            <label>
              Categoria
              <select name="category" defaultValue={item?.category ?? 'Outros'}>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
          )}
        </div>
        {kind === 'reservations' && (
          <label>
            Data de término (opcional)
            <input
              type="date"
              name="endDate"
              min={trip.startDate}
              max={trip.endDate}
              defaultValue={item?.endDate ?? ''}
            />
          </label>
        )}
        <div className="form-grid">
          <label>
            {kind === 'expenses' ? 'Valor pago' : 'Custo previsto'} ({trip.currency})
            <input
              name="amount"
              type="number"
              min="0"
              max="20000000"
              step="0.01"
              required
              defaultValue={item ? item.amount / 100 : 0}
            />
          </label>
          {kind !== 'expenses' && (
            <label>
              Categoria
              <select name="category" defaultValue={item?.category ?? 'Passeios'}>
                {categories.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
          )}
        </div>
        {kind !== 'expenses' && (
          <label>
            Local
            <input
              name="location"
              maxLength={200}
              defaultValue={item?.location}
              placeholder="Endereço, aeroporto ou ponto de encontro"
            />
          </label>
        )}
        <label>
          Observações
          <textarea
            name="notes"
            rows={3}
            maxLength={2000}
            defaultValue={item?.notes}
            placeholder="Detalhes que fazem a diferença"
          />
        </label>
        {kind === 'reservations' && (
          <p className="field-hint">
            Reservas registram custos previstos. Adicione uma despesa ao efetuar o pagamento.
          </p>
        )}
        {error && <ErrorBox message={error} />}
        <div className="form-actions">
          <button type="button" className="button secondary" onClick={onClose} disabled={busy}>
            Cancelar
          </button>
          <button className="button primary" disabled={busy}>
            {busy ? 'Salvando…' : 'Salvar registro'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
