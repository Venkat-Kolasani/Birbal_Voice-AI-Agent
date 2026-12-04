# Run and operate Birbal

Scope: the demo on the default branch. The private typing pilot is proposed in [the pilot PR](https://github.com/Venkat-Kolasani/Birbal_Voice-AI-Agent/pull/2); use its [setup and limits](https://github.com/Venkat-Kolasani/Birbal_Voice-AI-Agent/blob/bf1227c4cda7e89e05f5551acdfe5204db4ad128/docs/PRIVATE_PILOT.md) rather than trying to make the demo private with the demo Supabase settings.

## Local setup

1. Install [uv](https://docs.astral.sh/uv/getting-started/installation/) and use Python 3.11 or newer. From the repo root, run `uv sync --frozen`.
2. For live interviews only, copy [`.env.example`](../.env.example) to `.env` if it doesn't already exist. Set only the keys you intend to use. Never put keys in browser code, screenshots, test fixtures or Git.
3. Run `uv run --frozen uvicorn api:app --app-dir server --port 8000`. Visit [the app](http://localhost:8000) or [check readiness](http://localhost:8000/api/health).

| Mode | Required configuration |
|---|---|
| Replay | None; choose **Play demo** at `/start?demo=1`. |
| Typing | One configured LLM provider, e.g. `GOOGLE_API_KEY` or `GROQ_API_KEY`. |
| Voice | An LLM, an STT provider for the selected language, and the configured TTS provider's key. English/Auto with default settings can use `DEEPGRAM_API_KEY` for both speech services. For Hindi and Kannada, configure Sarvam TTS instead of English-only Aura; Kannada also needs Sarvam STT. |

The [environment template](../.env.example) lists provider, model, turn-taking, storage and relay settings. `TALKER_PROVIDER` and `SCRIBE_PROVIDER` select separate preferences. Text and Scribe can try alternate configured providers; don't assume an active voice call changes providers mid-turn.

## Deploy a fictional demo

- [Dockerfile](../Dockerfile) and [Render blueprint](../render.yaml) run the same FastAPI service as local development. A container listens on `PORT` (default `7860`). Supply secrets as server environment variables, not build arguments.
- Run one app worker while live voice, Scribe tasks and interview state live in-process. The demo autosaves dirty sessions periodically, not on every voice word. Set `BIRBAL_DATA` and `BIRBAL_EXPORTS` to private writable persistent paths if they must survive restarts/redeployments. The container defaults are under `/tmp`.
- Optional `SUPABASE_URL` and server-only `SUPABASE_KEY` use the existing demo `sessions` and `board` tables; see [the store implementation](../server/brain/cloud.py) for required columns. This mode keeps a disk copy and can fall back to local storage. It does **not** add login or owner-scoped permissions. Optional `GITHUB_TOKEN` and `GITHUB_REPO` let approval create a real issue; leave them unset for a local demo.
- For a phone on the same network, use [the LAN helper](../scripts/serve_lan.sh) (HTTPS with a self-signed certificate). For remote voice, serve the page over HTTPS and configure a TURN relay with `TURN_URLS`, `TURN_USERNAME`, and `TURN_CREDENTIAL`. A reachable app or a green readiness endpoint does not prove WebRTC media works through NAT or VPN.

## First-run and troubleshooting checklist

| Symptom | Check |
|---|---|
| Typing doesn't reply | Confirm the LLM is configured and available; inspect server logs for provider timeouts or quota errors. Replay should still work. |
| Voice won't start | Check `/api/voice?lang=en` (or the selected language), input/output device permissions, HTTPS or localhost, and the selected provider keys. |
| Voice connects but there's no audio on a remote network | Check the browser's selected device and that TURN works on the client network; test actual two-way audio. Use typing to finish the same interview. |
| Recent interviews vanish on redeploy | Check volume paths and Supabase errors. A successful response is not a hosted durability test; restart the host and verify a synthetic session. |
| Approval is blocked | Review both redacted versions; change the flagged item's choice or restore the problem statement. Don't bypass server-side checks. |

Before any hosted demo, run replay, one fictional typed interview, and a complete voice interview if enabled. Test interruption, device/network loss, resume, and end-to-review; confirm the shared link excludes the owner view. Test hosted provider fallback and TURN with actual browsers and networks rather than relying on local tests.

## Real use is a separate gate

Use a distinct authenticated deployment and datastore. Test sign-in and cross-account isolation with two invited users, database-outage recovery, restart/resume, retention and deletion, and session expiry/revocation. Approve all primary and fallback providers' data handling before accepting real interview content. Keep public links and publishing off in the pilot; never fall back to demo mode on a private host. For the evidence and voice launch gates, see the [product roadmap](PRODUCT_ROADMAP.md).
