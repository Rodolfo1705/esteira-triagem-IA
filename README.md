# Triagem de Chamados com IA

API REST que usa um LLM (Google Gemini) para fazer a **triagem automática de chamados de suporte de TI**: a partir do texto livre enviado pelo cliente, devolve categoria, prioridade, resumo e o primeiro passo sugerido para o técnico.

Prova de conceito pensada para service desks que atendem muitos clientes: menos tempo classificando manualmente e chamados críticos identificados na hora.

## Exemplo

**Requisição**

```http
POST /chamados/triagem
Content-Type: application/json

{ "texto": "A internet caiu no escritório inteiro e ninguém acessa o ERP. Meu e-mail é joao@empresa.com.br" }
```

**Resposta**

```json
{
  "triagem": {
    "categoria": "Infraestrutura",
    "prioridade": "Critica",
    "resumo": "Queda de internet em todo o escritório impede acesso ao ERP",
    "sugestao_primeiro_passo": "Verificar o link de internet e o equipamento de borda (roteador/firewall)",
    "justificativa_prioridade": "Empresa inteira sem acesso ao sistema principal"
  },
  "meta": {
    "modelo": "gemini-3.5-flash",
    "tentativas": 1,
    "dados_pessoais_mascarados": { "EMAIL": 1 },
    "tokens": { "entrada": 410, "saida": 85 },
    "custo_estimado_usd": 0.000690
  }
}
```

## Como funciona

```
texto do chamado
  → 1. mascaramento de dados pessoais (CPF, CNPJ, e-mail, telefone) — LGPD
  → 2. prompt com regras de negócio e formato de saída
  → 3. chamada ao LLM com saída estruturada (JSON Schema)
  → 4. validação da resposta; se inválida, a IA recebe o erro e corrige (até 2 tentativas)
  → 5. cálculo de tokens e custo estimado
  → resposta da API
```

## Decisões técnicas

- **Dados pessoais nunca saem do servidor.** São substituídos por marcadores (`[CPF]`, `[EMAIL]`) antes do envio ao provedor de IA.
- **A saída da IA não é confiável por padrão.** Além do JSON Schema enviado ao modelo, a resposta passa por validação própria (categorias e prioridades permitidas, campos obrigatórios, descarte de campos extras).
- **Autocorreção:** quando a resposta é inválida, o erro é devolvido ao modelo na mesma conversa para que ele corrija.
- **Temperatura baixa (0.2):** a tarefa é classificação, então priorizamos consistência.
- **Resiliência:** retry com backoff exponencial para erros 429 (rate limit) e 5xx.
- **Custo visível:** cada resposta traz tokens consumidos e custo estimado; o `npm run demo` projeta o custo mensal.
- **Sem dependências externas:** Node.js 22 puro (`fetch`, `node:http`, `node:test`).
- **Modo mock:** sem chave de API, um classificador por palavras-chave substitui a IA, permitindo rodar e testar offline.

## Como rodar

Pré-requisito: Node.js 22.9 ou superior.

```bash
cp .env.example .env        # e preencha GEMINI_API_KEY
npm run demo                # classifica os chamados de exemplo
npm start                   # sobe a API em http://localhost:3000
npm test                    # roda os testes (não precisa de chave)
```

Sem chave configurada, o projeto roda automaticamente em modo mock.

## Estrutura

Arquitetura em camadas, como em um backend tradicional:

```
src/
  server.js                       rotas e inicialização do servidor
  controllers/triagemController.js  HTTP: entrada, saída e status de resposta
  services/triagemService.js        orquestração do fluxo de triagem
  clients/geminiClient.js           chamada HTTP ao Gemini (com retry)
  clients/mockClient.js             classificador por palavras-chave (sem IA)
  prompts/triagemPrompt.js          instrução do sistema, categorias e JSON Schema
  validators/triagemValidator.js    validação da resposta da IA
  utils/lgpd.js                     mascaramento de dados pessoais
  utils/custo.js                    cálculo e projeção de custo
  utils/http.js                     auxiliares de requisição/resposta
  config/config.js                  variáveis de ambiente
  demo.js                           demonstração em linha de comando
test/                               testes unitários e de API (node:test)
exemplos/                           chamados de exemplo e requisições .http
```

## Próximos passos

- Usar o histórico de chamados resolvidos como exemplos no prompt (few-shot) ou via RAG.
- Integrar com uma ferramenta de service desk (webhook na abertura do chamado).
- Medir a acurácia comparando com a classificação feita por técnicos.
- Fila (ex.: RabbitMQ) para processar picos de chamados de forma assíncrona.

---

Desenvolvido por **Rodolfo Abrahão de Araújo**.
