/**
 * Official HTML notice collector.
 * Only configured official pages are fetched. Links must stay on an explicitly
 * allowed host, and dated notice entries older than the lookback are ignored.
 * HTML records are metadata-only and always enter pending_review.
 */
const NOTICE_WORDS = /recruit|vacan|advertisement|notification|admit.?card|hall.?ticket|result|merit|answer.?key|response.?sheet|exam.?date|schedule|postpon|reschedul|application|selection|document.?verification|interview|corrigendum|notice|press.?release/i;

function decodeHtml(value = "") {
  return value
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&").replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">").replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/\s+/g, " ").trim();
}

function parseDate(text) {
  const month = "(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)";
  const patterns = [
    new RegExp("\\b(\\d{1,2})[\\s,/-]+" + month + "[\\s,/-]+(20\\d{2})\\b", "i"),
    /\b(20\d{2})[-/](\d{1,2})[-/](\d{1,2})\b/,
    /\b(\d{1,2})[-/](\d{1,2})[-/](20\d{2})\b/
  ];
  for (let i = 0; i < patterns.length; i++) {
    const m = text.match(patterns[i]);
    if (!m) continue;
    let d;
    if (i === 0) d = new Date(m[1] + " " + m[2] + " " + m[3] + " 12:00:00 UTC");
    else if (i === 1) d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12));
    else d = new Date(Date.UTC(Number(m[3]), Number(m[2]) - 1, Number(m[1]), 12));
    if (!Number.isNaN(d.getTime())) return d.toISOString();
  }
  return null;
}

function classify(title) {
  if (/admit.?card|hall.?ticket/i.test(title)) return "admit-card";
  if (/answer.?key|response.?sheet/i.test(title)) return "answer-key";
  if (/result|merit.?list|score.?card/i.test(title)) return "result";
  if (/exam.?date|schedule|postpon|reschedul|interview|document.?verification/i.test(title)) return "exam-update";
  if (/apply.?online|application.?form|registration/i.test(title)) return "online-form";
  if (/recruit|vacan|advertisement|notification/i.test(title)) return "job";
  return "other";
}

function parseAnchors(html, pageUrl, source) {
  const output = [];
  const anchorRe = /<a\b([^>]*?)href\s*=\s*(["'])(.*?)\2([^>]*)>([\s\S]*?)<\/a\s*>/gi;
  let match;
  while ((match = anchorRe.exec(html)) && output.length < 120) {
    const title = decodeHtml(match[5]);
    if (!title || title.length < 12 || !NOTICE_WORDS.test(title)) continue;
    let target;
    try { target = new URL(match[3].replace(/&amp;/g, "&"), pageUrl); } catch { continue; }
    if (target.protocol !== "https:") continue;
    const allowed = new Set([new URL(pageUrl).hostname, ...(source.allowed_hosts || [])].map(x => String(x).toLowerCase()));
    if (!allowed.has(target.hostname.toLowerCase())) continue;
    if (/javascript:|mailto:|tel:/i.test(match[3])) continue;

    const start = Math.max(0, match.index - 900);
    const end = Math.min(html.length, anchorRe.lastIndex + 500);
    const nearby = decodeHtml(html.slice(start, end));
    const publishedAt = parseDate(title + " " + nearby);
    if (!publishedAt) continue;
    const ageDays = (Date.now() - new Date(publishedAt).getTime()) / 86400000;
    if (ageDays < -1 || ageDays > Number(source.lookback_days || 21)) continue;

    target.hash = "";
    output.push({
      title: title.slice(0, 500),
      url: target.toString(),
      summary: (nearby || title).slice(0, 1800),
      published_at: publishedAt
    });
  }
  return output;
}

export async function collectHtmlSources(env) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) throw new Error("Missing Supabase secrets");
  let sources = [];
  try { sources = JSON.parse(env.HTML_SOURCES_JSON || "[]"); }
  catch { throw new Error("HTML_SOURCES_JSON must be valid JSON"); }
  if (!Array.isArray(sources) || !sources.length) return { htmlChecked: 0, htmlInserted: 0, htmlErrors: [], htmlMessage: "No HTML sources configured" };

  let htmlChecked = 0, htmlInserted = 0;
  const htmlErrors = [];
  for (const source of sources.slice(0, 25)) {
    if (!source || source.official !== true || !source.url || !/^https:\/\//i.test(source.url)) continue;
    try {
      const page = new URL(source.url);
      const allowedHosts = new Set([page.hostname, ...(source.allowed_hosts || [])].map(x => String(x).toLowerCase()));
      const response = await fetch(source.url, {
        headers: {
          "User-Agent": "RojgarDwaarBot/1.0 (+https://rojgardwaar.in)",
          "Accept": "text/html,application/xhtml+xml"
        },
        redirect: "follow"
      });
      if (!response.ok) throw new Error("Page HTTP " + response.status);
      const finalUrl = new URL(response.url);
      if (finalUrl.protocol !== "https:" || !allowedHosts.has(finalUrl.hostname.toLowerCase())) throw new Error("Redirect left official host allowlist");
      const html = await response.text();
      if (html.length > 3_000_000) throw new Error("HTML page too large");
      const items = parseAnchors(html, response.url, source);
      htmlChecked += items.length;
      for (const item of items) {
        const row = {
          title: item.title,
          source_name: String(source.name || page.hostname).slice(0, 160),
          source_feed: source.url,
          source_url: item.url,
          summary: item.summary,
          category: classify(item.title),
          published_at: item.published_at,
          status: "pending_review",
          language: source.language || "en",
          source_type: "official_html_notice"
        };
        const saved = await fetch(env.SUPABASE_URL.replace(/\/$/, "") + "/rest/v1/job_notifications?on_conflict=source_url", {
          method: "POST",
          headers: {
            "apikey": env.SUPABASE_SERVICE_ROLE_KEY,
            "Authorization": "Bearer " + env.SUPABASE_SERVICE_ROLE_KEY,
            "Content-Type": "application/json",
            "Prefer": "resolution=ignore-duplicates,return=minimal"
          },
          body: JSON.stringify([row])
        });
        if (!saved.ok) throw new Error("Supabase insert HTTP " + saved.status + ": " + (await saved.text()).slice(0, 250));
        htmlInserted++;
      }
    } catch (error) {
      htmlErrors.push({ source: source.name || source.url, error: String(error.message || error) });
    }
  }
  return { htmlChecked, htmlInserted, htmlErrors };
}
