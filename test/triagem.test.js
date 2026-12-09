import { test } from 'node:test';
import assert from 'node:assert/strict';
import { triarChamado, ErroTriagem } from '../src/services/triagemService.js';

const respostaValida = JSON.stringify({
  categoria: 'Acessos',
  prioridade: 'Media',
  resumo: 'Usuário esqueceu a senha',
  sugestao_primeiro_passo: 'Resetar a senha',
  justificativa_prioridade: 'Uma pessoa afetada',
});

test('não envia dados pessoais para a IA', async () => {
  let textoEnviado = '';
  const iaFalsa = async (mensagens) => {
    textoEnviado = mensagens.at(-1).texto;
    return { texto: respostaValida, tokensEntrada: 100, tokensSaida: 50 };
  };

  const r = await triarChamado('Esqueci a senha. CPF 123.456.789-00', { chamarIA: iaFalsa });

  assert.doesNotMatch(textoEnviado, /123\.456/);
  assert.match(textoEnviado, /\[CPF\]/);
  assert.deepEqual(r.meta.dados_pessoais_mascarados, { CPF: 1 });
});

test('pede correção quando a IA responde fora do formato', async () => {
  const respostas = ['isso não é JSON', respostaValida];
  let chamadas = 0;
  const iaFalsa = async () => ({ texto: respostas[chamadas++], tokensEntrada: 100, tokensSaida: 50 });

  const r = await triarChamado('Esqueci a senha', { chamarIA: iaFalsa });

  assert.equal(r.meta.tentativas, 2);
  assert.deepEqual(r.meta.tokens, { entrada: 200, saida: 100 }); // soma as duas tentativas
});

test('desiste após o limite de tentativas', async () => {
  const iaFalsa = async () => ({ texto: 'resposta inválida', tokensEntrada: 10, tokensSaida: 10 });
  await assert.rejects(triarChamado('Teste', { chamarIA: iaFalsa }), ErroTriagem);
});
