// ETAPA 1 — Chamar a API de um LLM
// Uma IA na nuvem é, no fim das contas, uma API REST: mandamos um POST com o texto
// e recebemos a resposta e a contagem de tokens. Não usamos SDK para deixar isso visível.

import { config } from '../config/config.js';
import { INSTRUCAO_SISTEMA, SCHEMA_RESPOSTA } from '../prompts/triagemPrompt.js';

const URL_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Envia a conversa para o Gemini.
 * `mensagens` é uma lista de { papel: 'user' | 'model', texto }.
 * Retorna { texto, tokensEntrada, tokensSaida }.
 */
export async function chamarGemini(mensagens) {
  const corpo = {
    systemInstruction: { parts: [{ text: INSTRUCAO_SISTEMA }] },
    contents: mensagens.map((m) => ({ role: m.papel, parts: [{ text: m.texto }] })),
    generationConfig: {
      temperature: 0.2, // baixa = respostas mais consistentes (queremos classificar, não criar)
      responseMimeType: 'application/json',
      responseSchema: SCHEMA_RESPOSTA,
    },
  };

  // Retry com espera crescente para erro 429 (limite de requisições) e 5xx (instabilidade).
  for (let tentativa = 1; tentativa <= 3; tentativa++) {
    const resposta = await fetch(`${URL_BASE}/${config.geminiModel}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': config.geminiApiKey },
      body: JSON.stringify(corpo),
      signal: AbortSignal.timeout(30_000),
    });

    if (resposta.ok) {
      const dados = await resposta.json();
      const partes = dados.candidates?.[0]?.content?.parts ?? [];
      const texto = partes.filter((p) => !p.thought).map((p) => p.text ?? '').join('');
      return {
        texto,
        tokensEntrada: dados.usageMetadata?.promptTokenCount ?? 0,
        tokensSaida: dados.usageMetadata?.candidatesTokenCount ?? 0,
      };
    }

    const podeTentarDeNovo = resposta.status === 429 || resposta.status >= 500;
    if (!podeTentarDeNovo || tentativa === 3) {
      const detalhe = await resposta.text();
      throw new Error(`Erro ${resposta.status} da API Gemini: ${detalhe.slice(0, 300)}`);
    }
    await esperar(1000 * 2 ** (tentativa - 1)); // 1s, 2s
  }
}
