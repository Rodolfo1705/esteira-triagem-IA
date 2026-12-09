// Ponto de entrada da API: define as rotas e sobe o servidor.
// Usamos o módulo http nativo do Node (sem Express) para não depender de nada instalado.

import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { config } from './config/config.js';
import * as triagemController from './controllers/triagemController.js';
import { responderJson } from './utils/http.js';

// Tabela de rotas: "MÉTODO caminho" → função do controller
const rotas = {
  'GET /health': triagemController.health,
  'POST /chamados/triagem': triagemController.triar,
};

export const servidor = http.createServer(async (req, res) => {
  const rota = rotas[`${req.method} ${req.url}`];
  if (!rota) return responderJson(res, 404, { erro: 'Rota não encontrada.' });

  try {
    await rota(req, res);
  } catch (erro) {
    console.error('[erro inesperado]', erro);
    responderJson(res, 500, { erro: 'Erro interno.' });
  }
});

// Só sobe o servidor quando o arquivo é executado diretamente (não nos testes).
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  servidor.listen(config.porta, () => {
    console.log(`API de triagem rodando em http://localhost:${config.porta}`);
    console.log(`Modo: ${config.modoMock ? 'MOCK (sem IA)' : `Gemini (${config.geminiModel})`}`);
  });
}
