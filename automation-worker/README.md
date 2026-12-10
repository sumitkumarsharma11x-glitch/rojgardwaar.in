# RojgarDwaar Notification Automation (V1)

This is a separate Cloudflare Worker. It does not modify the existing site worker or publish unverified articles.

## Current V1 scope
- Runs every 30 minutes using a Cloudflare Cron Trigger.
- Reads only RSS/Atom feeds that you are authorized to use.
- Extracts notification title, link, short feed summary and published date.
- Classifies likely Job / Admit Card / Answer Key / Result / Exam Update / Syllabus / Online Form.
- Deduplicates by canonical source URL and inserts into Supabase as `pending_review`.
- Manual authenticated endpoint: `POST /run`; health endpoint: `GET /health`.

**Important:** Sarkari Result pages are not scraped or copied. Add its feed only if it provides an authorized feed and its terms permit the use. Prefer official recruitment-board RSS/Atom feeds and official notification links. Do not republish source summaries verbatim.

## Deploy
1. Create a separate Cloudflare Worker named `rojgardwaar-job-collector`.
2. In Supabase SQL Editor, run `schema.sql`.
3. From this directory run `npx wrangler secret put SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_RUN_TOKEN`, and `SOURCES_JSON`.
4. `SOURCES_JSON` is a JSON array, e.g.
   `[{"name":"Example Recruitment Board","url":"https://example.gov.in/feed.xml","type":"official","language":"en"}]`
   Replace the example with verified, permitted RSS/Atom feed URLs. Never put secrets in this JSON.
5. Deploy with `npx wrangler deploy`. Confirm `GET https://<worker>.workers.dev/health`.
6. Test with `curl -X POST https://<worker>.workers.dev/run -H "Authorization: Bearer <ADMIN_RUN_TOKEN>"`.

## Cloudflare schedule
The included `wrangler.toml` schedules every 30 minutes. Worker deployment and secret configuration are separate from the GitHub repository.

## Next phase (not enabled in V1)
- Official PDF retrieval and extraction.
- Cross-check key dates, eligibility, fees and vacancies against the official notice.
- AI drafting of genuinely useful original articles.
- Human approval queue, then controlled static-page publishing and sitemap update.
- Automatic publication should remain disabled until factual checks and editorial review pass.

Never store service-role keys, Gemini keys, GitHub tokens or admin tokens in source code, browser JavaScript, GitHub commits or public issue comments.
