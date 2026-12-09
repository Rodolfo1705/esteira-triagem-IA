import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validarTriagem } from '../src/validators/triagemValidator.js';

const valida = {
  categoria: 'Infraestrutura',
  prioridade: 'Alta',
  resumo: 'Internet fora do ar',
  sugestao_primeiro_passo: 'Verificar o link',
  justificativa_prioridade: 'Setor parado',
};

test('aceita resposta válida', () => {
  const r = validarTriagem(JSON.stringify(valida));
  assert.equal(r.ok, true);
  assert.equal(r.dados.categoria, 'Infraestrutura');
});

test('aceita JSON dentro de bloco ```json', () => {
  const r = validarTriagem('```json\n' + JSON.stringify(valida) + '\n```');
  assert.equal(r.ok, true);
});

test('rejeita texto que não é JSON', () => {
  const r = validarTriagem('Claro! A categoria é Infraestrutura.');
  assert.equal(r.ok, false);
});

test('rejeita categoria fora da lista', () => {
  const r = validarTriagem(JSON.stringify({ ...valida, categoria: 'Rede' }));
  assert.equal(r.ok, false);
  assert.match(r.erro, /Categoria inválida/);
});

test('descarta campos extras inventados pela IA', () => {
  const r = validarTriagem(JSON.stringify({ ...valida, extra: 'x' }));
  assert.equal(r.ok, true);
  assert.equal('extra' in r.dados, false);
});
