import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mascararDadosPessoais } from '../src/utils/lgpd.js';

test('mascara CPF, e-mail e telefone', () => {
  const { texto, encontrados } = mascararDadosPessoais(
    'CPF 123.456.789-00, e-mail joao@empresa.com.br, fone (19) 99876-5432'
  );
  assert.equal(texto, 'CPF [CPF], e-mail [EMAIL], fone [TELEFONE]');
  assert.deepEqual(encontrados, { CPF: 1, EMAIL: 1, TELEFONE: 1 });
});

test('mascara CNPJ sem confundir com CPF', () => {
  const { texto, encontrados } = mascararDadosPessoais('Empresa 12.345.678/0001-90');
  assert.equal(texto, 'Empresa [CNPJ]');
  assert.deepEqual(encontrados, { CNPJ: 1 });
});

test('não altera texto sem dados pessoais', () => {
  const { texto, encontrados } = mascararDadosPessoais('A impressora parou de funcionar');
  assert.equal(texto, 'A impressora parou de funcionar');
  assert.deepEqual(encontrados, {});
});
