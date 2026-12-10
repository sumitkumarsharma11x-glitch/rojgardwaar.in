# RojgarDwaar Jobs Portal MVP

This folder contains the first static All India Government Jobs MVP.

## Pages
- `index.html`: searchable/filterable jobs listing.
- `job.html?id=<id>`: reusable recruitment detail page.
- `data/jobs.json`: editorially maintained recruitment data.
- `jobs.js` and `job-detail.js`: browser-side rendering.

## Publishing a notice

Add one JSON object to `data/jobs.json` only after checking the recruiting authority's official notification and any corrigendum. Required fields:

- `id`: stable URL-safe unique identifier.
- `title`, `organization`, `category`, `status`.
- `officialNotificationUrl`: HTTPS URL to the official notification.
- `lastChecked`: ISO date (YYYY-MM-DD) when the official source was checked.

Recommended fields: `post`, `vacancies`, `qualification`, `ageLimit`, `fee`, `applicationStart`, `applicationEnd`, `selectionProcess`, `location`, `applyUrl`, `importantNotes`, `lastUpdated`, `categoryLabel`.

Allowed category values: `central`, `railway`, `ssc`, `banking`, `defence`, `state`, `other`.

Allowed status values: `open`, `upcoming`, `closed`. Update status based on the official dates; do not infer an open deadline. Use plain text such as "Not stated in notification" when the source does not provide a detail.

## Editorial safety rules

1. Never invent vacancy counts, dates, fees, age rules or eligibility.
2. Link directly to the recruiting authority's official notification and, when available, official application portal.
3. Record the date the official source was checked.
4. Re-check notices after corrigenda and application deadline changes.
5. Clearly mark expired/closed notices; do not silently delete useful historical information.
6. Do not scrape or bulk-publish unverified third-party listings.
7. RojgarDwaar is independent and is not affiliated with a government authority.

The initial dataset is intentionally empty. No live vacancy is represented as verified until an editor has checked its official source.