// Cliente falso: classifica por palavras-chave, sem IA.
// Mesma assinatura do geminiClient, então o service pode usar um ou outro sem saber a diferença.

import { INSTRUCAO_SISTEMA } from '../prompts/triagemPrompt.js';

/**
 * Modo mock: classifica por palavras-chave, sem IA.
 * Serve para rodar o projeto e os testes sem chave e sem internet.
 */
export async function chamarMock(mensagens) {
  const texto = mensagens.at(-1).texto.toLowerCase();
  const tem = (...palavras) => palavras.some((p) => texto.includes(p));

  let categoria = 'Outros';
  if (tem('vírus', 'virus', 'phishing', 'hacker', 'invadid', 'suspeito')) categoria = 'Seguranca';
  else if (tem('senha', 'acesso', 'permiss', 'usuário', 'usuario', 'login')) categoria = 'Acessos';
  else if (tem('outlook', 'teams', 'onedrive', 'e-mail', 'email')) categoria = 'Microsoft365';
  else if (tem('internet', 'rede', 'wi-fi', 'wifi', 'servidor', 'impressora')) categoria = 'Infraestrutura';
  else if (tem('sistema', 'erp', 'folha', 'erro')) categoria = 'Sistemas';
  else if (tem('mouse', 'teclado', 'monitor', 'notebook', 'computador')) categoria = 'Hardware';

  let prioridade = 'Media';
  if (tem('todos', 'parad', 'ninguém', 'ninguem', 'fora do ar', 'invadid')) prioridade = 'Critica';
  else if (tem('urgente', 'setor', 'faturamento', 'folha')) prioridade = 'Alta';
  else if (tem('dúvida', 'duvida', 'quando puder', 'melhoria')) prioridade = 'Baixa';

  const original = mensagens.at(-1).texto.replace(/^Chamado:\s*"""\s*|\s*"""$/g, '');
  return {
    texto: JSON.stringify({
      categoria,
      prioridade,
      resumo: original.split(/\s+/).slice(0, 15).join(' '),
      sugestao_primeiro_passo: 'Contatar o solicitante para confirmar o escopo do problema.',
      justificativa_prioridade: '[mock] Prioridade definida por palavras-chave, sem IA.',
    }),
    tokensEntrada: Math.ceil((INSTRUCAO_SISTEMA.length + texto.length) / 4),
    tokensSaida: 60,
  };
}
