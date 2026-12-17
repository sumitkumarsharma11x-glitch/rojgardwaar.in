(() => {
  "use strict";
  const lang = (document.documentElement.lang || "en").slice(0, 2);
  const copy = {
    en: {loading:"Loading updates…", empty:"No verified updates are currently available in this category.", latest:"Latest job updates", result:"No verified result updates are currently available.", jobMore:"View all jobs →", resultMore:"View all results →", admitMore:"View all Admit Cards →", answerMore:"View all Answer Keys →", last:"Updated: "},
    hi: {loading:"अपडेट लोड हो रहे हैं…", empty:"इस श्रेणी में अभी कोई सत्यापित अपडेट उपलब्ध नहीं है।", result:"अभी कोई सत्यापित Result अपडेट उपलब्ध नहीं है।", jobMore:"सभी नौकरियाँ देखें →", resultMore:"सभी Result देखें →", admitMore:"सभी Admit Card देखें →", answerMore:"सभी Answer Key देखें →", last:"अपडेट: "},
    bn: {loading:"আপডেট লোড হচ্ছে…", empty:"এই বিভাগে বর্তমানে কোনও যাচাইকৃত আপডেট নেই।", result:"বর্তমানে কোনও যাচাইকৃত ফলাফলের আপডেট নেই।", jobMore:"সব চাকরি দেখুন →", resultMore:"সব ফলাফল দেখুন →", admitMore:"সব Admit Card দেখুন →", answerMore:"সব Answer Key দেখুন →", last:"আপডেট: "}
  }[lang] || null;
  const t = copy || {loading:"Loading updates…",empty:"No verified updates are currently available.",result:"No verified results are currently available.",jobMore:"View all jobs →",resultMore:"View all results →",admitMore:"View all Admit Cards →",answerMore:"View all Answer Keys →",last:"Updated: "};
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const title = post => post["title" + (lang === "hi" ? "Hi" : lang === "bn" ? "Bn" : "")] || post.title || post.id;
  const href = post => {
    if (post.url) {
      const clean = post.url.startsWith("/") ? post.url : "/" + post.url;
      if (lang === "hi") return clean.startsWith("/hi/") ? clean : "/hi" + clean;
      if (lang === "bn") return clean.startsWith("/bn/") ? clean : "/bn" + clean;
      return clean;
    }
    const base = post.postType === "job" ? "/jobs/" : "/updates/";
    const path = base + encodeURIComponent(post.id) + ".html";
    return lang === "hi" ? "/hi" + path : lang === "bn" ? "/bn" + path : path;
  };
  const renderList = (id, posts, emptyText) => {
    const root = document.getElementById(id);
    if (!root) return;
    root.innerHTML = posts.length
      ? posts.map(post => '<li><a href="' + esc(href(post)) + '">' + esc(title(post)) + '</a></li>').join("")
      : '<li class="home-status-empty">' + esc(emptyText || t.empty) + '</li>';
  };
  ["home-job-list","home-result-list","home-admit-list","home-answer-list"].forEach(id => {
    const node = document.getElementById(id);
    if (node) node.innerHTML = '<li class="home-status-loading">' + esc(t.loading) + '</li>';
  });
  fetch("/jobs/data/posts.json", {cache:"no-cache"})
    .then(response => { if (!response.ok) throw new Error("Registry request failed"); return response.json(); })
    .then(posts => {
      if (!Array.isArray(posts)) throw new Error("Invalid posts registry");
      const live = posts.filter(post => post && post.status === "published" && post.id && post.title && post.officialUrl && post.updatedAt)
        .sort((a,b) => String(b.publishedAt || b.updatedAt).localeCompare(String(a.publishedAt || a.updatedAt)));
      renderList("home-job-list", live.filter(post => post.postType === "job").slice(0,8));
      renderList("home-result-list", live.filter(post => post.postType === "result").slice(0,6), t.result);
      renderList("home-admit-list", live.filter(post => post.postType === "admit-card").slice(0,6));
      renderList("home-answer-list", live.filter(post => post.postType === "answer-key").slice(0,6));
    })
    .catch(error => {
      console.error("Homepage status board could not load:", error);
      ["home-job-list","home-result-list","home-admit-list","home-answer-list"].forEach(id => {
        const node = document.getElementById(id);
        if (node) node.innerHTML = '<li class="home-status-empty">' + esc(t.empty) + '</li>';
      });
    });
  const lead = document.querySelector(".home-status-board .rd-lead");
  const heading = document.getElementById("home-status-title");
  if (lang === "en") {
    if (heading) heading.textContent = "Latest Updates";
    if (lead) lead.textContent = "Browse the latest verified job, Admit Card, Answer Key and Result updates in one place.";
  } else if (lang === "bn") {
    if (heading) heading.textContent = "সর্বশেষ আপডেট";
    if (lead) lead.textContent = "সর্বশেষ যাচাইকৃত চাকরি, Admit Card, Answer Key ও ফলাফলের আপডেট এক জায়গায় দেখুন।";
  }
  const moreLinks = document.querySelectorAll(".home-status-column .home-status-more");
  const labels = lang === "hi" ? [t.jobMore,t.resultMore,t.admitMore,t.answerMore] : lang === "bn" ? ["সব চাকরি দেখুন →","সব ফলাফল দেখুন →","সব Admit Card দেখুন →","সব Answer Key দেখুন →"] : [t.jobMore,t.resultMore,t.admitMore,t.answerMore];
  moreLinks.forEach((link,index) => { if (labels[index]) link.textContent = labels[index]; });
})();
