import { z } from 'zod';
z.config(z.locales.pt());
export const currencies = ['BRL', 'USD', 'EUR', 'GBP'] as const;
export const categories = [
  'Hospedagem',
  'Transporte',
  'Alimentação',
  'Passeios',
  'Compras',
  'Outros',
] as const;
export const reservationTypes = ['Hospedagem', 'Voo', 'Trem', 'Ônibus'] as const;
export const daySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida')
  .refine(
    (v) => !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v,
    'Data inválida',
  );
export const moneySchema = z.number().int().min(0).max(2_000_000_000);
const name = z.string().trim().min(2, 'Informe pelo menos 2 caracteres').max(100);
export const emailSchema = z
  .string()
  .trim()
  .email('E-mail inválido')
  .max(254)
  .transform((v) => v.toLowerCase());
export const passwordSchema = z
  .string()
  .min(10, 'Use pelo menos 10 caracteres')
  .max(72)
  .refine((v) => new TextEncoder().encode(v).length <= 72, 'Senha deve ter até 72 bytes');
export const registerSchema = z
  .object({ name, email: emailSchema, password: passwordSchema })
  .strict();
export const loginSchema = z
  .object({ email: emailSchema, password: z.string().min(1).max(200) })
  .strict();
export const profileSchema = z.object({ name }).strict();
export const forgotSchema = z.object({ email: emailSchema }).strict();
export const resetSchema = z
  .object({ token: z.string().regex(/^[a-f0-9]{64}$/), password: passwordSchema })
  .strict();
export const tripSchema = z
  .object({
    title: name,
    startDate: daySchema,
    endDate: daySchema,
    budget: moneySchema,
    currency: z.enum(currencies),
    destinations: z.array(z.string().trim().min(2).max(100)).min(1).max(20),
    notes: z.string().max(2000).default(''),
    cover: z.enum(['coast', 'city', 'mountain', 'tropical']).default('coast'),
  })
  .strict()
  .refine((v) => v.endDate >= v.startDate, {
    message: 'O término deve ser igual ou posterior ao início',
    path: ['endDate'],
  });
export const itemSchema = z
  .object({
    title: name,
    date: daySchema,
    time: z
      .string()
      .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
      .default('09:00'),
    endDate: daySchema.optional().nullable(),
    location: z.string().max(200).default(''),
    notes: z.string().max(2000).default(''),
    amount: moneySchema,
    category: z.enum(categories).default('Outros'),
    reservationType: z.enum(reservationTypes).optional().nullable(),
  })
  .strict()
  .refine((v) => !v.endDate || v.endDate >= v.date, {
    message: 'O término deve ser igual ou posterior ao início',
    path: ['endDate'],
  });
export type TripInput = z.infer<typeof tripSchema>;
export type ItemInput = z.infer<typeof itemSchema>;
export type Kind = 'activities' | 'expenses' | 'reservations';
export type User = { id: string; name: string; email: string };
export type TripItem = ItemInput & { id: string; tripId: string; kind: Kind };
export type Trip = Omit<TripInput, 'destinations'> & {
  id: string;
  destinations: { id: string; name: string }[];
  items: TripItem[];
  createdAt: string;
};
export function spent(trip: Trip) {
  return trip.items.filter((i) => i.kind === 'expenses').reduce((s, i) => s + i.amount, 0);
}
export function planned(trip: Trip) {
  return trip.items
    .filter((i) => i.kind === 'activities' || i.kind === 'reservations')
    .reduce((s, i) => s + i.amount, 0);
}
export function money(cents: number, currency: string = 'BRL') {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}
export function dateLabel(value: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(value.slice(0, 10) + 'T12:00:00Z'));
}
export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function daysUntil(value: string, base = today()) {
  return Math.ceil((Date.parse(value.slice(0, 10)) - Date.parse(base)) / 86400000);
}
export function parseAmount(value: string) {
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return NaN;
  const [whole, frac = ''] = value.split('.');
  return Number(whole) * 100 + Number(frac.padEnd(2, '0'));
}
