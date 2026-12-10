(() => {
  const root = document.getElementById("job-detail");
  const escapeHTML = value => String(value ?? "Not stated in notification").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  if (!id) { root.innerHTML = '<p class="notice">No recruitment was selected. <a href="./">Browse all jobs</a>.</p>'; return; }

  fetch("./data/jobs.json").then(response => {
    if (!response.ok) throw new Error("Could not load job data");
    return response.json();
  }).then(jobs => {
    const job = Array.isArray(jobs) ? jobs.find(item => item.id === id) : null;
    if (!job) { root.innerHTML = '<p class="notice">This notice is not available or has been removed. <a href="./">Return to jobs</a>.</p>'; return; }
    const fields = [
      ["Recruiting body",job.organization],["Post",job.post],["Vacancies",job.vacancies],
      ["Qualification",job.qualification],["Age limit",job.ageLimit],["Application fee",job.fee],
      ["Application opens",job.applicationStart],["Last date",job.applicationEnd],
      ["Selection process",job.selectionProcess],["Location",job.location]
    ];
    const facts = fields.map(([label,value]) => `<div class="fact"><small>${escapeHTML(label)}</small><strong>${escapeHTML(value)}</strong></div>`).join("");
    const officialUrl = typeof job.officialNotificationUrl === "string" && /^https:\/\//i.test(job.officialNotificationUrl) ? job.officialNotificationUrl : "";
    const applyUrl = typeof job.applyUrl === "string" && /^https:\/\//i.test(job.applyUrl) ? job.applyUrl : "";
    root.innerHTML = `
      <span class="pill">${escapeHTML(job.categoryLabel || job.category)}</span>
      <h1>${escapeHTML(job.title)}</h1><p>${escapeHTML(job.organization)} · ${escapeHTML(job.location || "India")}</p>
      <div class="facts">${facts}</div>
      <h2>Important information</h2><p>${escapeHTML(job.importantNotes)}</p>
      <h2>Official sources</h2>
      <p>Last checked: <strong>${escapeHTML(job.lastChecked)}</strong> · Updated: <strong>${escapeHTML(job.lastUpdated || job.lastChecked)}</strong></p>
      ${officialUrl ? `<a class="apply-link" href="${escapeHTML(officialUrl)}" target="_blank" rel="noopener noreferrer">Official notification ↗</a>` : ""}
      ${applyUrl ? `<a class="apply-link" href="${escapeHTML(applyUrl)}" target="_blank" rel="noopener noreferrer">Official application portal ↗</a>` : ""}
      <p class="notice">This is an independent summary. The official notification and any corrigendum take precedence.</p>`;
    document.title = job.title + " | RojgarDwaar";
  }).catch(() => { root.innerHTML = '<p class="notice">Recruitment details could not be loaded. Please try again later.</p>'; });
})();