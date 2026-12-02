import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { categories, money, spent, type Trip } from '@travel/shared';
const colors = ['#1b5a55', '#8fb3a2', '#e6bc74', '#97b7ce', '#b4a7c9', '#d2d9dd'];
export function FinanceChart({ trips, currency }: { trips: Trip[]; currency: string }) {
  const data = categories
    .map((name, index) => ({
      name,
      value: trips
        .flatMap((t) => t.items)
        .filter((i) => i.kind === 'expenses' && i.category === name)
        .reduce((s, i) => s + i.amount, 0),
      color: colors[index],
    }))
    .filter((d) => d.value > 0);
  const total = trips.reduce((s, t) => s + spent(t), 0);
  return (
    <>
      <div
        className="donut"
        role="img"
        aria-label={`Gastos totais: ${money(total, currency)}. ${data.map((d) => `${d.name}: ${money(d.value, currency)}`).join('. ')}`}
      >
        <ResponsiveContainer width="100%" height={210}>
          <PieChart>
            <Pie
              data={data.length ? data : [{ name: 'Sem despesas', value: 1, color: '#eaf0ed' }]}
              dataKey="value"
              innerRadius={73}
              outerRadius={93}
              paddingAngle={data.length > 1 ? 4 : 0}
              cornerRadius={5}
              stroke="none"
              isAnimationActive={false}
            >
              {(data.length ? data : [{ color: '#eaf0ed' }]).map((d, i) => (
                <Cell key={i} fill={d.color} />
              ))}
            </Pie>
            {data.length > 0 && <Tooltip formatter={(value) => money(Number(value), currency)} />}
          </PieChart>
        </ResponsiveContainer>
        <div className="donut-center">
          <span>Total gasto</span>
          <strong>{money(total, currency)}</strong>
        </div>
      </div>
      <div className="chart-legend">
        {data.length ? (
          data.map((d) => (
            <div key={d.name}>
              <span>
                <i style={{ background: d.color }} />
                {d.name}
              </span>
              <strong>{money(d.value, currency)}</strong>
            </div>
          ))
        ) : (
          <p className="muted">Suas despesas aparecerão aqui.</p>
        )}
      </div>
    </>
  );
}
