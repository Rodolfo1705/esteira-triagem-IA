// Funções auxiliares de HTTP, reaproveitáveis por qualquer controller.

export function responderJson(res, status, corpo) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(corpo, null, 2));
}

export async function lerCorpoJson(req) {
  let bruto = '';
  for await (const pedaco of req) {
    bruto += pedaco;
    if (bruto.length > 100_000) throw new Error('Corpo da requisição grande demais.');
  }
  return JSON.parse(bruto || '{}');
}
