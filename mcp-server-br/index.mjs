#!/usr/bin/env node
// mcp-server-br — servidor MCP (JSON-RPC sobre stdio) com tools brasileiras.
// Implementa o protocolo MCP básico: initialize, notifications/initialized,
// tools/list, tools/call. Sem dependências. Node >= 18.
import { createInterface } from "node:readline";

const PROTOCOL_VERSION = "2024-11-05";
const SERVER_INFO = { name: "mcp-server-br", version: "0.1.0" };

const TOOLS = [
  {
    name: "buscar_cep",
    description: "Busca o endereço completo (logradouro, bairro, cidade, UF, DDD) a partir de um CEP brasileiro (8 dígitos, só números).",
    inputSchema: {
      type: "object",
      properties: { cep: { type: "string", description: "CEP com 8 dígitos, ex: 01001000" } },
      required: ["cep"],
    },
  },
  {
    name: "consultar_cnpj",
    description: "Consulta dados cadastrais públicos de uma empresa (razão social, nome fantasia, endereço, situação, porte, CNAEs) a partir do CNPJ (14 dígitos, só números).",
    inputSchema: {
      type: "object",
      properties: { cnpj: { type: "string", description: "CNPJ com 14 dígitos, ex: 00000000000191" } },
      required: ["cnpj"],
    },
  },
];

// --- handlers das tools ---
async function buscar_cep({ cep }) {
  const clean = String(cep).replace(/\D/g, "");
  if (clean.length !== 8) return err("CEP deve ter 8 dígitos numéricos.");
  const r = await fetch(`https://viacep.com.br/ws/${clean}/json/`);
  const j = await r.json();
  if (j.erro) return err("CEP não encontrado.");
  return ok(j);
}

async function consultar_cnpj({ cnpj }) {
  const clean = String(cnpj).replace(/\D/g, "");
  if (clean.length !== 14) return err("CNPJ deve ter 14 dígitos numéricos.");
  const r = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${clean}`, {
    headers: { "User-Agent": "mcp-server-br/0.1.0 (poc)" },
  });
  if (r.status === 404) return err("CNPJ não encontrado.");
  if (!r.ok) return err(`BrasilAPI HTTP ${r.status}.`);
  const j = await r.json();
  return ok(j);
}

const HANDLERS = { buscar_cep, consultar_cnpj };

function ok(data) { return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] }; }
function err(msg) { return { content: [{ type: "text", text: `Erro: ${msg}` }], isError: true }; }

// --- JSON-RPC dispatch ---
async function handle(msg) {
  const { id, method, params } = msg;
  // notificações (sem id) não recebem resposta
  if (id === undefined || id === null) {
    if (method === "notifications/initialized") return null;
    return null;
  }
  try {
    if (method === "initialize") {
      return rpc(id, {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
      });
    }
    if (method === "tools/list") {
      return rpc(id, { tools: TOOLS });
    }
    if (method === "tools/call") {
      const { name, arguments: args } = params || {};
      const tool = TOOLS.find((t) => t.name === name);
      if (!tool) return rpcErr(id, -32602, `Tool desconhecida: ${name}`);
      const handler = HANDLERS[name];
      const result = await handler(args || {});
      return rpc(id, result);
    }
    return rpcErr(id, -32601, `Método não implementado: ${method}`);
  } catch (e) {
    return rpcErr(id, -32603, e.message);
  }
}

function rpc(id, result) { return { jsonrpc: "2.0", id, result }; }
function rpcErr(id, code, message) { return { jsonrpc: "2.0", id, error: { code, message } }; }

// --- loop de stdio ---
let pending = 0;
let stdinClosed = false;
function maybeExit() { if (stdinClosed && pending === 0) process.exit(0); }

const rl = createInterface({ input: process.stdin, terminal: false });
rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let msg;
  try { msg = JSON.parse(trimmed); } catch { return; }
  pending++;
  const res = await handle(msg);
  pending--;
  if (res) process.stdout.write(JSON.stringify(res) + "\n");
  maybeExit();
});
rl.on("close", () => { stdinClosed = true; maybeExit(); });

process.stderr.write(`[${SERVER_INFO.name}] ouvindo stdio (JSON-RPC/MCP). ${TOOLS.length} tools: ${TOOLS.map((t) => t.name).join(", ")}\n`);
