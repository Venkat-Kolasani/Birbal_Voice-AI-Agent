# Maintainer and AI-agent handoff

Birbal turns a voice or text debrief into a reviewable problem brief. The original buildathon context lives in [PLAN.md](../PLAN.md). For new work, start with [AGENTS.md](../AGENTS.md) (constraints), this guide (where to work), [architecture](ARCHITECTURE.md) (data flow), and [the roadmap](PRODUCT_ROADMAP.md) (known gaps). [Decisions](DECISIONS.md), [issues](ISSUES.md), and [the implementation log](IMPLEMENTATION_LOG.md) retain the reasoning and past verification. A historical log or a PR is not proof of what's on your checkout.

## Identify the base before changing anything

Run `git status --short --branch` and `git log -5 --oneline`. Check the current PR bases, merge state and failing checks rather than assuming all features below coexist.

| Workstream | Scope |
|---|---|
| Default demo | No login. Local replay, text and browser voice, evidence and redaction review, and optional Supabase demo storage/board and GitHub posting. |
| [Voice reliability](https://github.com/Venkat-Kolasani/Birbal_Voice-AI-Agent/pull/1) | Maintained SmallWebRTC client, mic lifecycle, capped calls and text fallback. Does not supply authenticated voice or prove the final unfinished utterance is saved. |
| [Private typing pilot](https://github.com/Venkat-Kolasani/Birbal_Voice-AI-Agent/pull/2) | Supabase email OTP and owner-scoped saves, no voice UI or public links. [Privacy disclosure](https://github.com/Venkat-Kolasani/Birbal_Voice-AI-Agent/pull/3) builds on this branch. |
| [3D homepage](https://github.com/Venkat-Kolasani/Birbal_Voice-AI-Agent/pull/4) | Landing-only visual update. Does not change the interview or dashboard access. |

The voice and pilot heads were found to conflict in the API and interview UI. If integrating them, do it on a separate branch; recheck both owner permissions and voice teardown, not just compilation. Keep the private host off the demo storage and publishing paths.

## Find the owner of a behavior

| Behavior | Starting point | Invariants or test surface |
|---|---|---|
| Start, type, end, resume | [`server/api.py`](../server/api.py), [`web/index.html`](../web/index.html) | A failed typed reply shouldn't double-record the answer on retry. Routes and end/review: [API tests](../server/tests/test_api.py). |
| Audio, interruption, fallback | [`server/bot.py`](../server/bot.py), [`web/voice.js`](../web/voice.js) | Keep one interview through transport changes. Separate interim and final speech. [Bot tests](../server/tests/test_bot.py) do not replace live provider, microphone, or TURN checks. |
| Interview behavior | [`prompts.py`](../server/brain/prompts.py), [`controller.py`](../server/brain/controller.py) | Talker asks one short question. Controller selects consent, a contradiction, read-back, or a coverage gap from available state. |
| Notes and persistence | [`session.py`](../server/brain/session.py), [`scribe.py`](../server/brain/scribe.py), [`schema.py`](../server/brain/schema.py), [`cloud.py`](../server/brain/cloud.py) | Both modes feed the same session/ledger; Scribe is asynchronous. Preserve late results without adding Scribe latency to the reply path. Demo writes and pilot saves are different. |
| Redaction and release | [`brief.py`](../server/brain/brief.py), [`web/review.html`](../web/review.html), [`server/api.py`](../server/api.py) | Redact in code before the optional audience wording call. Server checks and owner approval gate shareable release. Keep owner data out of lower-audience outputs. |
| Models and keys | [`llm.py`](../server/brain/llm.py), [`keys.py`](../server/brain/keys.py), [`.env.example`](../.env.example) | Never expose credentials. Provider boundaries are documented; changing fallback changes who may receive interview data. |
| Landing page | [`web/landing.html`](../web/landing.html), [UI notes](UI.md) | Plain HTML/CSS/JS; honor reduced motion. Keep the demo and interview paths working without the animated homepage. |

## Verify a change

```bash
uv sync --frozen
uv run --frozen pytest -q
uv run --frozen pytest -q server/tests/test_controller.py server/tests/test_brief.py
uv run --frozen uvicorn api:app --app-dir server --port 8000
```

No provider keys are required for the test suite or fictional replay at `/start?demo=1`. Use [fictional fixtures](../server/fixtures) and provider doubles in repeatable tests; `uv run --frozen python server/simulate.py --turns 12` is a separate live-LLM exercise that consumes quota and saves output under `data/sim/`. Reproduce a defect with a fixture, ship a focused test, and mark what wasn't exercised on a real browser, mic, network or provider.

If changing policy or architecture, update the user/operator docs as well as this handoff, add verification to the implementation log, and keep the diagrams in sync. Public demo and pilot claims must stay distinct. Do not commit .env, transcripts, exports or real company data.
