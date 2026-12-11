# Devlog

End every session with three lines: what I did, where I stopped, the next step.

## 09-11-2026
- Did: project plan written, folder skeleton created.
- Stopped at: Phase 0, nothing installed yet.
- Decided: PCB assembly factory (ADR 0003); C++ scheduling engine (ADR 0002).
- Next: create the public GitHub repo and push this folder.

## 09-11-2026
- Did: pushed the skeleton to github.com/EladFadlon/factoryos (PAT auth, Apple sign-in issue solved).
- Stopped at: Phase 0, session 1 done.
- Next: session 2 – install Python 3.12, Node 22, uv and Docker Desktop (Intel, no brew), run docker compose up.

## 09-11-2026
- Did: uv + Python 3.12, Node 26 LTS, Docker Desktop verified; docker compose up brings up Postgres. Phase 0 exit criterion met.
- Stopped at: Phase 0 – remaining: SimPy tutorial, LangGraph quickstart, API keys, Student Pack.
- Next: session 3 – SimPy tutorial, ending with one machine processing a job queue.

## 11-11-2026
- Did: SimPy basics; 01_one_machine + 02_two_stations (P&P → oven), written myself.
- Learned: oven queue always 0, P&P is the bottleneck; read env.now, don't compute times by hand.
- Next: lead time per board in 02_two_stations.

## 15-11-2026
- Did: oven avg wait + lead time per board in 02_two_stations (51 done, avg 33.8, max 60.5).
- Compared: 1 P&P → avg lead 33.8 min, P&P 87%; 2 P&P → 23.6 min, P&P 48%, oven 68%, oven wait 0 → 7.3 min (bottleneck  moved to oven).
- Learned: boards unfinished at shift end aren't counted (censoring).
- Next: LangGraph quickstart.


## 15-11-2026 (session 5)
- Did: first LangGraph graph (03_first_graph): check_capacity → route → accept / escalate, no LLM.
- Learned: state = TypedDict, nodes return only changed keys, conditional edge takes a list of targets.
- Next: connect an LLM (Gemini free tier) — API keys first.

## 15-11-2026 (brainstorm)
- Did: brainstorm on factory + dashboard; README, TASKS and ideas updated.
- Decided: KPIs = on-time % + profit; money model, warehouse, 6 dashboard screens, crisis button, agents vs. baseline comparison.
- Next: Gemini API key, then LLM decision in 03_first_graph.

## 02-12-2026 (session 6)
- Did: Gemini key in .env (gitignored); first LLM call (04_hello_llm); 03_first_graph is now check_capacity → decide → route → accept/escalate, where code computes the shortfall and the LLM decides by an explicit rule with structured output (decision + reason); rule-based fallback when the LLM fails.
- Learned: pin cryptography<49 on Intel Mac; always set timeouts on LLM calls; 4xx vs 5xx; Literal + with_structured_output; read tracebacks bottom-up; code computes, the LLM only decides.
- Next: close Phase 0, start Phase 1.

## 11-12-2026 (session 7)
- Did: extracted the order rule into agents/factoryos_agents/order_rules.py (decide_by_rule), used as the LLM fallback and the future baseline; first pytest tests; merged fable-scaffolding (React dashboard on mock data, pyproject + uv, ruff, frontend CI job) — removed conftest.py and pytest.ini so there is one config and no silent "no tests" pass. CI green in both jobs.
- Learned: assert is a keyword — assert(x, y) is a tuple and always passes; break a test on purpose to prove it can fail; PYTHONPATH ≈ Java classpath; merge conflicts (ours vs theirs); ruff and line breaks inside brackets.
- Next: Student Pack, then Phase 1 — data model (product, BOM, machine, material, order).