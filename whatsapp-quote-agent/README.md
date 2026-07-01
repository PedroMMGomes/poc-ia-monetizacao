# whatsapp-quote-agent — Agente de cotação/despacho (demo)

> POC da oportunidade **#7 "Agente de cotação/despacho p/ prestadores de serviço locais (BR)"**. Mercado praticamente vazio no Brasil; vantagem de canal (WhatsApp) que concorrentes gringos não têm.

## O problema
Encanador, eletricista, técnico gastam 5–10h/semana em cotações por telefone/WhatsApp. Demora de 3–7 dias pra cotar = perde o trabalho pra quem atendeu primeiro.

## O que este POC demonstra
Um agente (LLM) que recebe um pedido de serviço em linguagem natural, **qualifica** (faz as perguntas certas), **gera um orçamento** estruturado e **propõe um agendamento** — em segundos, 24/7.

## Como rodar
```powershell
cd C:\1Repos\poc-ia-monetizacao\whatsapp-quote-agent
$env:OPENAI_API_KEY="sk-proj-..."   # já definida

# exemplo interativo: rode e passe o pedido
node agent.mjs "minha pia da cozinha tá vazando, jorra água quando abro a torneira"
# ou modo demo (caso embutido)
node agent.mjs --demo
```

Saída: JSON estruturado com `{categoria, urgência, perguntas_de_qualificação, orçamento_faixa, proposta_de_agendamento, mensagem_para_o_cliente}`.

## Por que vale dinheiro
- **Quem paga:** autônomos e equipes <5 pessoas. Orçamento R$300–1.500/mês.
- **Por que IA:** agente entende linguagem natural, qualifica e cota — impossível com IVR/regras.
- **Canal:** WhatsApp (não telefone) é dominante no BR — integração com WhatsApp Business API é o próximo passo (este POC é o "cérebro"; o canal é a casca).

## Caminho para produto
1. **HOJE (POC):** cérebro do agente (LLM) que qualifica + cota + agenda (este `agent.mjs`).
2. **Curto prazo:** cascar com WhatsApp Business API (mensagem entra → agente responde → orçamento enviado → cliente aprova → slot agendado).
3. **Médio prazo:** base de preço por categoria/urgência por prestador; multi-prestador (marketplace de despacho).

## Observações
- Sem dependências (Node >= 18, fetch global).
- A "tabela de preços" está embutida no prompt (mock). Em produção, viria de um banco por prestador.
