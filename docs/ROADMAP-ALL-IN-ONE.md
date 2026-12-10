# RojgarDwaar.in — All-in-One Product Roadmap

**Product direction:** An India-focused platform combining verified government-job information, exam preparation, RojgarDwaar AI, eligibility screening, and browser-based application tools.

**Guiding principles**
- Build in small, testable phases; do not launch every module at once.
- Keep existing working tools and the Student AI V3 flow stable. Changes to the AI Worker require separate tests and deployment checks.
- Prefer low-cost, static-first pages and browser-side processing. Add server/database features only where they provide clear value.
- Never present an eligibility result or recruitment update as official unless it is supported by the current official notification.
- Do not expose API keys, service-role keys, or private credentials in frontend code or Git history.

## Current baseline (repository inspection)

The repository README currently documents:
- Preliminary eligibility screening (33 records; explicitly screening-only and pending official verification).
- Photo/signature resizing.
- Browser document scanner.
- Image-to-PDF and PDF-to-image tools.
- Student AI V3 frontend at `student-ai/index.html` (existing chat UI; backend is a separate Cloudflare Worker).
- Static pages, guides, and sitemap.

The README explicitly says no eligibility record is verified for the current cycle and requires the audit checklist before setting `verifiedForCurrentCycle=true`.

## Proposed information architecture

Primary navigation:
1. Jobs
2. Admit Card & Results
3. Education
4. RojgarDwaar AI
5. Eligibility
6. Online Tools

Supporting pages:
- About, Contact, Privacy Policy, Terms, Disclaimer, Editorial/Correction Policy.
- Help/FAQ and a clear “independent information service; verify official notification” notice.

## Phased development plan

### Phase 0 — Baseline, safety and release hygiene
**Goal:** establish a safe foundation before expanding.
- Inventory existing routes, scripts, datasets, dependencies, and deployment workflows.
- Add a route/feature inventory and a manual smoke-test checklist.
- Check mobile navigation, accessibility basics, broken links, metadata, canonical URLs, sitemap and robots rules.
- Add a staging/preview workflow if supported by the current hosting setup.
- Document environment variables by name only; never commit values.
**Acceptance:** current homepage, all existing tools, eligibility calculator and Student AI page pass smoke tests; no secret is present in tracked files.

### Phase 1 — Jobs information portal (first public growth module)
**Goal:** publish useful, trustworthy job pages before adding complex accounts.
- Create job categories: Central Government, Railway, SSC, Banking, State Government, North-East, and other relevant recruitment.
- Create a consistent job record: title, recruiting body, post, vacancies (only if stated), qualification, age rules, category relaxations, fee, dates, selection process, official notification URL, apply URL, source checked date, last updated date, status.
- Build listing, search/filter, category pages, job detail pages, deadline/status labels and related updates.
- Start with a small editorially maintained set of verified notices; no unverified scraping or invented vacancy data.
- Add an admin publishing workflow only after the data schema and validation rules are stable.
**Acceptance:** every published notice has an official source URL, checked/updated date, clear qualification/age/date details, and a correction path; expired notices are labelled or archived.

### Phase 2 — Admit cards, results and exam updates
- Add separate listing/detail templates for admit cards, results, answer keys, exam dates and syllabus notices.
- Link each update to the recruiting authority's official page/PDF.
- Add last-checked timestamps and archive old updates.
**Acceptance:** users can distinguish a result from an admit card or notification; every item has an official source and update date.

### Phase 3 — Eligibility Portal (trust-critical)
- Audit each exam rule against the exact official notification and corrigenda.
- Store exam cycle, post, DOB cut-off, qualification, category relaxation, domicile/experience and other post-specific rules with evidence/source metadata.
- Keep unverified records visibly “Preliminary — verify official notification”; do not silently calculate a definitive eligible/ineligible result.
- Add transparent calculation explanation and boundary-date test cases.
**Acceptance:** only fully evidence-audited records can be marked verified for a specific cycle; automated tests cover age cut-offs, relaxations and boundary DOBs.

### Phase 4 — Education and exam preparation
- Organize NCERT Class 6–10 Science by class, subject and chapter.
- Publish original, reviewed notes with learning objectives, explanations, diagrams where licensed/original, examples and practice.
- Add chapter quizzes and mock tests with answer explanations, balanced options, duplicate detection and question-bank validation.
- Keep Railway Science practice as a separate exam-focused collection.
- Add progress tracking only after privacy and authentication design is agreed.
**Acceptance:** each chapter has complete, reviewed content; tests validate question schema, answer key, duplicates and option distribution; no copied/low-value thin pages are published.

