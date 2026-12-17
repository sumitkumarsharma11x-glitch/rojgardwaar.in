(() => {
  const root = document.querySelector("[data-region-list]");
  if (!root) return;
  const region = root.dataset.region;
  const lang = (document.documentElement.lang || "en").slice(0, 2);
  const latest = root.querySelector("[data-latest-items], [data-region-items]");
  const latestCount = root.querySelector("[data-latest-count], [data-region-count]");
  if (!latest || !latestCount) return;
  const labels = {
    en: { empty: "No verified recruitment notices are currently listed for this region.", updateEmpty: "No verified state-specific updates are currently published." },
    hi: { empty: "इस क्षेत्र के लिए अभी कोई सत्यापित भर्ती सूचना उपलब्ध नहीं है।", updateEmpty: "इस राज्य के लिए अभी कोई सत्यापित परीक्षा अपडेट प्रकाशित नहीं है।" },
    bn: { empty: "এই অঞ্চলের জন্য বর্তমানে কোনও যাচাইকৃত নিয়োগের বিজ্ঞপ্তি নেই।", updateEmpty: "এই রাজ্যের জন্য বর্তমানে কোনও যাচাইকৃত পরীক্ষার আপডেট প্রকাশিত হয়নি।" }
  };
  const L = labels[lang] || labels.en;
  const field = (post, key) => post[key + (lang === "hi" ? "Hi" : lang === "bn" ? "Bn" : "")] || post[key] || "";
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const matchesJob = post => post.postType === "job" && (region === "central" ? post.region === "central" : post.region === "state" && Array.isArray(post.states) && post.states.includes(region));
  const matchesStateUpdate = post => post.status === "published" && post.postType !== "job" && (region === "central" ? post.region === "central" : Array.isArray(post.states) && post.states.includes(region));
  const href = post => post.url || ((lang === "en" ? "/jobs/" : "/" + lang + "/jobs/") + encodeURIComponent(post.id) + ".html");
  const list = items => items.length ? '<ul class="rd-post-list">' + items.map(post => '<li><a href="' + esc(href(post)) + '">' + esc(field(post, "title")) + '</a></li>').join("") + '</ul>' : '<p class="notice">' + esc(L.updateEmpty) + '</p>';
  fetch("/jobs/data/posts.json").then(response => {
    if (!response.ok) throw Error("Post registry unavailable");
    return response.json();
  }).then(data => {
    if (!Array.isArray(data)) throw Error("Invalid post registry");
    const live = data.filter(post => post && post.status === "published" && post.id && post.title && post.officialUrl && post.updatedAt);
    const jobs = live.filter(matchesJob).sort((a,b) => String(b.publishedAt || b.updatedAt).localeCompare(String(a.publishedAt || a.updatedAt)));
    latestCount.textContent = jobs.length;
    latest.innerHTML = jobs.length ? list(jobs) : '<p class="notice">' + esc(L.empty) + '</p>';
    const sectionMap = [
      { type: "admit-card", pattern: /^(all )?admit cards?$/i },
      { type: "result", pattern: /^(all )?(exam )?results?$/i },
      { type: "answer-key", pattern: /^(all )?answer keys?$/i }
    ];
    let foundTypes = new Set();
    root.parentElement.querySelectorAll("section.results").forEach(section => {
      const heading = section.querySelector(".results-heading h2");
      if (!heading) return;
      const match = sectionMap.find(item => item.pattern.test(heading.textContent.trim()));
      if (!match) return;
      const target = section.querySelector(".job-list");
      if (!target) return;
      foundTypes.add(match.type);
      const items = live.filter(post => post.postType === match.type && matchesStateUpdate(post))
        .sort((a,b) => String(b.publishedAt || b.updatedAt).localeCompare(String(a.publishedAt || a.updatedAt)));
      target.innerHTML = list(items);
    });
    if (foundTypes.size < 3) {
      const labels = lang === "hi"
        ? { "admit-card": "Admit Card", result: "Exam Results", "answer-key": "Answer Keys" }
        : lang === "bn"
          ? { "admit-card": "Admit Card", result: "পরীক্ষার ফলাফল", "answer-key": "Answer Key" }
          : { "admit-card": "All Admit Cards", result: "All Exam Results", "answer-key": "All Answer Keys" };
      const anchor = root;
      sectionMap.filter(item => !foundTypes.has(item.type)).forEach(item => {
        const section = document.createElement("section");
        section.className = "results";
        const items = live.filter(post => post.postType === item.type && matchesStateUpdate(post))
          .sort((a,b) => String(b.publishedAt || b.updatedAt).localeCompare(String(a.publishedAt || a.updatedAt)));
        section.innerHTML = '<div class="results-heading"><h2>' + labels[item.type] + '</h2></div><div class="job-list">' + list(items) + '</div>';
        anchor.insertAdjacentElement("afterend", section);
      });
    }
  }).catch(() => {
    latestCount.textContent = "—";
    latest.innerHTML = '<p class="notice">' + esc(L.empty) + '</p>';
  });
})();