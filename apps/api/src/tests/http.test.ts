import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../app.js';
describe('Fronteira HTTP', () => {
  it('expõe saúde sem divulgar informações internas', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });
  it('rejeita acesso sem sessão', async () => {
    const res = await request(app).get('/api/trips');
    expect(res.status).toBe(401);
    expect(res.headers['cache-control']).toBe('no-store');
  });
  it('rejeita JWT adulterado', async () => {
    expect((await request(app).get('/api/trips').set('Cookie', 'session=invalid')).status).toBe(
      401,
    );
  });
  it('protege mutações contra CSRF', async () => {
    expect((await request(app).post('/api/auth/login').send({})).status).toBe(403);
    expect(
      (
        await request(app)
          .post('/api/auth/login')
          .set('X-Requested-With', 'TravelPlanner')
          .set('Origin', 'https://evil.example')
          .send({})
      ).status,
    ).toBe(403);
  });
  it('valida entrada antes de acessar banco', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .set('X-Requested-With', 'TravelPlanner')
      .send({ name: 'X', email: 'no', password: 'weak' });
    expect(res.status).toBe(422);
    expect(res.body.issues.fieldErrors.email).toBeDefined();
  });
  it('trata JSON inválido sem retornar stack', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .set('X-Requested-With', 'TravelPlanner')
      .send('{bad json');
    expect(res.status).toBe(400);
    expect(res.body.stack).toBeUndefined();
  });
  it('documenta todas as entidades e o contrato de sessão', async () => {
    const res = await request(app).get('/api/openapi.json');
    expect(res.status).toBe(200);
    expect(res.body.paths['/trips/{id}/reservations/{itemId}'].delete).toBeDefined();
    expect(res.body.components.securitySchemes.session.name).toBe('session');
  });
});
