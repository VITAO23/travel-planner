import { money, spent, planned, type Trip } from '@travel/shared';
import { Progress } from '../../components/ui';
import { FinanceChart } from './finance-chart';
export function FinanceSummary({ trips, currency }: { trips: Trip[]; currency: string }) {
  const total = trips.reduce((s, t) => s + spent(t), 0),
    budget = trips.reduce((s, t) => s + t.budget, 0),
    forecast = trips.reduce((s, t) => s + planned(t), 0);
  return (
    <div className="finance-layout">
      <div className="panel">
        <h3>Orçamento em perspectiva</h3>
        <p className="muted">
          Valores em {currency}. Custos previstos não são somados às despesas pagas.
        </p>
        <div className="money-grid">
          <div>
            <span>Orçamento total</span>
            <strong>{money(budget, currency)}</strong>
          </div>
          <div>
            <span>Custos previstos</span>
            <strong>{money(forecast, currency)}</strong>
          </div>
          <div>
            <span>Total realizado</span>
            <strong>{money(total, currency)}</strong>
          </div>
          <div>
            <span>Saldo disponível</span>
            <strong className={budget - total < 0 ? 'negative' : 'positive'}>
              {money(budget - total, currency)}
            </strong>
          </div>
        </div>
        <Progress value={total} total={budget} />
        <p className="field-hint">
          {total > budget
            ? 'Você ultrapassou o orçamento. Revise os próximos gastos.'
            : `${budget ? Math.round((total / budget) * 100) : 0}% do orçamento utilizado`}
        </p>
      </div>
      <div className="panel">
        <h3>Gastos por categoria</h3>
        <FinanceChart trips={trips} currency={currency} />
      </div>
    </div>
  );
}
