// ETAPA 3 — Validação da resposta
// A IA é probabilística: na maioria das vezes acerta o formato, mas não sempre.
// Em um sistema de verdade, nunca confiamos cegamente na saída. Conferimos antes de usar.

import { CATEGORIAS, PRIORIDADES } from '../prompts/triagemPrompt.js';

const CAMPOS_TEXTO = ['resumo', 'sugestao_primeiro_passo', 'justificativa_prioridade'];

/**
 * Recebe o texto devolvido pela IA e tenta transformar em um objeto válido.
 * Retorna { ok: true, dados } ou { ok: false, erro }.
 */
export function validarTriagem(textoResposta) {
  let dados;
  try {
    // Alguns modelos embrulham o JSON em ```json ... ```. Removemos isso antes de ler.
    const limpo = String(textoResposta).replace(/^```(?:json)?\s*|\s*```$/g, '').trim();
    dados = JSON.parse(limpo);
  } catch {
    return { ok: false, erro: 'A resposta não é um JSON válido.' };
  }

  if (typeof dados !== 'object' || dados === null || Array.isArray(dados)) {
    return { ok: false, erro: 'A resposta deveria ser um objeto JSON.' };
  }
  if (!CATEGORIAS.includes(dados.categoria)) {
    return { ok: false, erro: `Categoria inválida: "${dados.categoria}". Use uma de ${CATEGORIAS.join(', ')}.` };
  }
  if (!PRIORIDADES.includes(dados.prioridade)) {
    return { ok: false, erro: `Prioridade inválida: "${dados.prioridade}". Use uma de ${PRIORIDADES.join(', ')}.` };
  }
  for (const campo of CAMPOS_TEXTO) {
    if (typeof dados[campo] !== 'string' || !dados[campo].trim()) {
      return { ok: false, erro: `O campo "${campo}" está vazio ou ausente.` };
    }
  }

  // Devolvemos só os campos esperados (se a IA inventar campos extras, eles são descartados).
  return {
    ok: true,
    dados: {
      categoria: dados.categoria,
      prioridade: dados.prioridade,
      resumo: dados.resumo.trim(),
      sugestao_primeiro_passo: dados.sugestao_primeiro_passo.trim(),
      justificativa_prioridade: dados.justificativa_prioridade.trim(),
    },
  };
}
