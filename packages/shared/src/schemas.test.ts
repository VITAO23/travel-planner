import { describe, it, expect } from 'vitest';
import {
  tripSchema,
  itemSchema,
  registerSchema,
  daySchema,
  parseAmount,
  daysUntil,
  spent,
  planned,
  type Trip,
} from './index';
const trip = {
  title: 'Viagem de teste',
  startDate: '2027-01-10',
  endDate: '2027-01-15',
  budget: 150000,
  currency: 'BRL',
  destinations: ['Roma'],
};
describe('Contratos públicos', () => {
  it('normaliza nome e e-mail e rejeita campos extras', () => {
    const data = registerSchema.parse({
      name: '  Maria Silva ',
      email: 'MARIA@example.com ',
      password: 'uma-senha-segura',
    });
    expect(data.name).toBe('Maria Silva');
    expect(data.email).toBe('maria@example.com');
    expect(registerSchema.safeParse({ ...data, role: 'admin' }).success).toBe(false);
  });
  it('valida datas reais e ordem cronológica', () => {
    expect(daySchema.safeParse('2027-02-30').success).toBe(false);
    expect(daySchema.safeParse('2028-02-29').success).toBe(true);
    expect(tripSchema.safeParse({ ...trip, endDate: '2027-01-09' }).success).toBe(false);
  });
  it('exige destino e valores inteiros no limite do PostgreSQL', () => {
    expect(tripSchema.safeParse({ ...trip, destinations: [] }).success).toBe(false);
    for (const budget of [-1, 1.1, 2147483648])
      expect(tripSchema.safeParse({ ...trip, budget }).success).toBe(false);
    expect(tripSchema.safeParse(trip).success).toBe(true);
  });
  it('rejeita moedas não suportadas e injeção de proprietário', () => {
    expect(tripSchema.safeParse({ ...trip, currency: 'XYZ' }).success).toBe(false);
    expect(tripSchema.safeParse({ ...trip, userId: 'other' }).success).toBe(false);
  });
  it('valida horário e período de reserva', () => {
    const item = { title: 'Hotel central', date: '2027-01-10', amount: 10000 };
    expect(itemSchema.safeParse({ ...item, time: '25:00' }).success).toBe(false);
    expect(itemSchema.safeParse({ ...item, endDate: '2027-01-01' }).success).toBe(false);
  });
  it('rejeita senhas acima de 72 bytes UTF-8', () => {
    expect(
      registerSchema.safeParse({
        name: 'Maria',
        email: 'maria@example.com',
        password: 'á'.repeat(40),
      }).success,
    ).toBe(false);
  });
});
describe('Finanças e datas', () => {
  it('converte entrada monetária sem arredondamento binário', () => {
    expect(parseAmount('10.10')).toBe(1010);
    expect(parseAmount('0.29')).toBe(29);
    expect(parseAmount('10')).toBe(1000);
    expect(parseAmount('1.001')).toBeNaN();
    expect(parseAmount('1e5')).toBeNaN();
  });
  it('conta dias sem depender de horário de verão', () => {
    expect(daysUntil('2027-03-15', '2027-03-13')).toBe(2);
    expect(daysUntil('2027-01-01', '2027-01-02')).toBe(-1);
  });
  it('não duplica valores previstos no saldo realizado', () => {
    const t = {
      items: [
        { kind: 'activities', amount: 100 },
        { kind: 'reservations', amount: 300 },
        { kind: 'expenses', amount: 250 },
      ],
    } as Trip;
    expect(spent(t)).toBe(250);
    expect(planned(t)).toBe(400);
  });
});
