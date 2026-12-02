import { today, type Trip, type TripItem } from '@travel/shared';
const day = (offset: number) => {
  const d = new Date(today() + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
};
function item(
  tripId: string,
  kind: TripItem['kind'],
  title: string,
  date: string,
  amount: number,
  category: TripItem['category'],
  extra: Partial<TripItem> = {},
): TripItem {
  return {
    id: crypto.randomUUID(),
    tripId,
    kind,
    title,
    date,
    amount,
    category,
    time: '09:00',
    location: '',
    notes: '',
    ...extra,
  };
}
export function demoTrips(): Trip[] {
  const a = crypto.randomUUID(),
    b = crypto.randomUUID(),
    c = crypto.randomUUID();
  return [
    {
      id: a,
      title: 'Um verão na Itália',
      startDate: day(18),
      endDate: day(28),
      budget: 1800000,
      currency: 'BRL',
      cover: 'coast',
      notes: 'Dias leves, boa comida e um novo lugar para chamar de favorito.',
      createdAt: new Date().toISOString(),
      destinations: [
        { id: 'd1', name: 'Roma' },
        { id: 'd2', name: 'Positano' },
        { id: 'd3', name: 'Florença' },
      ],
      items: [
        item(a, 'activities', 'Café da manhã em Trastevere', day(18), 9000, 'Alimentação', {
          time: '08:30',
          location: 'Trastevere, Roma',
        }),
        item(a, 'activities', 'Uma tarde no Coliseu', day(18), 22000, 'Passeios', {
          time: '14:00',
          location: 'Piazza del Colosseo',
          notes: 'Levar documento e chegar com 20 minutos de antecedência.',
        }),
        item(a, 'activities', 'Pôr do sol no Gianicolo', day(18), 0, 'Passeios', {
          time: '18:30',
          location: 'Terrazza del Gianicolo',
        }),
        item(a, 'reservations', 'Voo São Paulo → Roma', day(18), 480000, 'Transporte', {
          reservationType: 'Voo',
          location: 'GRU → FCO',
          time: '19:40',
        }),
        item(a, 'reservations', 'Casa na Costa Amalfitana', day(22), 320000, 'Hospedagem', {
          reservationType: 'Hospedagem',
          endDate: day(26),
          location: 'Positano',
          time: '15:00',
        }),
        item(a, 'expenses', 'Passagem de ida e volta', day(-3), 480000, 'Transporte'),
        item(a, 'expenses', 'Sinal da hospedagem', day(-2), 160000, 'Hospedagem'),
        item(a, 'expenses', 'Ingressos e passeios', day(-1), 42000, 'Passeios'),
      ],
    },
    {
      id: b,
      title: 'Bonjour, Paris!',
      startDate: day(65),
      endDate: day(71),
      budget: 1200000,
      currency: 'BRL',
      cover: 'city',
      notes: 'Museus, cafés e caminhadas sem pressa.',
      createdAt: new Date().toISOString(),
      destinations: [{ id: 'd4', name: 'Paris' }],
      items: [item(b, 'expenses', 'Reserva do hotel', day(-1), 180000, 'Hospedagem')],
    },
    {
      id: c,
      title: 'Entre montanhas e memórias',
      startDate: day(-45),
      endDate: day(-40),
      budget: 500000,
      currency: 'BRL',
      cover: 'mountain',
      notes: 'Uma pausa para respirar.',
      createdAt: new Date().toISOString(),
      destinations: [{ id: 'd5', name: 'Bariloche' }],
      items: [item(c, 'expenses', 'Viagem concluída', day(-40), 395000, 'Outros')],
    },
  ];
}
