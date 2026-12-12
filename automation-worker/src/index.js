/**
 * RojgarDwaar Notification Collector
 * Collects RSS/Atom metadata into Supabase for verification.
 * It does NOT copy third-party articles or auto-publish unverified claims.
 */
import { makeDraft } from "./draft.js";
import { collectHtmlSources } from "./html-collector.js";

const CATEGORIES = [
  ["admit-card", /admit.?card|hall.?ticket/i],
  ["answer-key", /answer.?key|response.?sheet/i],
  ["result", /result|merit.?list|score.?card/i],
  ["exam-update", /exam.?date|schedule|postpon|reschedul/i],
  ["syllabus", /syllabus|exam.?pattern/i],
  ["online-form", /apply.?online|application.?form|registration/i],
  ["job", /recruitment|vacan(?:cy|cies)|notification|招募/i],
];
const xmlDecode = (s = "") => s
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
  .replace(/<[^>]*>/g, " ")
  .replace(/&amp;/g, "&").replace(/&lt;/g, "<")
  .replace(/&gt;/g, ">").replace(/&quot;/g, '"')
  .replace(/&#39;|&apos;/g, "'").replace(/&#x([\da-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h,16)))
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/\s+/g, " ").trim();
function tagValue(block, names) {
  for (const name of names) {
    const re = new RegExp("<(?:[\\w.-]+:)?"+name+"\\b[^>]*>([\\s\\S]*?)<\\/(?:[\\w.-]+:)?"+name+"\\s*>", "i");
    const m = block.match(re); if (m) return xmlDecode(m[1]);
  }
  return "";
}
function itemLink(block) {
  const atom = block.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*\/?\s*>/i);
  if (atom) return atom[1];
  return tagValue(block, ["link","guid","id"]);
}
function parseFeed(xml) {
  const blocks = xml.match(/<(?:item|entry)\b[^>]*>[\s\S]*?<\/(?:item|entry)\s*>/gi) || [];
  return blocks.map(b => ({
    title: tagValue(b, ["title"]),
    url: itemLink(b),
    summary: tagValue(b, ["description","summary","content","encoded"]).slice(0,1800),
    published_at: tagValue(b, ["pubDate","published","updated","date"]) || null
  })).filter(x => x.title && /^https?:\/\//i.test(x.url));
}
function classify(title) {
  return CATEGORIES.find(([, re]) => re.test(title))?.[0] || "other";
}
function cleanUrl(value) {
  try { const u = new URL(value); u.hash = ""; return u.toString(); } catch { return ""; }
}
async function collect(env) {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) throw new Error("Missing Supabase secrets");
  let sources = [];
  try { sources = JSON.parse(env.SOURCES_JSON || "[]"); } catch { throw new Error("SOURCES_JSON must be valid JSON"); }
  if (!Array.isArray(sources)) throw new Error("SOURCES_JSON must be an array");
  let checked=0, inserted=0, errors=[];
  for (const source of sources.slice(0,30)) {
    if (!source || !source.url || !/^https:\/\//i.test(source.url)) continue;
    try {
      const res = await fetch(source.url, {headers:{"User-Agent":"RojgarDwaarBot/1.0 (+https://rojgardwaar.in; contact: site-admin)","Accept":"application/rss+xml, application/atom+xml, application/xml, text/xml"}});
      if (!res.ok) throw new Error("Feed HTTP "+res.status);
      const xml = await res.text();
      if (xml.length > 2_000_000) throw new Error("Feed too large");
      const items = parseFeed(xml).slice(0,50); checked += items.length;
      for (const item of items) {
        const url = cleanUrl(item.url);
        if (!url) continue;
        const row = {
          title:item.title.slice(0,500), source_name:String(source.name || new URL(source.url).hostname).slice(0,160),
          source_feed:source.url, source_url:url, summary:item.summary,
          category:classify(item.title), published_at:item.published_at || null,
          status:"pending_review", language:source.language || "en",
          source_type:source.type || "official_or_authorized_feed"
        };
        const saved = await fetch(env.SUPABASE_URL.replace(/\/$/,"")+"/rest/v1/job_notifications?on_conflict=source_url", {
          method:"POST",
          headers:{"apikey":env.SUPABASE_SERVICE_ROLE_KEY,"Authorization":"Bearer "+env.SUPABASE_SERVICE_ROLE_KEY,"Content-Type":"application/json","Prefer":"resolution=ignore-duplicates,return=minimal"},
          body:JSON.stringify([row])
        });
        if (!saved.ok) throw new Error("Supabase insert HTTP "+saved.status+": "+(await saved.text()).slice(0,300));
        inserted++;
      }
    } catch(e) { errors.push({source:source.name || source.url,error:String(e.message || e)}); }
  }
  const htmlResult = await collectHtmlSources(env);
  return {checked,inserted,errors,...htmlResult};
}
export default {
  async scheduled(_event, env, ctx) { ctx.waitUntil(collect(env).then(r=>console.log("collector",JSON.stringify(r))).catch(e=>console.error("collector failed",e))); },
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/health" && request.method === "GET") return Response.json({ok:true,service:"rojgardwaar-notification-collector",mode:"RSS metadata -> Supabase pending_review"});
    if (url.pathname === "/run" && request.method === "POST") {
      if (!env.ADMIN_RUN_TOKEN || request.headers.get("Authorization") !== "Bearer "+env.ADMIN_RUN_TOKEN) return new Response("Unauthorized",{status:401});
      try { return Response.json({ok:true,...await collect(env)}); }
      catch(e) { return Response.json({ok:false,error:e.message},{status:500}); }
    }
    if (url.pathname === "/draft" && request.method === "POST") {
      if (!env.ADMIN_RUN_TOKEN || request.headers.get("Authorization") !== "Bearer " + env.ADMIN_RUN_TOKEN) return new Response("Unauthorized",{status:401});
      try { const body=await request.json(); if (!body.id) return Response.json({ok:false,error:"id is required"},{status:400}); return Response.json(await makeDraft(env,body.id)); }
      catch(e) { return Response.json({ok:false,error:e.message},{status:400}); }
    }
    return new Response("Not found",{status:404});
  }
};
