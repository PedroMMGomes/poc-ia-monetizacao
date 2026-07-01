<p align="center">
  <img src="docs/readme-hero.png" alt="POCs de IA para Monetizar" width="100%">
</p>

<h1 align="center">💸 POCs — Oportunidades de IA para Monetizar</h1>
<p align="center"><strong>3 provas de conceito reais e executáveis das melhores oportunidades de mercado.</strong></p>

<p align="center">
  <img alt="POCs" src="https://img.shields.io/badge/POCs-3-22D3EE?style=flat-square">
  <img alt="stack" src="https://img.shields.io/badge/stack-Node.js-339933?logo=node.js&logoColor=white&style=flat-square">
  <img alt="deps" src="https://img.shields.io/badge/dependências-zero-success?style=flat-square">
  <img alt="foco" src="https://img.shields.io/badge/foco-mercado%20BR-F59E0B?style=flat-square">
  <img alt="idioma" src="https://img.shields.io/badge/idioma-PT--BR-0B1E2D?style=flat-square">
</p>

> 3 provas de conceito **reais e executáveis** das melhores oportunidades identificadas na pesquisa de mercado.
> Construído por um Tech Lead/Product Builder. Roda com a `OPENAI_API_KEY` já configurada no ambiente.

## O que tem aqui

| POC | Oportunidade | O que demonstra | Como rodar |
|-----|--------------|-----------------|------------|
| **[eval-runner](./eval-runner/)** | #5 Eval-Driven Dev as a Service (US$2k–8k/mês retainer) | Golden dataset + LLM-judge + score-delta no "PR" — o CI/CD de IA | `cd eval-runner && node run.mjs --demo` |
| **[mcp-server-br](./mcp-server-br/)** | #4 MCP servers verticais BR (white space, janela AGORA) | Servidor MCP (JSON-RPC stdio) com tools BR: CEP + CNPJ | `cd mcp-server-br && node index.mjs` (conectar via cliente MCP) |
| **[whatsapp-quote-agent](./whatsapp-quote-agent/)** | #7 Agente de cotação/despacho p/ prestadores locais BR | Agente que qualifica pedido, gera orçamento e agenda | `cd whatsapp-quote-agent && node agent.mjs` |

Cada pasta tem seu `README.md` com contexto de negócio, modelo de cobrança e instruções.

## Pré-requisitos
- Node >= 18 (testado em v22).
- `OPENAI_API_KEY` definida no ambiente (já está). Só o eval-runner e whatsapp-quote-agent usam; o mcp-server-br não precisa de chave.

```powershell
# conferir
echo $env:OPENAI_API_KEY
```

## Estratégia de monetização (sequência recomendada)

1. **Curto prazo (0–3m):** usar **eval-runner** como núcleo de uma "productized service" de Eval-Driven Dev — retainer US$2k–8k/mês por cliente. Menor capital, alavancagem máxima da skill existente.
2. **Médio (3–9m):** **whatsapp-quote-agent** → produto SaaS para prestadores locais (R$300–1.500/mês). Vantagem de canal (WhatsApp) que concorrentes gringos não têm.
3. **Estratégico (9–18m):** **mcp-server-br** → expandir para gateway/marketplace de MCP BR (TOTVS, Bling, Omie, Asaas). Maior potencial, janela aberta agora.

Veja `RELATORIO-OPORTUNIDADES.md` para o dossiê completo das 11 oportunidades (com fontes, saturação, esforço e receita estimada).
