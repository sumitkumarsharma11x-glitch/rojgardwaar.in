#!/usr/bin/env node
const fs = require("node:fs");
const jobs = JSON.parse(fs.readFileSync("jobs/data/jobs.json", "utf8"));
const errors = [];
const ids = new Set();
for (const [index, job] of jobs.entries()) {
  const label = job.id || "record " + (index + 1);
  if (!job.id || ids.has(job.id)) errors.push(label + ": missing or duplicate id");
  ids.add(job.id);
  for (const key of ["title", "organization", "category", "status", "officialNotificationUrl", "lastChecked"]) {
    if (!job[key]) errors.push(label + ": missing " + key);
  }
  if (!["central", "state"].includes(job.region)) errors.push(label + ": region must be central or state");
  if (job.region === "state" && !["west-bengal", "jharkhand", "bihar"].includes(job.state)) errors.push(label + ": state record needs a supported state key");
  if (job.region === "central" && job.state) errors.push(label + ": central recruitment must not be classified as a state recruitment");
  if (!["open", "upcoming", "closed"].includes(job.status)) errors.push(label + ": invalid status");
  for (const key of ["officialNotificationUrl", "applyUrl"]) {
    if (job[key] && !/^https:\/\//i.test(job[key])) errors.push(label + ": " + key + " must use HTTPS");
  }
  for (const key of ["titleHi", "titleBn", "organizationHi", "organizationBn"]) {
    if (!job[key]) errors.push(label + ": missing language field " + key);
  }
}
for (const job of jobs) {
  if (!job.id || job.status === "closed") continue;
  for (const [dir, lang] of [["jobs", "en"], ["hi/jobs", "hi"], ["bn/jobs", "bn"]]) {
    const page = dir + "/" + job.id + ".html";
    if (!fs.existsSync(page)) errors.push(job.id + ": missing generated page " + page);
    else {
      const html = fs.readFileSync(page, "utf8");
      if (!html.includes('<html lang="' + lang + '">')) errors.push(page + ": incorrect language declaration");
      if (!html.includes('rel="canonical"')) errors.push(page + ": missing canonical");
      if (!html.includes("hreflang=")) errors.push(page + ": missing language alternates");
    }
  }
}
const sitemap = fs.readFileSync("sitemap.xml", "utf8");
if (!sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"')) errors.push("sitemap: missing XHTML namespace");
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
if (new Set(urls).size !== urls.length) errors.push("sitemap: duplicate URLs");
for (const job of jobs.filter(item => item.status !== "closed")) {
  for (const path of ["/jobs/" + job.id + ".html", "/hi/jobs/" + job.id + ".html", "/bn/jobs/" + job.id + ".html"]) {
    if (!urls.includes("https://rojgardwaar.in" + path)) errors.push(job.id + ": sitemap missing " + path);
  }
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("Validated " + jobs.length + " unique recruitment records.");
