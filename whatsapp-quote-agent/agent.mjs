#!/usr/bin/env node
// whatsapp-quote-agent — POC do agente de cotação/despacho (oportunidade #7).
// Recebe um pedido de serviço em linguagem natural, qualifica, gera orçamento
// e propõe agendamento. Sem dependências. Node >= 18.
import { fileURLToPath } from "node:url";

const KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.QUOTE_MODEL || "gpt-4o-mini";
function die(m) { console.error("ERRO:", m); process.exit(1); }
if (!KEY) die("sem OPENAI_API_KEY");

let pedido = null;
const ai = process.argv.indexOf("--demo") >= 0;
if (ai) {
  pedido = "minha pia da cozinha tá vazando, jorra água quando abro a torneira, tá molhando o armário embaixo";
} else {
  const idx = process.argv.findIndex((a) => !a.startsWith("-") && !a.endsWith(".mjs") && a !== process.argv[0]);
  // pega todos os args não-flag após o nome do script
  const rest = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  pedido = rest.join(" ").trim();
}
if (!pedido) die('use: node agent.mjs "descrição do problema"   ou   node agent.mjs --demo');

const SISTEMA = `Você é um agente de despacho de serviços para prestadores locais brasileiros (encanador, eletricista, técnico, marceneiro, etc.). Seu trabalho: receber um pedido do cliente em linguagem natural e devolver um orçamento estruturado + proposta de agendamento.

Analise o pedido e classifique a categoria de serviço. Use uma tabela de referência de preços (mock) por categoria/urgência em Reais:
- Hidráulica (vazamento, torneira, descarga): R$ 120–450; urgência (jorro/inundação) +50–100%.
- Elétrica (curto, tomada, fiação): R$ 150–500; urgência (fumaça/faísca) +50–100%.
- Climatização (ar, geladeira): R$ 200–600.
- Marcenaria/Reparo geral: R$ 100–400.

Devolva APENAS JSON válido, sem markdown, neste formato:
{
  "categoria": "<string>",
  "urgencia": "baixa|media|alta",
  "resumo_do_problema": "<string, 1 linha>",
  "perguntas_de_qualificacao": ["<pergunta curta>", "..."],
  "orcamento_faixa_reais": {"min": <int>, "max": <int>, "condicoes": "<string curta>"},
  "proposta_de_agendamento": "<string, ex: 'primeiro horário amanhã (8h) ou hoje à tarde a partir de 14h'>",
  "mensagem_para_o_cliente": "<string, mensagem pronta pra WhatsApp, empática e profissional, em PT-BR, citando a faixa e o agendamento>"
}`;

(async () => {
  process.stderr.write(`\n[whatsapp-quote-agent] processando pedido (${MODEL})...\n"${pedido}"\n\n`);
  const t0 = Date.now();
  const r = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: SISTEMA },
        { role: "user", content: `Pedido do cliente: ${pedido}` },
      ],
    }),
  });
  const j = await r.json();
  if (!r.ok) die(`OpenAI ${r.status}: ${j?.error?.message || JSON.stringify(j).slice(0, 300)}`);
  const txt = j.choices[0].message.content;

  let parsed;
  try { parsed = JSON.parse(txt); } catch { parsed = { raw: txt }; }

  const dt = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(JSON.stringify(parsed, null, 2));
  console.log(`\n--- ${dt}s | modelo: ${MODEL} ---`);
  console.log("\n📨 Mensagem pronta pro WhatsApp do cliente:\n");
  console.log(parsed.mensagem_para_o_cliente || "(sem mensagem)");
})().catch((e) => die(e.message));

fileURLToPath;