### Phase 5 — RojgarDwaar AI (existing product; improve safely)
- Keep Gemini Primary and OpenRouter fallback as the current intended routing, but verify provider/model using Worker response metadata and logs.
- Add clear AI limitations, source/date display for web-grounded answers, retry/error handling and feedback/report-answer controls.
- Add context presets for job search, eligibility explanation, NCERT learning and tool help.
- Add usage monitoring and rate-limit handling before public growth; do not promise unlimited usage.
- Never expose Gemini/OpenRouter keys in browser code.
**Acceptance:** regression tests confirm normal chat, fallback, search-quota exhaustion, provider metadata and error handling; no provider is claimed unless confirmed by runtime metadata.

### Phase 6 — Online Tools expansion
- Maintain browser-side photo/signature, scanner and image/PDF tools.
- Add carefully scoped tools such as PDF compression, image resize/crop, percentage/CGPA and age calculators only after checking browser performance and privacy.
- Clearly state file-size/type limits and whether files leave the device.
**Acceptance:** tools work on mobile and desktop, handle invalid/large files gracefully, and explain privacy and output limitations.

### Phase 7 — Accounts, saved items and personalization
- Decide whether Supabase Auth is needed for bookmarks, saved jobs, test progress and user preferences.
- Implement least-privilege row-level security, email/OTP flows, account deletion/export and consent/privacy notices.
- Keep public tools usable without mandatory login wherever practical.
**Acceptance:** security rules are tested; no private user data is exposed across accounts; auth failure does not break public pages.

### Phase 8 — Quality, SEO, analytics and monetization readiness
- Create genuinely useful, original landing pages for each category and tool; avoid doorway/thin pages.
- Add structured data only where page content qualifies; keep sitemap in sync with canonical indexable pages.
- Track privacy-conscious aggregate usage, search success, tool completion and AI errors.
- Review AdSense policy/content quality before reapplying; ads must not obstruct tools or mislead users.
- Consider paid test packs or premium features only after free product quality, payment/refund terms and support process are ready.
**Acceptance:** Search Console has no avoidable indexing errors; key journeys are measurable; policy/legal pages match actual product behavior.

## Suggested delivery order

1. Phase 0 foundation and route inventory.
2. Phase 1 Jobs portal MVP.
3. Phase 2 Admit cards/results.
4. Phase 3 Eligibility audit and safe calculator.
5. Phase 4 Education content and mock-test quality.
6. Phase 5 AI reliability and capacity controls (in parallel, without destabilizing the working flow).
7. Phase 6 tools expansion.
8. Phase 7 accounts only when required.
9. Phase 8 SEO, analytics and monetization readiness as continuous work.

## GitHub execution model

Use one issue per deliverable, with:
- Scope and non-goals.
- Files/routes/data affected.
- Acceptance criteria.
- Test steps and screenshots where relevant.
- Source/evidence requirements for job and eligibility content.
- Rollback/deployment notes.

Recommended labels: `roadmap`, `phase-0` … `phase-8`, `frontend`, `backend`, `content`, `data-quality`, `security`, `seo`, `needs-verification`.

Recommended branch pattern: `feat/jobs-portal-mvp`, `feat/eligibility-audit`, etc. Keep changes small and reviewable. Do not edit the production Worker or secrets as part of a frontend-only issue.

## First implementation milestone: Jobs Portal MVP

Deliver only:
1. Jobs landing/list page with categories and search/filter.
2. Job detail template.
3. A small set of manually verified sample notices.
4. Official-source and last-checked metadata.
5. Mobile layout, sitemap entries and smoke tests.

Do not build scraping, user accounts, paid subscriptions or bulk AI-generated job posts in this milestone.

## Open decisions before implementation

- Which region should the first Jobs MVP prioritize: all-India, North-East, or both with separate filters?
- Who will review and publish job notices, and how often?
- Should users be able to browse/save jobs without signing in? (Recommended: browse without sign-in; add saving later.)
- Which education content should launch first: NCERT Science Class 6–10 or Railway Science?
