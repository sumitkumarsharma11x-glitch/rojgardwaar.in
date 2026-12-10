(() => {
  const root = document.getElementById("job-detail");
  const lang = (document.documentElement.lang || "en").slice(0,2);
  const escapeHTML = value => String(value ?? (lang==="hi"?"आधिकारिक नोटिफिकेशन में नहीं दिया गया":lang==="bn"?"সরকারি বিজ্ঞপ্তিতে উল্লেখ নেই":"Not stated in notification")).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const field = (job,key) => job[key + (lang==="hi"?"Hi":lang==="bn"?"Bn":"")] || job[key] || "";
  const labels = {
    en:{body:"Recruiting body",post:"Post",vacancies:"Vacancies",qualification:"Qualification",age:"Age limit",fee:"Application fee",start:"Application opens",end:"Last date",selection:"Selection process",location:"Location",important:"Important information",sources:"Official sources",checked:"Last checked",updated:"Updated",notification:"Official notification",apply:"Official application portal",disclaimer:"This is an independent summary. The official notification and any corrigendum take precedence.",back:"Browse all jobs"},
    hi:{body:"भर्ती संस्था",post:"पद",vacancies:"रिक्तियाँ",qualification:"योग्यता",age:"आयु सीमा",fee:"आवेदन शुल्क",start:"आवेदन शुरू",end:"अंतिम तारीख",selection:"चयन प्रक्रिया",location:"स्थान",important:"महत्वपूर्ण जानकारी",sources:"आधिकारिक स्रोत",checked:"अंतिम जाँच",updated:"अपडेट",notification:"आधिकारिक नोटिफिकेशन",apply:"आधिकारिक आवेदन पोर्टल",disclaimer:"यह स्वतंत्र सारांश है। आधिकारिक नोटिफिकेशन और संशोधन ही अंतिम मानें।",back:"सभी भर्तियाँ देखें"},
    bn:{body:"নিয়োগকারী সংস্থা",post:"পদ",vacancies:"শূন্যপদ",qualification:"যোগ্যতা",age:"বয়সসীমা",fee:"আবেদন ফি",start:"আবেদন শুরু",end:"শেষ তারিখ",selection:"নির্বাচন প্রক্রিয়া",location:"স্থান",important:"গুরুত্বপূর্ণ তথ্য",sources:"সরকারি সূত্র",checked:"শেষ যাচাই",updated:"আপডেট",notification:"সরকারি বিজ্ঞপ্তি",apply:"সরকারি আবেদন পোর্টাল",disclaimer:"এটি একটি স্বাধীন সারাংশ। সরকারি বিজ্ঞপ্তি ও সংশোধনীই চূড়ান্ত।",back:"সব চাকরি দেখুন"}
  }[lang] || {};
  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  if (!id) { root.innerHTML = `<p class="notice">${labels.back}: <a href="./">${labels.back}</a>.</p>`; return; }

  fetch("./data/jobs.json").then(response => {
    if (!response.ok) throw new Error("Could not load job data");
    return response.json();
  }).then(jobs => {
    const job = Array.isArray(jobs) ? jobs.find(item => item.id === id) : null;
    if (!job) { root.innerHTML = '<p class="notice">This notice is not available. <a href="./">Return to jobs</a>.</p>'; return; }
    const fields = [
      [labels.body,"organization"],[labels.post,"post"],[labels.vacancies,"vacancies"],
      [labels.qualification,"qualification"],[labels.age,"ageLimit"],[labels.fee,"fee"],
      [labels.start,"applicationStart"],[labels.end,"applicationEnd"],
      [labels.selection,"selectionProcess"],[labels.location,"location"]
    ];
    const facts = fields.map(([label,key]) => `<div class="fact"><small>${escapeHTML(label)}</small><strong>${escapeHTML(field(job,key))}</strong></div>`).join("");
    const safeUrl = value => typeof value==="string" && /^https:\/\//i.test(value) ? value : "";
    const officialUrl=safeUrl(job.officialNotificationUrl), applyUrl=safeUrl(job.applyUrl);
    root.innerHTML = `
      <span class="pill">${escapeHTML(field(job,"categoryLabel") || job.category)}</span>
      <h1>${escapeHTML(field(job,"title"))}</h1><p>${escapeHTML(field(job,"organization"))} · ${escapeHTML(field(job,"location") || "India")}</p>
      <div class="facts">${facts}</div>
      <h2>${escapeHTML(labels.important)}</h2><p>${escapeHTML(field(job,"importantNotes"))}</p>
      <h2>${escapeHTML(labels.sources)}</h2>
      <p>${escapeHTML(labels.checked)}: <strong>${escapeHTML(job.lastChecked)}</strong> · ${escapeHTML(labels.updated)}: <strong>${escapeHTML(job.lastUpdated || job.lastChecked)}</strong></p>
      ${officialUrl ? `<a class="apply-link" href="${escapeHTML(officialUrl)}" target="_blank" rel="noopener noreferrer">${escapeHTML(labels.notification)} ↗</a>` : ""}
      ${applyUrl ? `<a class="apply-link" href="${escapeHTML(applyUrl)}" target="_blank" rel="noopener noreferrer">${escapeHTML(labels.apply)} ↗</a>` : ""}
      <p class="notice">${escapeHTML(labels.disclaimer)}</p>`;
    document.title = field(job,"title") + " | RojgarDwaar";
  }).catch(() => { root.innerHTML = '<p class="notice">Recruitment details could not be loaded. Please try again later.</p>'; });
})();