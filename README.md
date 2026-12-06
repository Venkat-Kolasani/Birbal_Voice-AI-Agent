---
title: Birbal
emoji: 🎙️
colorFrom: green
colorTo: gray
sdk: docker
app_port: 7860
pinned: false
short_description: Voice interviewer that turns a messy problem into a brief
---

# Birbal

Birbal interviews you by voice or text and turns what happened into a brief someone can act on. It asks one question at a time, keeps facts separate from guesses, and lets you review redacted versions before sharing.

**Demo only.** The default app has no login. Don't enter confidential or real company data: AI providers can receive interview content before redaction.

## Try it locally

Install [uv](https://docs.astral.sh/uv/getting-started/installation/) and use Python 3.11 or newer. From the repository root:

```bash
uv sync --frozen
uv run --frozen uvicorn api:app --app-dir server --port 8000
```

Open [the fictional replay](http://localhost:8000/start?demo=1) and select **Play demo**. No provider keys are needed. To try your own fictional scenario, see [live setup](docs/OPERATIONS.md#local-setup): typing needs an LLM key; voice also needs speech services and microphone access.

## Documentation

| If you want to… | Start here |
|---|---|
| Run an interview, review evidence, and share a brief | [User guide](docs/USER_GUIDE.md) |
| Configure, run, or troubleshoot a deployment | [Operations guide](docs/OPERATIONS.md) |
| Understand the runtime, voice pipeline, and approval flow | [Architecture](docs/ARCHITECTURE.md) · [Lucidchart diagrams](https://lucid.app/lucidchart/871bacd7-3e29-44f7-bdcf-471230ae42d0/view?referringApp=other+mcp+clients) |
| Pick up development, including as an AI coding agent | [AGENTS.md](AGENTS.md) · [Maintainer handoff](docs/MAINTAINER_GUIDE.md) |
| Decide what to improve next | [Core-product roadmap](docs/PRODUCT_ROADMAP.md) |

## Private pilot

[Set up an invite-only Supabase pilot](docs/PRIVATE_PILOT.md) for work-email sign-in, owner-only interviews, and durable saves. The pilot is typing-only, disables public sharing, and must use a separate deployment and database from the fictional-data demo.

Built for the AI Garage × Paytm Voice AI Buildathon with FastAPI, Pipecat, and plain HTML/CSS/JavaScript.
