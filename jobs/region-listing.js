(() => {
  const root = document.querySelector("[data-region-list]");
  if (!root) return;
  const region = root.dataset.region;
  const lang = (document.documentElement.lang || "en").slice(0, 2);
  const latest = root.querySelector("[data-latest-items]");
  const latestCount = root.querySelector("[data-latest-count]");
  if (!latest || !latestCount) return;
  const openSection = document.querySelector("[data-open-items]")?.closest(".results");
  if (openSection) openSection.remove();
  const labels = {
    en: { empty: "No verified recruitment notices are currently listed for this region." },
    hi: { empty: "इस क्षेत्र के लिए अभी कोई सत्यापित भर्ती सूचना उपलब्ध नहीं है।" },
    bn: { empty: "এই অঞ্চলের জন্য বর্তমানে কোনও যাচাইকৃত নিয়োগের বিজ্ঞপ্তি নেই।" }
  };
  const L = labels[lang] || labels.en;
  const field = (job, key) => job[key + (lang === "hi" ? "Hi" : lang === "bn" ? "Bn" : "")] || job[key] || "";
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const matches = job => region === "central" ? job.region === "central" : job.region === "state" && job.state === region;
  const card = job => {
    const url = (lang === "en" ? "/jobs/" : "/" + lang + "/jobs/") + encodeURIComponent(job.id) + ".html";
    return '<li><a href="' + url + '">' + esc(field(job, "title")) + '</a></li>';
  };
  fetch("/jobs/data/jobs.json").then(response => {
    if (!response.ok) throw Error("Job data unavailable");
    return response.json();
  }).then(data => {
    if (!Array.isArray(data)) throw Error("Invalid job data");
    const jobs = data.filter(job => job && job.id && job.title && job.officialNotificationUrl && matches(job))
      .sort((a, b) => String(b.publishedAt || b.lastUpdated || b.lastChecked || "").localeCompare(String(a.publishedAt || a.lastUpdated || a.lastChecked || "")));
    latestCount.textContent = jobs.length;
    latest.innerHTML = jobs.length ? '<ul class="rd-post-list">' + jobs.map(card).join("") + '</ul>' : '<p class="notice">' + esc(L.empty) + '</p>';
  }).catch(() => {
    latestCount.textContent = "—";
    latest.innerHTML = '<p class="notice">' + esc(L.empty) + '</p>';
  });
})();