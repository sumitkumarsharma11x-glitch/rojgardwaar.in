(() => {
  const list = document.getElementById("job-list");
  const search = document.getElementById("job-search");
  const category = document.getElementById("category-filter");
  const status = document.getElementById("status-filter");
  const count = document.getElementById("result-count");
  const clear = document.getElementById("clear-filters");
  const lang = (document.documentElement.lang || "en").slice(0,2);
  let jobs = [];

  const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const field = (job, key) => job[key + (lang === "hi" ? "Hi" : lang === "bn" ? "Bn" : "")] || job[key] || "";
  const labels = {
    en:{open:"Applications open",upcoming:"Upcoming",closed:"Applications closed",qualification:"Qualification",lastChecked:"Last verified"},
    hi:{open:"आवेदन जारी",upcoming:"जल्द शुरू",closed:"आवेदन बंद",qualification:"योग्यता",lastChecked:"अंतिम जाँच"},
    bn:{open:"আবেদন চলছে",upcoming:"শীঘ্রই শুরু",closed:"আবেদন বন্ধ",qualification:"যোগ্যতা",lastChecked:"শেষ যাচাই"}
  }[lang] || {open:"Applications open",upcoming:"Upcoming",closed:"Applications closed",qualification:"Qualification",lastChecked:"Last verified"};
  const statusLabel = value => labels[value] || (lang==="hi"?"स्थिति जाँचें":lang==="bn"?"অবস্থা যাচাই করুন":"Status to be confirmed");

  function render() {
    const term = search.value.trim().toLowerCase();
    const filtered = jobs.filter(job => {
      const haystack = [field(job,"title"),field(job,"organization"),job.title,job.organization,job.category,field(job,"qualification"),field(job,"location")].join(" ").toLowerCase();
      return (!term || haystack.includes(term)) &&
        (category.value === "all" || job.category === category.value) &&
        (status.value === "all" || job.status === status.value);
    });
    count.textContent = filtered.length + (filtered.length === 1 ? (lang==="hi"?" सूचना":lang==="bn"?" বিজ্ঞপ্তি":" notice") : (lang==="hi"?" सूचनाएँ":lang==="bn"?" বিজ্ঞপ্তি":" notices"));
    if (!filtered.length) {
      list.innerHTML = jobs.length
        ? (lang==="hi" ? '<p class="notice">इस फ़िल्टर से कोई भर्ती नहीं मिली। खोज बदलें या फ़िल्टर हटाएँ।</p>' : lang==="bn" ? '<p class="notice">এই ফিল্টারে কোনও বিজ্ঞপ্তি মেলেনি। অনুসন্ধান বদলান বা ফিল্টার মুছুন।</p>' : '<p class="notice">No notices match these filters. Try another search or clear the filters.</p>')
        : (lang==="hi" ? '<p class="notice">अभी सत्यापित भर्ती सूचनाएँ उपलब्ध नहीं हैं।</p>' : lang==="bn" ? '<p class="notice">এখনও যাচাইকৃত চাকরির বিজ্ঞপ্তি নেই।</p>' : '<p class="notice">Verified job notices are being prepared. Please check back soon.</p>');
      return;
    }
    list.innerHTML = filtered.map(job => `
      <article class="job-card">
        <h3><a href="./job.html?id=${encodeURIComponent(job.id)}">${escapeHTML(field(job,"title"))}</a></h3>
        <p>${escapeHTML(field(job,"organization"))} · ${escapeHTML(field(job,"location") || "India")}</p>
        <p>${escapeHTML(labels.qualification)}: ${escapeHTML(field(job,"qualification") || (lang==="hi"?"आधिकारिक नोटिफिकेशन देखें":lang==="bn"?"সরকারি বিজ্ঞপ্তি দেখুন":"See official notification"))}</p>
        <div class="meta"><span class="pill ${escapeHTML(job.status)}">${statusLabel(job.status)}</span><span class="pill">${escapeHTML(field(job,"categoryLabel") || job.category)}</span></div>
        <p>${escapeHTML(labels.lastChecked)}: ${escapeHTML(job.lastChecked || "—")}</p>
      </article>`).join("");
  }

  [search,category,status].forEach(control => control.addEventListener("input",render));
  clear.addEventListener("click",() => {search.value="";category.value="all";status.value="all";render();});
  fetch("./data/jobs.json").then(response => {
    if (!response.ok) throw new Error("Could not load job data");
    return response.json();
  }).then(data => {
    if (!Array.isArray(data)) throw new Error("Job data must be an array");
    jobs = data.filter(job => job && job.id && job.title && job.organization && job.officialNotificationUrl && job.lastChecked);
    render();
  }).catch(() => {
    count.textContent = lang==="hi"?"उपलब्ध नहीं":lang==="bn"?"পাওয়া যাচ্ছে না":"Unavailable";
    list.innerHTML = lang==="hi" ? '<p class="notice">भर्ती डेटा अभी लोड नहीं हो पाया। कृपया बाद में फिर कोशिश करें।</p>' : lang==="bn" ? '<p class="notice">চাকরির তথ্য লোড করা যায়নি। পরে আবার চেষ্টা করুন।</p>' : '<p class="notice">Job data could not be loaded right now. Please refresh later.</p>';
  });
})();