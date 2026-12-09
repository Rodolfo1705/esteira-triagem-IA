// CONTROLLER — cuida só do HTTP: lê a requisição, valida a entrada, chama o service
// e transforma o resultado (ou o erro) em resposta com o status certo.
// Nenhuma regra de negócio mora aqui.

import { config } from '../config/config.js';
import { triarChamado, ErroTriagem } from '../services/triagemService.js';
import { lerCorpoJson, responderJson } from '../utils/http.js';

export function health(req, res) {
  return responderJson(res, 200, { status: 'ok', modo: config.modoMock ? 'mock' : 'gemini' });
}

export async function triar(req, res) {
  let corpo;
  try {
    corpo = await lerCorpoJson(req);
  } catch {
    return responderJson(res, 400, { erro: 'Envie um JSON válido no corpo da requisição.' });
  }

  const texto = typeof corpo.texto === 'string' ? corpo.texto.trim() : '';
  if (!texto) {
    return responderJson(res, 400, { erro: 'O campo "texto" é obrigatório.' });
  }
  if (texto.length > config.maxCaracteresChamado) {
    return responderJson(res, 400, { erro: `O texto deve ter no máximo ${config.maxCaracteresChamado} caracteres.` });
  }

  try {
    const resultado = await triarChamado(texto);
    return responderJson(res, 200, resultado);
  } catch (erro) {
    console.error('[erro]', erro.message);
    // 422: a IA respondeu, mas nada válido. 502: falha ao falar com o provedor de IA.
    const status = erro instanceof ErroTriagem ? 422 : 502;
    return responderJson(res, status, { erro: erro.message });
  }
}
