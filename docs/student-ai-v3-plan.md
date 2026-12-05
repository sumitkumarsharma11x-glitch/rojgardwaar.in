# RojgarDwaar Student AI V3 — Implementation Plan

## Safety and rollout rules

- The existing `student-ai/index.html` and production Worker are the V2 baseline.
- V3 is prepared on the separate `student-ai-v3-preparation` branch.
- Do not overwrite the production Worker or merge this branch until the staged tests pass.
- Deploy V3 under a separate Worker name first; keep V2 available for rollback.
- Never commit API keys, Supabase secret/service-role keys, or user tokens.

## Current baseline (inspected 2026-12-05)

- Static frontend: `student-ai/index.html`
- Current API endpoint: `https://student-ai-api.sumitkumarsharma-11x.workers.dev`
- Current API provider: OpenRouter
- Current model selection: discovers free text models on each chat request and selects up to two candidates.
- Supabase client is initialized in the Student AI page; the chat request currently sends only JSON and does not include the user's Supabase access token.
- The chat history is held in a page-local JavaScript array.
- The page has a daily-image-credit display/RPC call, but the upload UI and corresponding SQL definition were not found in the inspected repository files.
- No image file input, PDF upload, PDF extraction, PDF export, or web-search request was found in the inspected Student AI page/Worker.

## Target architecture

1. Existing GitHub Pages frontend remains the public UI.
2. A new Cloudflare Worker V3 handles authenticated chat, web search, and multimodal requests.
3. Supabase Auth verifies the signed-in user. The browser sends the current access token; the Worker validates it with Supabase Auth.
4. Supabase Postgres stores per-user conversations, messages, and daily usage with Row Level Security.
5. OpenRouter's free-model router is the initial text/vision inference adapter. Provider limits are enforced and surfaced clearly.
6. Tavily is an optional web-search provider. Search is invoked for explicit/current-information requests and its source URLs are returned to the UI.
7. PDF reading is client-side with PDF.js text extraction for text-based PDFs. PDF creation is client-side from the answer. Scanned PDFs need a separate OCR path and are not included in the first rollout.
8. Image upload is validated in the browser and Worker; image understanding uses an OpenRouter model route that supports image input.

## Prepared files

- `student-ai-v3/worker.js`: isolated V3 Worker API (health, chat, auth, usage checks, optional Tavily search, image/document context).
- `student-ai-v3/config.example.toml`: deployment configuration template.
- `supabase/student-ai-v3.sql`: idempotent tables, RLS policies, indexes, and per-user daily quota RPC.
- `docs/student-ai-v3-setup.md`: secret setup, deployment sequence, tests, and rollback.
- This plan.

## Phased implementation

### Phase 0 — preparation (this branch)
- Keep production files untouched.
- Add V3 Worker, SQL migration, deployment template, and setup guide.
- Review file contents and configuration names.

### Phase 1 — Supabase setup
- Run the V3 SQL migration in Supabase SQL Editor.
- Confirm RLS is enabled and test that one user cannot read another user's chats or usage.
- Do not expose the Supabase secret/service-role key to the browser.

### Phase 2 — isolated Worker deployment
- Create a new Worker named `student-ai-api-v3`.
- Add the required secrets and variables from the setup guide.
- Deploy and test `/health`, unauthorized `/chat`, authenticated `/chat`, quota exhaustion, search, and image validation.
- Do not change the V2 Worker route yet.

### Phase 3 — frontend integration
- Add a separate V3 client module.
- Send the Supabase access token in the Authorization header.
- Add image attachment, PDF text extraction, answer-to-PDF export, source links, and conversation persistence.
- Keep a V2 fallback/rollback switch until V3 passes acceptance tests.

### Phase 4 — acceptance and gradual launch
- Test desktop and mobile, Hindi and English, empty/oversized inputs, invalid sessions, provider 429s, missing secrets, and network failures.
- Start with a small pilot group, monitor provider usage and error rates, then widen access.
- Switch the public UI only after explicit approval.

## Important capacity and cost constraints

- OpenRouter free model variants have provider/account-level caps; free model availability and supported modalities change. The Worker must treat 429/503 as normal capacity responses, not promise unlimited usage.
- Tavily currently advertises a 1,000-credit monthly free allowance; search must be quota-controlled and cached where appropriate.
- Cloudflare Workers can run the API without a separate Render server. Cloudflare's Free plan has request/CPU limits; monitor them.
- A ₹500/month budget is a pilot budget, not a guarantee of 1,000 concurrent users or unlimited AI responses. A global provider cap and per-user quotas are required before public launch.

## Acceptance criteria

- V2 production URL remains unchanged until approval.
- Worker rejects requests without a valid Supabase access token.
- Worker rejects unapproved browser origins and malformed/oversized requests.
- Per-user daily quotas are enforced by Supabase RPC.
- Chat can return text answers; image input is accepted only within the configured size/type limits.
- Web-search answers return source title/URL metadata.
- Text-based PDF content can be supplied to chat; answer export is generated in the browser.
- RLS prevents cross-user conversation/message/usage access.
- A rollback to V2 requires only restoring the old frontend API URL.
