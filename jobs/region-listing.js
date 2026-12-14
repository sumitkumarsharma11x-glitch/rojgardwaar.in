(() => {
  const root = document.querySelector("[data-region-list]");
  if (!root) return;
  const region = root.dataset.region;
  const lang = (document.documentElement.lang || "en").slice(0,2);
  const list = root.querySelector("[data-region-items]");
  const count = root.querySelector("[data-region-count]");
  const labels = {
    en:{open:"Applications open",upcoming:"Upcoming",closed:"Closed",empty:"No new verified recruitment articles are listed for this region yet. Previously published notices remain available in the complete jobs directory.",vac:"Vacancies",org:"Organization",verified:"Last verified",view:"Read article"},
    hi:{open:"आवेदन जारी",upcoming:"जल्द शुरू",closed:"आवेदन बंद",empty:"इस क्षेत्र के लिए अभी कोई नई सत्यापित भर्ती प्रकाशित नहीं है। पहले प्रकाशित सूचनाएँ पूरी भर्ती सूची में उपलब्ध रहेंगी।",vac:"रिक्तियाँ",org:"संस्था",verified:"अंतिम जाँच",view:"पूरा लेख पढ़ें"},
    bn:{open:"আবেদন চলছে",upcoming:"শীঘ্রই শুরু",closed:"আবেদন বন্ধ",empty:"এই অঞ্চলের জন্য এখনও নতুন যাচাইকৃত নিয়োগের নিবন্ধ প্রকাশিত হয়নি। আগে প্রকাশিত বিজ্ঞপ্তিগুলি সম্পূর্ণ চাকরির তালিকায় থাকবে।",vac:"শূন্যপদ",org:"সংস্থা",verified:"শেষ যাচাই",view:"সম্পূর্ণ নিবন্ধ পড়ুন"}
  };
  const L = labels[lang] || labels.en;
  const field = (job,key) => job[key + (lang==="hi"?"Hi":lang==="bn"?"Bn":"")] || job[key] || "";
  const escape = v => String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const matches = job => {
    if (region === "central") return ["central","defence","railway","ssc","banking"].includes(job.category);
    const location = String(job.location || "").toLowerCase();
    return job.category === "state" && (
      (region === "west-bengal" && /west bengal|purulia|durgapur|kolkata/.test(location)) ||
      (region === "jharkhand" && /jharkhand|dumka|ranchi|pakur/.test(location)) ||
      (region === "bihar" && /bihar|patna/.test(location))
    );
  };
  fetch("/jobs/data/jobs.json").then(r=>{if(!r.ok)throw new Error("data");return r.json();}).then(data=>{
    const jobs = data.filter(j=>j && j.id && j.title && j.officialNotificationUrl && matches(j))
      .sort((a,b)=>String(b.lastUpdated||"").localeCompare(String(a.lastUpdated||"")));
    count.textContent = jobs.length;
    if (!jobs.length) { list.innerHTML = '<p class="notice">'+escape(L.empty)+'</p>'; return; }
    list.innerHTML = jobs.map(j=>{
      const status = L[j.status] || j.status || "";
      const url = (lang==="en" ? "/jobs/" : "/"+lang+"/jobs/") + encodeURIComponent(j.id) + ".html";
      return '<article class="job-card"><h3><a href="'+url+'">'+escape(field(j,"title"))+'</a></h3>'+
        '<p><strong>'+escape(L.org)+':</strong> '+escape(field(j,"organization"))+'</p>'+
        '<p><strong>'+escape(L.vac)+':</strong> '+escape(field(j,"vacancies") || "See notification")+'</p>'+
        '<p><strong>'+escape(L.verified)+':</strong> '+escape(j.lastChecked || "—")+'</p>'+
        '<div class="meta"><span class="pill '+escape(j.status)+'">'+escape(status)+'</span><span class="pill">'+escape(field(j,"categoryLabel") || j.category)+'</span></div>'+
        '<p><a class="apply-link" href="'+url+'">'+escape(L.view)+' →</a></p></article>';
    }).join("");
  }).catch(()=>{
    list.innerHTML = '<p class="notice">'+escape(L.empty)+'</p>';
    count.textContent = "—";
  });
})();