#!/usr/bin/env node
const fs = require("node:fs");
const jobs = JSON.parse(fs.readFileSync("jobs/data/jobs.json", "utf8"));
const sitemapPath = "sitemap.xml";
const base = "https://rojgardwaar.in";
const old = fs.readFileSync(sitemapPath, "utf8");
const escapeXml = value => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const detailPath = /^\/(?:hi\/|bn\/)?jobs\/[^/]+\.html$/;
const retained = [...old.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(match => match[1]).filter(block => {
  const loc = block.match(/<loc>(.*?)<\/loc>/);
  if (!loc) return false;
  let path;
  try { path = new URL(loc[1], base).pathname; } catch { return false; }
  return !detailPath.test(path);
});
const generated = [];
for (const job of jobs) {
  if (!job || !job.id || job.status === "closed") continue;
  const paths = ["/jobs/" + job.id + ".html", "/hi/jobs/" + job.id + ".html", "/bn/jobs/" + job.id + ".html"];
  for (let i = 0; i < paths.length; i++) {
    const alternates = paths.map((path, index) => '    <xhtml:link rel="alternate" hreflang="' + ["en-IN","hi-IN","bn-IN"][index] + '" href="' + base + path + '" />').join("\n");
    generated.push("  <url>\n    <loc>" + base + paths[i] + "</loc>\n" + alternates + (job.lastChecked ? "\n    <lastmod>" + escapeXml(job.lastChecked) + "</lastmod>" : "") + "\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>");
  }
}
const output = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + retained.map(block => "  <url>" + block + "</url>").join("\n") + (retained.length && generated.length ? "\n" : "") + generated.join("\n") + "\n</urlset>\n";
fs.writeFileSync(sitemapPath, output, "utf8");
console.log("Updated sitemap with " + generated.length + " language-specific recruitment URLs.");
