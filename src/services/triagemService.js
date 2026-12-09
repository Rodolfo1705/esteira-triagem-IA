// O "orquestrador": junta todas as etapas em um fluxo só.
//
//   texto do chamado
//     → mascarar dados pessoais (LGPD)
//     → montar prompt
//     → chamar a IA
//     → validar a resposta (se inválida, pede para a IA corrigir, até 2 tentativas)
//     → calcular tokens e custo
//     → resultado

import { config } from '../config/config.js';
import { mascararDadosPessoais } from '../utils/lgpd.js';
import { montarMensagemUsuario } from '../prompts/triagemPrompt.js';
import { validarTriagem } from '../validators/triagemValidator.js';
import { calcularCustoUsd } from '../utils/custo.js';
import { chamarGemini } from '../clients/geminiClient.js';
import { chamarMock } from '../clients/mockClient.js';

export class ErroTriagem extends Error {}

export async function triarChamado(textoChamado, { chamarIA } = {}) {
  // Permite injetar outra função (usado nos testes); por padrão escolhe Gemini ou mock.
  const chamar = chamarIA ?? (config.modoMock ? chamarMock : chamarGemini);

  const { texto: textoSeguro, encontrados } = mascararDadosPessoais(textoChamado);
  const mensagens = [{ papel: 'user', texto: montarMensagemUsuario(textoSeguro) }];

  let tokensEntrada = 0;
  let tokensSaida = 0;
  let ultimoErro = '';

  for (let tentativa = 1; tentativa <= config.maxTentativas; tentativa++) {
    const resposta = await chamar(mensagens);
    tokensEntrada += resposta.tokensEntrada;
    tokensSaida += resposta.tokensSaida;

    const validacao = validarTriagem(resposta.texto);
    if (validacao.ok) {
      return {
        triagem: validacao.dados,
        meta: {
          modelo: config.modoMock ? 'mock' : config.geminiModel,
          tentativas: tentativa,
          dados_pessoais_mascarados: encontrados,
          tokens: { entrada: tokensEntrada, saida: tokensSaida },
          custo_estimado_usd: calcularCustoUsd(tokensEntrada, tokensSaida),
        },
      };
    }

    // Autocorreção: devolvemos para a IA a resposta errada e o motivo do erro.
    ultimoErro = validacao.erro;
    mensagens.push({ papel: 'model', texto: resposta.texto });
    mensagens.push({
      papel: 'user',
      texto: `Sua resposta foi rejeitada: ${validacao.erro} Responda novamente apenas com o JSON correto.`,
    });
  }

  throw new ErroTriagem(`A IA não devolveu uma resposta válida após ${config.maxTentativas} tentativas: ${ultimoErro}`);
}
