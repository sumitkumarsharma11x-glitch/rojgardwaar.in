# RojgarDwaar Jobs Portal — SEO and editorial quality rules

## Public pages
- English listing: /jobs/
- Hindi listing: /hi/jobs/
- Bengali listing: /bn/jobs/
- Applicant verification guides: /jobs/verify-notification.html, /hi/jobs/verify-notification.html, /bn/jobs/verify-notification.html
- The three guide pages are original, indexable evergreen guidance and are listed in sitemap.xml.
- The three job listing pages remain noindex while the active dataset is small. Individual static detail pages are indexable only after the official notice has been checked and the page has been generated from the verified record.

## Publishing a recruitment notice
Only publish after an editor has opened the recruiting authority's official notification and checked any corrigendum/revised notice. Required data:
- stable unique id, accurate title, organization, category and status
- officialNotificationUrl (HTTPS official source)
- lastChecked (YYYY-MM-DD)
- applicationStart/applicationEnd when stated in the official notice
- application URL only when linked by the recruiting authority
- qualification, age limit, fee, selection process, location and vacancy count only when stated by the source

Never guess missing details. Write “Not stated in the official notification” where appropriate. Record source title/number and source checked date in the editorial record. Re-check live notices on a documented schedule and immediately after an official correction or deadline extension.

## Minimum useful-content standard for each job detail page
A published detail page must contain meaningful, human-reviewed information beyond a copied notice or a short summary:
1. Recruitment authority and official notice number/date.
2. Posts and vacancy breakdown, if published by the authority.
3. Eligibility explained clearly: education, age cut-off date, category relaxation and other conditions.
4. Application dates, fee and payment exemptions.
5. Selection stages and exam/skill/physical requirements, if stated.
6. Required documents and application steps based on the official notice.
7. Official notification and official apply link.
8. Last checked/updated date, correction history and a visible note that the official notice prevails.
9. Original editorial explanation: who may find the post relevant, common eligibility pitfalls, and what applicants should double-check. Do not pad pages with generic text.
10. Reviewed English/Hindi/Bengali translations; do not machine-publish unreviewed or incomplete translations.

Do not publish a thin page simply to target a keyword. If the source does not contain enough verified information, wait rather than invent content.

## SEO rules
- Use one descriptive, human-readable title and meta description per page.
- Use a stable canonical URL for each language version and reciprocal hreflang links only between equivalent, fully translated pages.
- Keep parameter-based template URLs such as job.html?id=... noindex and out of the sitemap. The listing cards should link to the generated static detail pages (for example, /jobs/upsc-nda-na-i-2027.html).
- Generate unique static HTML pages for each verified notice and language version. Run `node jobs/scripts/generate-static-pages.js` from the repository root after updating jobs/data/jobs.json. Pages include server-rendered content, self-canonical URLs, reciprocal hreflang, and direct official links. Do not add structured data unless it accurately describes the visible content and meets the relevant search feature rules.
- Do not add empty listing pages or expired placeholder pages to the sitemap.
- Add a page to sitemap only after it is live, returns HTTP 200, is canonical, indexable and has substantial reviewed content.
- Use internal links from listings, relevant guides and category pages; avoid orphan pages.
- Do not add fake ratings, review markup, salary figures, vacancy counts, deadlines or “open now” claims.

## AdSense and trust safeguards
- No ad code or ad placement on empty, error, loading-only or thin pages.
- Keep ads visually separate from navigation, filters, official apply links and download/action controls. Never disguise ads as job cards or buttons, and never encourage ad clicks.
- Do not place ads where accidental clicks are likely, including immediately beside application buttons or form controls.
- Clearly identify RojgarDwaar as an independent information platform, not a government authority.
- Maintain working About, Contact, Privacy Policy, Terms and Disclaimer pages with accurate descriptions of actual data collection, cookies, analytics, account features and advertising.
- No copied bulk feeds, scraped notices, fabricated vacancies, misleading claims or guaranteed-selection language.
- A policy checklist reduces avoidable risk but cannot guarantee AdSense approval.

## Current dataset status
The current dataset contains seven recruitment records as of 2026-12-14: UPSC NDA-I 2027, UPSC CDS-I 2027, CSIR MTS 2026, CSIR-CMERI Durgapur project engagement PRCT/06/2026, Purulia AYUSH RBSK Medical Officer reopening, and Purulia CMOH multiple contractual posts (Memo CMOH/Samiti/1105). Each record has English, Hindi and Bengali static detail pages generated from the same data. Records use explicit `region` metadata (`central` or `state`) and a `state` key for state-level recruitment; do not infer a state's category from a posting address. Keep listing pages noindex until the listing contains enough current, reviewed information to be useful on its own. Re-check deadlines, walk-in schedules and corrigenda before extending or renewing a notice.


## Exam updates
- English index: /updates/
- Hindi index: /hi/updates/
- Bengali index: /bn/updates/
- Current verified articles: UPSC EPFO APFC e-Admit Card (20 December 2026) and TNPSC Combined Technical Services Interview Posts Hall Ticket (18–21 December 2026).
- Keep admit-card and exam-schedule updates separate from recruitment records. Re-check official portals before changing status or dates.


## Regional job hubs (added 2026-12-13)
- Central Government: /jobs/central/, /hi/jobs/central/, /bn/jobs/central/
- West Bengal: /jobs/west-bengal/, /hi/jobs/west-bengal/, /bn/jobs/west-bengal/
- Jharkhand: /jobs/jharkhand/, /hi/jobs/jharkhand/, /bn/jobs/jharkhand/
- Bihar: /jobs/bihar/, /hi/jobs/bihar/, /bn/jobs/bihar/
- Each hub is a translated, indexable directory of relevant recruitment bodies and applicant checks. The hubs link to the general verified-notice listing and language-specific exam-updates index.
- The main Jobs listing remains noindex while its active dataset is small. Regional hubs must not imply that all listed boards have an active vacancy.
- Regional hubs now read the Master Jobs Database using explicit `region` and `state` fields. Central institutions located in West Bengal remain in the Central hub; only state-level West Bengal recruitment appears in the West Bengal hub. Jharkhand and Bihar hubs show an empty state until records are verified and added.
- Keep the central-vs-state distinction based on the recruiting authority and service, not merely the job's physical posting location. A central institute located in West Bengal remains a central recruitment.
- Daily editorial priority: Central Government first, followed by West Bengal, Jharkhand and Bihar. Target mix: 4 central and 4 state articles per day when verified updates are available; shift unused slots to another verified region rather than inventing or duplicating news.
- Publish every article in reviewed English, Hindi and Bengali. Each version must preserve the same facts, dates, eligibility, source links and correction history.
