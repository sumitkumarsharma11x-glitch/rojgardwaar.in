# Student AI V3 — Setup, deployment and rollback

## 1. Supabase migration

1. Open the existing Supabase project for RojgarDwaar.
2. Open SQL Editor.
3. Run `supabase/student-ai-v3.sql`.
4. Verify these tables exist:
   - `student_ai_conversations`
   - `student_ai_messages`
   - `student_ai_usage_daily`
5. Verify RLS is enabled on all three tables.
6. Test the `consume_student_ai_quota` RPC while signed in.

The migration does not modify the existing profiles, purchases, Razorpay functions, or current auth configuration.

## 2. Create a separate Cloudflare Worker

Create a new Worker named `student-ai-api-v3`. Do not replace `student-ai-api` yet.

Use `student-ai-v3/worker.js` as the Worker entry point. Use the values in `student-ai-v3/config.example.toml` as a configuration reference.

### Required Worker secrets

- `OPENROUTER_API_KEY`
- `SUPABASE_PUBLISHABLE_KEY` (or the project's anon key if that is what the project exposes)

### Required Worker variables

- `SUPABASE_URL` = existing Supabase project URL
- `ALLOWED_ORIGINS` = `https://rojgardwaar.in,https://www.rojgardwaar.in`

### Optional Worker secret

- `TAVILY_API_KEY` — required only for live web search.

Never put these secrets in GitHub source files or browser JavaScript.

## 3. Frontend contract (to be implemented in the next phase)

POST `/chat` JSON body:

```json
{
  "messages": [
    {"role": "user", "content": "Explain photosynthesis"}
  ],
  "imageDataUrl": null,
  "documentText": null,
  "webSearch": false
}
```

Required header:
`Authorization: Bearer <Supabase access_token>`

Successful response:
```json
{
  "answer": "...",
  "category": "general",
  "sources": [],
  "usage": {"action": "chat"}
}
```

The frontend must not send a Supabase secret/service-role key. It must obtain the current session from the existing Supabase browser client and send only the user's access token.

## 4. Manual smoke tests

- GET `/health` returns status ok.
- POST `/chat` without Authorization returns 401.
- POST `/chat` with an invalid/expired token returns 401.
- Authenticated text chat returns an answer.
- Current-information question triggers search when Tavily is configured.
- Search returns source URLs.
- Valid JPEG/PNG/WebP image under the configured size limit is accepted.
- Invalid image MIME, oversized image, malformed JSON, empty messages, and too many messages are rejected.
- Exhausted per-user daily quota returns 429.
- Provider 429/503 is shown as a temporary capacity message.

## 5. Rollback

- Do not delete or edit the V2 Worker.
- Do not point the production Student AI page to V3 until the pilot passes.
- If V3 fails, restore the frontend API URL to the existing V2 Worker:
  `https://student-ai-api.sumitkumarsharma-11x.workers.dev`
- The V3 SQL tables can remain unused; they do not replace existing tables.
