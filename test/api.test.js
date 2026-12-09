import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

process.env.MODO_MOCK = 'true'; // os testes de API nunca chamam a IA de verdade
const { servidor } = await import('../src/server.js');

let base;
before(() => new Promise((ok) => servidor.listen(0, () => {
  base = `http://localhost:${servidor.address().port}`;
  ok();
})));
after(() => servidor.close());

test('GET /health responde ok', async () => {
  const r = await fetch(`${base}/health`);
  assert.equal(r.status, 200);
  assert.equal((await r.json()).status, 'ok');
});

test('POST /chamados/triagem classifica um chamado', async () => {
  const r = await fetch(`${base}/chamados/triagem`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ texto: 'A internet caiu e todos estão parados' }),
  });
  const corpo = await r.json();
  assert.equal(r.status, 200);
  assert.equal(corpo.triagem.categoria, 'Infraestrutura');
  assert.equal(corpo.triagem.prioridade, 'Critica');
});

test('POST sem texto devolve 400', async () => {
  const r = await fetch(`${base}/chamados/triagem`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.equal(r.status, 400);
});
