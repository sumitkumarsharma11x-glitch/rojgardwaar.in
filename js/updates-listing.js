(() => {
  const root = document.querySelector("[data-post-listing]");
  if (!root) return;
  const type = root.dataset.postListing;
  const lang = (document.documentElement.lang || "en").slice(0,2);
  const field = (post,key) => post[key + (lang === "hi" ? "Hi" : lang === "bn" ? "Bn" : "")] || post[key] || "";
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  const empty = lang === "hi" ? "इस श्रेणी में अभी कोई सत्यापित पोस्ट प्रकाशित नहीं है।" : lang === "bn" ? "এই বিভাগে বর্তমানে কোনও যাচাইকৃত পোস্ট প্রকাশিত হয়নি।" : "No verified posts are currently published in this category.";
  fetch("/jobs/data/posts.json").then(response => { if (!response.ok) throw Error("Post registry unavailable"); return response.json(); }).then(posts => {
    if (!Array.isArray(posts)) throw Error("Invalid post registry");
    const live = posts.filter(post => post && post.status === "published" && post.id && post.title && post.officialUrl && post.updatedAt);
    const items = live.filter(post => type === "all-updates" ? post.postType !== "job" : post.postType === type)
      .sort((a,b) => String(b.publishedAt || b.updatedAt).localeCompare(String(a.publishedAt || a.updatedAt)));
    root.innerHTML = items.length ? '<ul class="rd-post-list">' + items.map(post => '<li><a href="' + esc(post.url || ("/jobs/" + encodeURIComponent(post.id) + ".html")) + '">' + esc(field(post,"title")) + '</a></li>').join("") + '</ul>' : '<p class="notice">' + empty + '</p>';
  }).catch(() => { root.innerHTML = '<p class="notice">' + empty + '</p>'; });
})();