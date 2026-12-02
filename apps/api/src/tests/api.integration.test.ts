import { beforeAll, afterAll, describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { randomUUID, createHash } from 'node:crypto';
vi.mock('../services/mail.service.js', () => ({
  mailService: { reset: vi.fn().mockResolvedValue(undefined) },
}));
import { mailService } from '../services/mail.service.js';
import { app } from '../app.js';
import { db } from '../config/database.js';
const owner = request.agent(app),
  stranger = request.agent(app);
const suffix = randomUUID();
const email = `owner-${suffix}@example.com`,
  otherEmail = `other-${suffix}@example.com`;
const password = 'A-secure-password-2027';
const csrf = { 'X-Requested-With': 'TravelPlanner' };
const tripInput = {
  title: 'Itália em janeiro',
  startDate: '2027-01-10',
  endDate: '2027-01-20',
  budget: 1500000,
  currency: 'BRL',
  destinations: ['Roma', 'Florença'],
};
let tripId = '',
  userId = '';
beforeAll(async () => {
  const a = await owner
    .post('/api/auth/register')
    .set(csrf)
    .send({ name: 'Maria', email, password });
  expect(a.status).toBe(201);
  userId = a.body.id;
  const b = await stranger
    .post('/api/auth/register')
    .set(csrf)
    .send({ name: 'João', email: otherEmail, password });
  expect(b.status).toBe(201);
}, 30000);
afterAll(async () => {
  await db.user.deleteMany({ where: { email: { in: [email, otherEmail] } } });
  await db.$disconnect();
});
describe('API + PostgreSQL real', () => {
  it('armazena somente hash e define cookie HttpOnly', async () => {
    const user = await db.user.findUniqueOrThrow({ where: { email } });
    expect(user.passwordHash).not.toBe(password);
    expect(user.passwordHash).toMatch(/^\$2/);
    const res = await owner.get('/api/auth/me');
    expect(res.body).toEqual({ id: userId, name: 'Maria', email });
    expect(res.body.passwordHash).toBeUndefined();
  });
  it('persiste viagem com destinos ordenados', async () => {
    const res = await owner.post('/api/trips').set(csrf).send(tripInput);
    expect(res.status).toBe(201);
    tripId = res.body.id;
    expect(res.body.destinations.map((d: { name: string }) => d.name)).toEqual([
      'Roma',
      'Florença',
    ]);
    expect((await owner.get('/api/trips')).body).toHaveLength(1);
  });
  it('isola listagem, leitura, edição, exclusão e criação de itens por proprietário', async () => {
    expect((await stranger.get('/api/trips')).body).toEqual([]);
    expect((await stranger.get(`/api/trips/${tripId}`)).status).toBe(404);
    expect((await stranger.put(`/api/trips/${tripId}`).set(csrf).send(tripInput)).status).toBe(404);
    expect((await stranger.delete(`/api/trips/${tripId}`).set(csrf)).status).toBe(404);
    expect(
      (
        await stranger
          .post(`/api/trips/${tripId}/expenses`)
          .set(csrf)
          .send({ title: 'Despesa', date: '2027-01-11', amount: 200 })
      ).status,
    ).toBe(404);
  });
  it('valida período e executa CRUD de atividades', async () => {
    const path = `/api/trips/${tripId}/activities`;
    const input = {
      title: 'Visitar o Coliseu',
      date: '2027-01-11',
      time: '10:00',
      amount: 10000,
      category: 'Passeios',
    };
    expect(
      (
        await owner
          .post(path)
          .set(csrf)
          .send({ ...input, date: '2027-01-30' })
      ).status,
    ).toBe(422);
    const created = await owner.post(path).set(csrf).send(input);
    expect(created.status).toBe(201);
    const id = created.body.id;
    expect(
      (
        await owner
          .put(`${path}/${id}`)
          .set(csrf)
          .send({ ...input, title: 'Coliseu e Fórum Romano' })
      ).body.title,
    ).toBe('Coliseu e Fórum Romano');
    expect((await stranger.delete(`${path}/${id}`).set(csrf)).status).toBe(404);
    expect((await owner.delete(`${path}/${id}`).set(csrf)).status).toBe(204);
  });
  it('mantém previsões e despesas separadas e bloqueia troca de moeda', async () => {
    const reservation = await owner.post(`/api/trips/${tripId}/reservations`).set(csrf).send({
      title: 'Hotel Roma',
      date: '2027-01-10',
      endDate: '2027-01-14',
      reservationType: 'Hospedagem',
      amount: 60000,
      category: 'Hospedagem',
    });
    expect(reservation.status).toBe(201);
    const expense = await owner
      .post(`/api/trips/${tripId}/expenses`)
      .set(csrf)
      .send({ title: 'Sinal do hotel', date: '2026-12-01', amount: 20000, category: 'Hospedagem' });
    expect(expense.status).toBe(201);
    expect(
      (
        await owner
          .put(`/api/trips/${tripId}`)
          .set(csrf)
          .send({ ...tripInput, currency: 'USD' })
      ).status,
    ).toBe(422);
    const items = (await owner.get(`/api/trips/${tripId}`)).body.items;
    expect(items).toHaveLength(2);
  });
  it('atualiza perfil sem aceitar atribuição de e-mail', async () => {
    expect(
      (await owner.patch('/api/auth/me').set(csrf).send({ name: 'Maria Silva' })).body.name,
    ).toBe('Maria Silva');
    expect(
      (
        await owner
          .patch('/api/auth/me')
          .set(csrf)
          .send({ name: 'Maria', email: 'new@example.com' })
      ).status,
    ).toBe(422);
  });
  it('remove dependências em cascata', async () => {
    expect((await owner.delete(`/api/trips/${tripId}`).set(csrf)).status).toBe(204);
    expect(await db.tripItem.count({ where: { tripId } })).toBe(0);
    expect(await db.destination.count({ where: { tripId } })).toBe(0);
  });
  it('revoga sessão no logout e rejeita reutilização de cookie', async () => {
    const login = await owner.post('/api/auth/login').set(csrf).send({ email, password });
    expect(login.status).toBe(200);
    const cookie = login.headers['set-cookie'];
    expect(String(cookie)).toContain('HttpOnly');
    expect(String(cookie)).toContain('SameSite=Lax');
    expect((await owner.post('/api/auth/logout').set(csrf)).status).toBe(204);
    expect((await request(app).get('/api/auth/me').set('Cookie', cookie)).status).toBe(401);
  });
  it('recupera senha com token hash, uso único e revogação de sessões', async () => {
    await owner.post('/api/auth/login').set(csrf).send({ email, password });
    const forgot = await owner.post('/api/auth/forgot-password').set(csrf).send({ email });
    expect(forgot.status).toBe(200);
    const token = vi.mocked(mailService.reset).mock.calls[0][1];
    const stored = await db.passwordReset.findFirstOrThrow({ where: { userId } });
    expect(stored.tokenHash).toBe(createHash('sha256').update(token).digest('hex'));
    const newPassword = 'new-secure-password-2027';
    expect(
      (
        await owner
          .post('/api/auth/reset-password')
          .set(csrf)
          .send({ token, password: newPassword })
      ).status,
    ).toBe(204);
    expect((await owner.get('/api/auth/me')).status).toBe(401);
    expect(
      (
        await owner
          .post('/api/auth/reset-password')
          .set(csrf)
          .send({ token, password: newPassword })
      ).status,
    ).toBe(400);
    expect((await owner.post('/api/auth/login').set(csrf).send({ email, password })).status).toBe(
      401,
    );
    expect(
      (await owner.post('/api/auth/login').set(csrf).send({ email, password: newPassword })).status,
    ).toBe(200);
  });
});
