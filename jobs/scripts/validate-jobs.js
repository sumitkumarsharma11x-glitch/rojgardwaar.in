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
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("Validated " + jobs.length + " unique recruitment records.");
