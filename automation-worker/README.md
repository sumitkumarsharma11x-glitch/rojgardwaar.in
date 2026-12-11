# RojgarDwaar Notification Collector + AI Drafts

## Workflow
1. Every two hours, the Worker reads only configured authorized RSS/Atom feeds and stores new metadata as `pending_review`.
2. An editor checks the official recruitment notice, fills `extracted_facts` (including `official_notice_url`), writes `verification_notes`, and changes the record to `verified`.
3. An authenticated admin calls `POST /draft` with JSON `{"id":123}`. Gemini generates an original article and SEO title, slug, focus keyword and meta description. Status becomes `drafted`.
4. Public publishing is not enabled yet. The current Worker does not write to the website's `jobs/data/jobs.json`, create language pages, or update the sitemap. Do not treat a generated draft as published.

## Planned website integration
The website uses a static `jobs/data/jobs.json` file and has English, Hindi and Bengali versions. The publishing integration must write all three language fields from the same verified fact set, preserve matching facts across languages, prevent duplicate IDs/slugs, and update the sitemap. This requires a GitHub repository token stored as a Cloudflare Worker secret; never put the token in source code.

## Deploy
1. Run `schema.sql` in Supabase SQL Editor (safe to re-run; adds SEO columns).
2. Set Cloudflare Worker secrets: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_RUN_TOKEN`, `SOURCES_JSON`, `GEMINI_API_KEY`.
3. Optional Cloudflare variable: `GEMINI_MODEL` (default `gemini-2.5-flash`).
4. Configure only authorized HTTPS RSS/Atom feeds.
5. Deploy using `npx wrangler deploy`.

## Schedule
Cloudflare cron `0 */2 * * *` runs at minute 0 every two hours (UTC). This is a feed-check schedule, not a guarantee that an article will be published every two hours. No suitable new notice means no new item.

## Endpoints
- `GET /health` health check.
- `POST /run` authenticated RSS collection.
- `POST /draft` authenticated AI draft generation; body `{"id":123}`.
- Both POST endpoints require `Authorization: Bearer <ADMIN_RUN_TOKEN>`.

## Verification requirements
Only records with status `verified`, a human-written `verification_notes`, and `extracted_facts.official_notice_url` can be drafted. Put only facts checked against the official notice in `extracted_facts` (e.g. post_name, vacancies, important_dates, fee, age_limit, qualification, selection_process, how_to_apply). Never mark a record verified from an aggregator summary alone.

AI output can still contain errors. Review it against the official notice before publishing. Never commit API keys, service-role keys or admin tokens. This Worker does not scrape or copy third-party job articles and does not publish automatically.
