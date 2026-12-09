// ETAPA 2 — Engenharia de prompt
// O prompt é a "especificação" que damos para a IA. Quanto mais claro, mais previsível a resposta.

export const CATEGORIAS = [
  'Infraestrutura',   // rede, Wi-Fi, servidores, impressoras
  'Seguranca',        // vírus, phishing, acesso indevido
  'Sistemas',         // ERP, folha, sistemas internos, erros de aplicação
  'Acessos',          // senha, permissão, criação de usuário
  'Microsoft365',     // e-mail, Teams, OneDrive
  'Hardware',         // computador, monitor, periféricos
  'Outros',
];

export const PRIORIDADES = ['Critica', 'Alta', 'Media', 'Baixa'];

// "System instruction": o papel e as regras fixas. Vai em toda chamada.
export const INSTRUCAO_SISTEMA = `Você é um analista de triagem de uma empresa de suporte de TI (service desk).
Sua tarefa é classificar chamados abertos por clientes.

Regras de prioridade:
- Critica: empresa ou setor inteiro parado, ou incidente de segurança em andamento.
- Alta: várias pessoas afetadas ou um processo importante parado (ex.: faturamento, folha).
- Media: uma pessoa afetada, mas existe alternativa para continuar trabalhando.
- Baixa: dúvidas, pedidos de melhoria ou problemas sem impacto no trabalho.

Responda SOMENTE com um JSON neste formato, sem texto antes ou depois:
{
  "categoria": um de ${JSON.stringify(CATEGORIAS)},
  "prioridade": um de ${JSON.stringify(PRIORIDADES)},
  "resumo": "resumo do problema em até 15 palavras",
  "sugestao_primeiro_passo": "primeira ação recomendada para o técnico",
  "justificativa_prioridade": "por que essa prioridade, em uma frase"
}

O texto pode conter marcadores como [CPF], [EMAIL] ou [TELEFONE]: são dados pessoais removidos de propósito. Ignore-os.`;

// Schema enviado à API: o Gemini usa isso para forçar a saída em JSON com esses campos.
export const SCHEMA_RESPOSTA = {
  type: 'OBJECT',
  properties: {
    categoria: { type: 'STRING', enum: CATEGORIAS },
    prioridade: { type: 'STRING', enum: PRIORIDADES },
    resumo: { type: 'STRING' },
    sugestao_primeiro_passo: { type: 'STRING' },
    justificativa_prioridade: { type: 'STRING' },
  },
  required: ['categoria', 'prioridade', 'resumo', 'sugestao_primeiro_passo', 'justificativa_prioridade'],
};

export function montarMensagemUsuario(textoChamado) {
  return `Chamado:\n"""\n${textoChamado}\n"""`;
}
