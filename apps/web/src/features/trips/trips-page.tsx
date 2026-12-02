import { useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { today } from '@travel/shared';
import { useApp } from '../app-context';
import { PageHeading, AddButton, TripCard, Empty, ErrorBox } from '../../components/ui';
import { TripForm } from './trip-form';
export function TripsPage() {
  const { trips, error, refresh } = useApp();
  const [create, setCreate] = useState(false),
    [query, setQuery] = useState(''),
    [filter, setFilter] = useState('all'),
    [sort, setSort] = useState('date');
  const filtered = trips
    .filter(
      (t) =>
        (filter === 'all' ||
          (filter === 'upcoming' ? t.endDate >= today() : t.endDate < today())) &&
        `${t.title} ${t.destinations.map((d) => d.name).join(' ')}`
          .toLowerCase()
          .includes(query.toLowerCase()),
    )
    .sort((a, b) =>
      sort === 'name' ? a.title.localeCompare(b.title) : a.startDate.localeCompare(b.startDate),
    );
  return (
    <>
      <PageHeading
        eyebrow="DESTINOS QUE VIRAM HISTÓRIAS"
        title="Minhas viagens"
        description="Cada viagem é um novo capítulo. Organize os seus por aqui."
        action={<AddButton onClick={() => setCreate(true)} />}
      />
      {error && <ErrorBox message={error} retry={() => void refresh().catch(() => {})} />}
      <div className="toolbar">
        <div className="tabs" aria-label="Filtrar viagens">
          {[
            ['all', 'Todas'],
            ['upcoming', 'Próximas'],
            ['past', 'Concluídas'],
          ].map(([value, label]) => (
            <button
              className={filter === value ? 'active' : ''}
              key={value}
              onClick={() => setFilter(value)}
            >
              {label}
              {value === 'all' && <span>{trips.length}</span>}
            </button>
          ))}
        </div>
        <div className="toolbar-controls">
          <div className="search-input">
            <Search size={18} />
            <input
              placeholder="Buscar viagem ou destino"
              aria-label="Buscar viagem ou destino"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <label className="sort-select">
            <SlidersHorizontal size={16} />
            <select
              aria-label="Ordenar viagens"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="date">Por data</option>
              <option value="name">Por nome</option>
            </select>
          </label>
        </div>
      </div>
      {filtered.length ? (
        <div className="trip-grid">
          {filtered.map((t) => (
            <TripCard trip={t} key={t.id} />
          ))}
        </div>
      ) : (
        <Empty
          title={query ? 'Nenhuma viagem encontrada' : undefined}
          text={query ? 'Tente buscar por outro nome ou destino.' : undefined}
          action={!query && <AddButton onClick={() => setCreate(true)} />}
        />
      )}{' '}
      {create && <TripForm onClose={() => setCreate(false)} />}
    </>
  );
}
