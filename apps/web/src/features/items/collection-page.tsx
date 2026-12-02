import { useState } from 'react';
import { Link } from 'react-router-dom';
import { type Kind } from '@travel/shared';
import { useApp } from '../app-context';
import { PageHeading, Empty } from '../../components/ui';
import { ItemList } from './item-list';
import { FinanceSummary } from '../finance/finance-summary';
import { Itinerary } from '../trips/trip-detail';
const labels = {
  activities: {
    title: 'Roteiro',
    eyebrow: 'CADA DIA, UMA DESCOBERTA',
    description: 'Encontre o ritmo da sua viagem. Um lugar, uma experiência, um dia de cada vez.',
  },
  expenses: {
    title: 'Finanças',
    eyebrow: 'MAIS EXPERIÊNCIAS, MENOS SURPRESAS',
    description: 'Acompanhe os gastos e faça cada plano caber no seu orçamento.',
  },
  reservations: {
    title: 'Reservas',
    eyebrow: 'TUDO PRONTO PARA EMBARCAR',
    description: 'Passagens e hospedagens organizadas. Para você só pensar em aproveitar.',
  },
};
export function CollectionPage({ kind }: { kind: Kind }) {
  const { trips } = useApp();
  const [selected, setSelected] = useState(''),
    [currency, setCurrency] = useState('BRL');
  const trip = trips.find((t) => t.id === selected) ?? trips[0];
  const label = labels[kind];
  return (
    <>
      <PageHeading {...label} />
      {!trips.length ? (
        <Empty
          title="O primeiro passo é escolher um destino"
          text="Crie uma viagem para começar a organizar seu roteiro, despesas e reservas."
          action={
            <Link className="button primary" to="/viagens">
              Planejar uma viagem
            </Link>
          }
        />
      ) : (
        <>
          <div className="collection-filter">
            <label>
              Viagem
              <select value={trip?.id ?? ''} onChange={(e) => setSelected(e.target.value)}>
                {trips.map((t) => (
                  <option value={t.id} key={t.id}>
                    {t.title} · {t.currency}
                  </option>
                ))}
              </select>
            </label>
            <Link to={`/viagens/${trip.id}`} className="text-button">
              Ver detalhes da viagem
            </Link>
          </div>
          {kind === 'expenses' ? (
            <>
              <FinanceSummary trips={[trip]} currency={trip.currency} />
              <ItemList key={trip.id} trip={trip} kind={kind} />
              <section className="all-finances">
                <div className="section-title">
                  <div>
                    <h2>Resumo de todas as viagens</h2>
                    <p>Valores agrupados por moeda, sem conversão cambial.</p>
                  </div>
                  <select
                    aria-label="Moeda do resumo global"
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                  >
                    {['BRL', 'USD', 'EUR', 'GBP'].map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <FinanceSummary
                  trips={trips.filter((t) => t.currency === currency)}
                  currency={currency}
                />
              </section>
            </>
          ) : kind === 'activities' ? (
            <Itinerary key={trip.id} trip={trip} />
          ) : (
            <ItemList key={trip.id} trip={trip} kind={kind} />
          )}
        </>
      )}
    </>
  );
}
