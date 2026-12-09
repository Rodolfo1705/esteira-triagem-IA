// Configuração centralizada: tudo que muda entre ambientes vem de variáveis de ambiente.
// Assim a chave da API nunca fica escrita no código.

const chave = process.env.GEMINI_API_KEY?.trim() || '';

export const config = {
  geminiApiKey: chave,
  geminiModel: process.env.GEMINI_MODEL?.trim() || 'gemini-3.5-flash',
  // Sem chave, o projeto cai automaticamente no modo mock para continuar funcionando.
  modoMock: process.env.MODO_MOCK === 'true' || !chave,
  porta: Number(process.env.PORT) || 3000,
  precoEntradaPorMilhao: Number(process.env.PRECO_ENTRADA_USD_POR_MILHAO) || 0.75,
  precoSaidaPorMilhao: Number(process.env.PRECO_SAIDA_USD_POR_MILHAO) || 4.5,
  maxTentativas: 2,
  maxCaracteresChamado: 5000,
};
