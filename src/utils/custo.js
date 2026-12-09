// ETAPA 6 — Custo
// A IA cobra por token (pedaços de texto; em português, ~1 token a cada 3 ou 4 caracteres).
// Tokens de entrada (o que mandamos) e de saída (o que ela responde) têm preços diferentes.

import { config } from '../config/config.js';

export function calcularCustoUsd(tokensEntrada, tokensSaida) {
  const custo =
    (tokensEntrada / 1_000_000) * config.precoEntradaPorMilhao +
    (tokensSaida / 1_000_000) * config.precoSaidaPorMilhao;
  return Number(custo.toFixed(6));
}

/** Projeção simples: quanto custaria por mês um volume de chamados por dia. */
export function projetarCustoMensalUsd(custoPorChamado, chamadosPorDia, diasNoMes = 22) {
  return Number((custoPorChamado * chamadosPorDia * diasNoMes).toFixed(2));
}
