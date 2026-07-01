# mcp-server-br — Servidor MCP com ferramentas brasileiras

> POC da oportunidade **#4 "MCP servers verticais BR + marketplace"**. A aposta de maior potencial e janela aberta AGORA (a16z: lacunas em hosting/auth/gateway/registry). O construtor tem exatamente o perfil de infra/arquitetura que falta ao mercado.

## O que é
Um servidor **MCP** (Model Context Protocol — a "API dos agentes") que expõe **ferramentas de dados brasileiros** para qualquer cliente MCP (Claude Desktop, Cursor, Cline, etc.) via JSON-RPC sobre stdio.

### Ferramentas atuais
| Tool | O que faz | Fonte (API pública, grátis) |
|------|-----------|------------------------------|
| `buscar_cep` | Endereço a partir do CEP | ViaCEP (`viacep.com.br`) |
| `consultar_cnpj` | Dados cadastrais de empresa por CNPJ | BrasilAPI (`brasilapi.com.br`) |

## Como rodar (teste manual rápido)
```powershell
cd C:\1Repos\poc-ia-monetizacao\mcp-server-br
# teste direto pelo stdio (JSON-RPC):
node index.mjs
# cole no terminal:
{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2024-11-05","capabilities":{},"clientInfo":{"name":"test","version":"1.0"}}}
{"jsonrpc":"2.0","method":"notifications/initialized"}
{"jsonrpc":"2.0","id":2,"method":"tools/list"}
{"jsonrpc":"2.0","id":3,"method":"tools/call","params":{"name":"buscar_cep","arguments":{"cep":"01001000"}}}
{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"consultar_cnpj","arguments":{"cnpj":"00000000000191"}}}
```

## Como conectar num cliente MCP (ex.: Claude Desktop)
Adicione ao `claude_desktop_config.json`:
```json
{
  "mcpServers": {
    "brasil": {
      "command": "node",
      "args": ["C:\\1Repos\\poc-ia-monetizacao\\mcp-server-br\\index.mjs"]
    }
  }
}
```
Reinicie o cliente. Pergunte: *"qual o endereço do CEP 01001000?"* ou *"me dê os dados do CNPJ 00.000.000/0001-91"*.

## Por que vale dinheiro
- **White space real:** quase todos os MCP servers hoje são locais/single-player e gringos. Servers BR (TOTVS, Bling, Omie, Asaas, ReceitaWS, BrasilAPI) = nicho de mercado com pouca concorrência.
- **Modelo:** pay-per-use (chamadas de tool) ou assinatura de gateway/registry (estilo Stripe/RapidAPI).
- **Expansão natural:** adicionar `gerar_boleto` (Asaas), `emitir_nf` (Bling/Omie), `consultar_placa`, `cotar_dolar`, `rastrear_correios`. Cada um = um produto/endpoint.
- **Moat:** o ecossistema MCP cresce (97M downloads/mês do SDK, 10k+ servers). Quem constrói o stack BR primeiro locka integrações.

## Caminho para produto
1. **HOJE (POC):** tools read-only grátis (CEP, CNPJ) pra validar a conexão MCP.
2. **Curto prazo:** adicionar tools de write (gerar cobrança Asaas, emitir NF) — onde mora o valor cobrável.
3. **Médio prazo:** empacotar como **gateway MCP multi-tenant** com auth/observabilidade/billing — a lacuna explícita que a a16z aponta.

## Observações
- Sem dependências (Node >= 18, fetch global).
- As APIs (ViaCEP, BrasilAPI) são públicas e têm rate-limit — para produção, adicionar cache + chave/autenticação próprias.
