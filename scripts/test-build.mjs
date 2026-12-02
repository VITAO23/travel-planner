import assert from 'node:assert/strict';
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL ??= 'postgresql://postgres:postgres@localhost:5432/travel_test';
process.env.JWT_SECRET ??= 'build-smoke-test-secret-not-for-production';
const { app } = await import('../apps/api/dist/app.js');
const server = app.listen(0, '127.0.0.1');
await new Promise((resolve, reject) => {
  server.once('listening', resolve);
  server.once('error', reject);
});
try {
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
  console.info('Bundle da API executado com sucesso em Node.js.');
} finally {
  await new Promise((resolve) => server.close(resolve));
}
