# eval-runner — Eval-Driven Development Engine

> POC da oportunidade **#5 "Eval-Driven Dev as a Service"**. É o motor que vira serviço/productized: roda um **golden dataset** contra o agente sob teste, pontua cada saída com um **LLM-judge**, e compara contra um **baseline** pra reportar **score-delta** (regressões/melhorias) — o "CI/CD de IA".

## Por que isso vale dinheiro
- Toda equipe que lança produto de IA em 2026 precisa de evals, mas a disciplina é nova (a "habilidade mais importante para PMs em 2026").
- Plataforma de eval (Langfuse/Braintrust) está **saturada** — mas o **serviço** de implantar evals + LLM-as-judge + CI/CD para um cliente específico **não está**.
- Retainer real de agência de IA: **US$2k–8k/mês** (média ~US$3.200).
- Você já faz isto no próprio harness. Caminho de monetização mais rápido e de menor capital.

## O que este POC faz
1. Carrega um **golden dataset** (`golden.json`) — casos reais de produção anotados.
2. Para cada caso: roda o **agente sob teste** (model + system prompt) → obtém a saída.
3. Pontua a saída com um **LLM-judge** contra um rubric (escala 0–10 + razão).
4. Salva as pontuações como **baseline** (`baseline.json`).
5. Na próxima execução, compara contra o baseline e reporta **score-delta por caso** + flag de **REGRESSÃO/MELHORIA**.

## Como rodar
```powershell
cd C:\1Repos\poc-ia-monetizacao\eval-runner

# 1) Estabelecer baseline (primeira vez) — roda o golden set e grava baseline.json
node run.mjs --baseline --demo

# 2) Simular uma mudança (novo prompt/modelo) e ver o delta
node run.mjs --demo
#    -> mostra tabela: caso | baseline | atual | delta | status

# 3) Forçar uma regressão proposital (prompt pior) pra ver o gate funcionar
node run.mjs --demo --worsen
```

> `--demo` usa um golden dataset embutido (suporte ao cliente) e a própria `gpt-image-2`... não, usa um modelo de chat (default `gpt-4o-mini`). Sem custo significativo (alguns centavos).

## Variáveis
```powershell
$env:OPENAI_API_KEY="sk-proj-..."   # já definida
# opcionais:
$env:EVAL_AGENT_MODEL="gpt-4o-mini"   # agente sob teste (default)
$env:EVAL_JUDGE_MODEL="gpt-4o"        # juiz (default)
```

## Arquivos
- `run.mjs` — o engine (CLI).
- `golden.json` — dataset de exemplo (edite com casos REAIS do seu cliente).
- `baseline.json` — gerado; NÃO editar à mão (é o "main" do CI).

## Caminho para produto/serviço
- **Productized service (curto prazo):** pegue 1 cliente, troque `golden.json` pelos logs reais dele, rode semanalmente, entregue um relatório de "o que regrediu/melhorou". Cobra retainer.
- **GitHub Action:** empacote `run.mjs` numa Action que posta o score-delta no PR (já é compatível — só ler `golden.json` do repo).
- **SaaS (médio prazo):** multi-tenant, dashboard, alertas de regressão em produção (eval online/canary) — a fase 2.

## Gate (Definition of Done da tese)
- LLMs não quebram, derivam → o delta é o sinal que bloqueia o "merge".
- "Teste seus testes": mantenha um known-bad set (veja `golden.json`, casos marcados `known_bad:true`) pra validar que o juiz pega falhas reais.
