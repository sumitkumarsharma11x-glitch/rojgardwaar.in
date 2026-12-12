# RojgarDwaar Notification Collector + AI Drafts

## Workflow
1. Every two hours, the Worker reads configured official RSS/Atom feeds and configured official HTML notice pages, then stores new metadata as `pending_review`.
2. An editor checks the official recruitment notice, fills `extracted_facts` (including `official_notice_url`), writes `verification_notes`, and changes the record to `verified`.
3. An authenticated admin calls `POST /draft` with JSON `{"id":123}`. Gemini generates an original article and SEO title, slug, focus keyword and meta description. Status becomes `drafted`.
4. Public publishing is not enabled yet. The current Worker does not write to the website's `jobs/data/jobs.json`, create language pages, or update the sitemap. Do not treat a generated draft as published.

## Planned website integration
The website uses a static `jobs/data/jobs.json` file and has English, Hindi and Bengali versions. The publishing integration must write all three language fields from the same verified fact set, preserve matching facts across languages, prevent duplicate IDs/slugs, and update the sitemap. This requires a GitHub repository token stored as a Cloudflare Worker secret; never put the token in source code.

## Deploy
1. Run `schema.sql` in Supabase SQL Editor (safe to re-run; adds SEO columns).
2. Set Cloudflare Worker secrets: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_RUN_TOKEN`, `SOURCES_JSON`, `GEMINI_API_KEY`.
3. Optional Cloudflare variable: `GEMINI_MODEL` (default `gemini-2.5-flash`).
4. Configure only authorized HTTPS RSS/Atom feeds in `SOURCES_JSON` and official HTML notice pages in `HTML_SOURCES_JSON` (example: `html-sources.example.json`). HTML sources must set `official: true`; only same-host/explicitly allowed HTTPS notice links are accepted. Notices without a parseable recent date are skipped.
5. When deploying from the repository root with Cloudflare Git builds, use `npx wrangler deploy --config automation-worker/wrangler.toml`. If running the command from inside `automation-worker/`, use `npx wrangler deploy`.

## Schedule
Cloudflare cron `0 */2 * * *` runs at minute 0 every two hours (UTC). This is a feed-check schedule, not a guarantee that an article will be published every two hours. No suitable new notice means no new item.

## Endpoints
- `GET /health` health check.
- `POST /run` authenticated RSS/Atom + official HTML collection.
- `POST /draft` authenticated AI draft generation; body `{"id":123}`.
- Both POST endpoints require `Authorization: Bearer <ADMIN_RUN_TOKEN>`.

## Verification requirements
Only records with status `verified`, a human-written `verification_notes`, and `extracted_facts.official_notice_url` can be drafted. Put only facts checked against the official notice in `extracted_facts` (e.g. post_name, vacancies, important_dates, fee, age_limit, qualification, selection_process, how_to_apply). Never mark a record verified from an aggregator summary alone.

AI output can still contain errors. Review it against the official notice before publishing. Never commit API keys, service-role keys or admin tokens. This Worker does not scrape or copy third-party job articles and does not publish automatically.

## Official HTML collector
- The first configured pilot portals are WBPSC, Jharkhand PSC and Bihar PSC. Their pages are official public recruitment/notice pages; source URLs are listed in `html-sources.example.json`.
- The collector extracts notice link/title and a nearby publication date only. It does not read PDF contents or infer vacancy, eligibility, fee or deadline facts.
- Only dated entries inside the configured lookback window are stored. Missing/ambiguous dates are skipped to avoid flooding the queue with old notices.
- Every HTML item is inserted as `pending_review`; this is not automatic verification or public publishing.
- Add further state/district recruitment boards only after checking the official domain and notice listing page. Do not add district names as separate sources unless the district administration actually publishes official recruitment notices there.
