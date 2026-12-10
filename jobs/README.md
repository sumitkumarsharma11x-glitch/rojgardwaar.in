# RojgarDwaar Jobs Portal MVP

This folder contains the first static All India Government Jobs MVP.

## Pages
- `index.html`: searchable/filterable jobs listing.
- `job.html?id=<id>`: reusable recruitment detail page.
- `data/jobs.json`: editorially maintained recruitment data.
- `jobs.js` and `job-detail.js`: browser-side rendering.

## Language support

- English listing: `/jobs/`
- Hindi listing: `/hi/jobs/`
- Bengali listing: `/bn/jobs/`
- Hindi pages use `Hi`-suffixed fields such as `titleHi`, `organizationHi`, `qualificationHi`, `postHi`, `ageLimitHi`, `feeHi`, `applicationStartHi`, `applicationEndHi`, `selectionProcessHi`, `locationHi`, and `importantNotesHi`; if absent, English text is used as a fallback.
- Add and proofread Hindi translations before publishing a notice to Hindi readers.
- Bengali pages share the same reviewed notice dataset and show Bengali fields (`titleBn`, `organizationBn`, `qualificationBn`, etc.) when supplied; otherwise they fall back to the English field. Add and proofread Bengali translations before publishing a notice to Bengali readers.
- Detail-page translation fields can use the `Bn` suffix, including `postBn`, `vacanciesBn`, `ageLimitBn`, `feeBn`, `applicationStartBn`, `applicationEndBn`, `selectionProcessBn`, `locationBn`, and `importantNotesBn`.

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

## Search indexing

- While `data/jobs.json` is empty, all three listing pages use `noindex,follow` and are omitted from `sitemap.xml` to avoid indexing thin, empty listing pages.
- After at least one fully verified notice is published and the English, Hindi, and Bengali listings have useful content, change the listing pages to `index,follow` and add their canonical URLs back to `sitemap.xml`.
- Keep individual query-based detail pages `noindex,follow`; they are parameterized URLs and should not be submitted as separate sitemap entries.