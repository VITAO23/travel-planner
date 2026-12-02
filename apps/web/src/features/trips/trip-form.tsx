import { errorMessage } from '../../lib/errors';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { currencies, parseAmount, today, type Trip } from '@travel/shared';
import { Modal, ErrorBox } from '../../components/ui';
import { useApp } from '../app-context';
import { covers } from '../../lib/images';
export function TripForm({ trip, onClose }: { trip?: Trip; onClose: () => void }) {
  const { saveTrip } = useApp(),
    navigate = useNavigate();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [cover, setCover] = useState<Trip['cover']>(trip?.cover ?? 'coast');
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      const id = await saveTrip(
        {
          title: String(f.get('title')),
          startDate: String(f.get('startDate')),
          endDate: String(f.get('endDate')),
          currency: String(f.get('currency')) as Trip['currency'],
          budget: parseAmount(String(f.get('budget'))),
          destinations: String(f.get('destinations'))
            .split(',')
            .map((v) => v.trim())
            .filter(Boolean),
          notes: String(f.get('notes')),
          cover,
        },
        trip?.id,
      );
      onClose();
      navigate(`/viagens/${id}`);
    } catch (e) {
      setError(errorMessage(e));
      setBusy(false);
    }
  }
  return (
    <Modal
      title={trip ? 'Editar viagem' : 'Onde começa sua próxima história?'}
      onClose={() => {
        if (!busy) onClose();
      }}
    >
      <form onSubmit={submit} className="form">
        <p className="muted">Os grandes momentos começam com um pequeno plano.</p>
        <label>
          Nome da viagem
          <input
            name="title"
            required
            minLength={2}
            maxLength={100}
            placeholder="Ex.: Um verão na Itália"
            defaultValue={trip?.title}
            autoFocus
          />
        </label>
        <label>
          Destinos <span className="field-hint">Separe os destinos por vírgulas</span>
          <input
            name="destinations"
            required
            maxLength={1500}
            placeholder="Roma, Positano, Florença"
            defaultValue={trip?.destinations.map((d) => d.name).join(', ')}
          />
        </label>
        <div className="form-grid">
          <label>
            Data de ida
            <input
              type="date"
              name="startDate"
              required
              defaultValue={trip?.startDate ?? today()}
            />
          </label>
          <label>
            Data de volta
            <input type="date" name="endDate" required defaultValue={trip?.endDate ?? today()} />
          </label>
        </div>
        <div className="form-grid">
          <label>
            Orçamento total
            <input
              type="number"
              name="budget"
              required
              min="0"
              max="20000000"
              step="0.01"
              placeholder="0,00"
              defaultValue={trip ? trip.budget / 100 : undefined}
            />
          </label>
          <label>
            Moeda
            <select name="currency" defaultValue={trip?.currency ?? 'BRL'}>
              {currencies.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
        <fieldset>
          <legend>Capa da viagem</legend>
          <div className="cover-options">
            {Object.entries(covers).map(([key, image]) => (
              <button
                type="button"
                key={key}
                aria-label={image.label}
                aria-pressed={cover === key}
                className={cover === key ? 'selected' : ''}
                onClick={() => setCover(key as Trip['cover'])}
              >
                <img src={image.url} alt="" />
              </button>
            ))}
          </div>
        </fieldset>
        <label>
          Observações
          <textarea
            name="notes"
            rows={3}
            maxLength={2000}
            placeholder="O que você não quer esquecer?"
            defaultValue={trip?.notes}
          />
        </label>
        {error && <ErrorBox message={error} />}
        <div className="form-actions">
          <button type="button" className="button secondary" onClick={onClose} disabled={busy}>
            Cancelar
          </button>
          <button className="button primary" disabled={busy}>
            {busy ? 'Salvando…' : trip ? 'Salvar alterações' : 'Criar viagem'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
