// ETAPA 4 — Proteção de dados (LGPD)
// Antes de mandar o texto para uma IA externa, trocamos dados pessoais por marcadores.
// A IA não precisa saber o CPF de ninguém para classificar um chamado.

const REGRAS = [
  // A ordem importa: CNPJ antes de CPF, e CPF antes de telefone (todos são sequências de dígitos).
  { tipo: 'CNPJ', regex: /\b\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}\b/g },
  { tipo: 'CPF', regex: /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g },
  { tipo: 'EMAIL', regex: /\b[\w.+-]+@[\w-]+\.[\w.-]+\b/g },
  { tipo: 'TELEFONE', regex: /(?:\+?55\s?)?\(?\b\d{2}\)?\s?9?\d{4}[-\s]?\d{4}\b/g },
];

/**
 * Substitui dados pessoais por marcadores como [CPF] e [EMAIL].
 * Retorna o texto limpo e um resumo de quantos dados de cada tipo foram removidos
 * (só a contagem; os dados em si nunca são guardados).
 */
export function mascararDadosPessoais(texto) {
  const encontrados = {};
  let limpo = texto;

  for (const { tipo, regex } of REGRAS) {
    limpo = limpo.replace(regex, () => {
      encontrados[tipo] = (encontrados[tipo] || 0) + 1;
      return `[${tipo}]`;
    });
  }

  return { texto: limpo, encontrados };
}
