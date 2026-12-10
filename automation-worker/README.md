# RojgarDwaar Notification Collector + AI Drafts

## Workflow
1. Every 30 minutes, the Worker reads only authorized RSS/Atom feeds and stores metadata as `pending_review`.
2. An editor opens the official recruitment notice, checks the facts, fills `extracted_facts` JSON (including `official_notice_url`), writes `verification_notes`, and manually changes status to `verified`.
3. An authenticated admin calls `POST /draft` with JSON `{"id":123}`. Gemini generates an original article and SEO title, slug, focus keyword and meta description. Status becomes `drafted`.
4. A human reviews and corrects the draft. There is no publish endpoint, no automatic sitemap update, and no public API access.

## Deploy
1. Run `schema.sql` in Supabase SQL Editor (safe to re-run; adds SEO columns).
2. Set Cloudflare Worker secrets: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_RUN_TOKEN`, `SOURCES_JSON`, `GEMINI_API_KEY`.
3. Optional Cloudflare variable: `GEMINI_MODEL` (default `gemini-2.5-flash`).
4. Replace example source configuration with authorized HTTPS RSS/Atom feeds only.
5. Deploy using `npx wrangler deploy`.

## Endpoints
- `GET /health` health check.
- `POST /run` authenticated RSS collection.
- `POST /draft` authenticated AI draft generation; body `{"id":123}`.
- Both POST endpoints require `Authorization: Bearer <ADMIN_RUN_TOKEN>`.

## Verification requirements
Only records with status `verified`, a human-written `verification_notes`, and `extracted_facts.official_notice_url` can be drafted. Put only facts checked against the official notice in `extracted_facts` (e.g. post_name, vacancies, important_dates, fee, age_limit, qualification, selection_process, how_to_apply). Never mark a record verified from an aggregator summary alone.

AI output is a draft and can still contain errors. Review it against the official notice before publishing. Never commit API keys, service-role keys or admin tokens. This Worker does not scrape or copy third-party job articles and does not publish automatically.
