// Demonstração rápida: roda a triagem em chamados de exemplo e mostra custo projetado.
// Uso: npm run demo

import { readFile } from 'node:fs/promises';
import { config } from './config/config.js';
import { triarChamado } from './services/triagemService.js';
import { projetarCustoMensalUsd } from './utils/custo.js';

const chamados = JSON.parse(await readFile(new URL('../exemplos/chamados.json', import.meta.url), 'utf8'));

console.log(`Modo: ${config.modoMock ? 'MOCK (sem IA)' : `Gemini (${config.geminiModel})`}\n`);

let custoTotal = 0;
for (const texto of chamados) {
  const { triagem, meta } = await triarChamado(texto);
  custoTotal += meta.custo_estimado_usd;
  console.log('Chamado:   ', texto);
  console.log('Categoria: ', triagem.categoria, '| Prioridade:', triagem.prioridade);
  console.log('Resumo:    ', triagem.resumo);
  console.log('1º passo:  ', triagem.sugestao_primeiro_passo);
  if (Object.keys(meta.dados_pessoais_mascarados).length) {
    console.log('LGPD:      ', 'mascarados', meta.dados_pessoais_mascarados);
  }
  console.log('Tokens:    ', meta.tokens, '| Custo: US$', meta.custo_estimado_usd);
  console.log('-'.repeat(70));
}

const custoMedio = custoTotal / chamados.length;
console.log(`Custo médio por chamado: US$ ${custoMedio.toFixed(6)}`);
console.log(`Projeção para 200 chamados/dia (22 dias): US$ ${projetarCustoMensalUsd(custoMedio, 200)} por mês`);
