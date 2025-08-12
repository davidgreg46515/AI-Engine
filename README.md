
# Orchestration Engine — Core + Extended (Downloadable)

This repo contains a **working orchestrator** (TypeScript, Fastify) with:
- Flow/DAG execution
- LLM, Retrieval (pgvector placeholder), Decision, Merge, Guardrail, Notifier, Evaluator nodes
- Routing to OpenAI / Anthropic
- Resend notifier
- REST API to register connections, save flows, and run flows
- Example `lesson_pack` flow
- Minimal Next.js console (skeleton)

## Quick start
```bash
pnpm i
cp packages/orchestrator/.env.example packages/orchestrator/.env
# add keys + DATABASE_URL if you want real pgvector
pnpm dev:orchestrator
# import example flow:
curl -X POST http://localhost:8080/flows -H 'content-type: application/json' \
  -d @packages/orchestrator/src/flows/lesson_pack.json

# run it:
curl -X POST http://localhost:8080/run/lesson_pack -H 'content-type: application/json' \
  -d '{"subject":"Physics","grade":10,"language":"English","classEmail":"teacher@example.com"}'
```

## Next steps to reach full vision
- Add **policy engine** (budgets, fallbacks, SLOs, regional pinning)
- Replace retrieval mock with **real embeddings** + SQL similarity
- Add **auth/multi-tenant** (JWT, Postgres schemas)
- Build **React flow-builder GUI**
- Add **observability** (runs DB + timeline viewer)
- Add **more nodes**: STT, TTS, Image, Video, HTTP Tool, Reranker, Guardrails (LLM-based), Evaluators
