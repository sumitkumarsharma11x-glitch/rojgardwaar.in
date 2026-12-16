(() => {
  const root = document.querySelector("[data-region-list]");
  if (!root) return;
  const region = root.dataset.region;
  const lang = (document.documentElement.lang || "en").slice(0,2);
  const list = root.querySelector("[data-region-items]");
  const count = root.querySelector("[data-region-count]");
  if (!list || !count) return;
  const labels = {
    en:{open:"Applications open",upcoming:"Upcoming",closed:"Closed",empty:"No verified recruitment notices are currently listed for this region.",vac:"Vacancies",org:"Organization",verified:"Last verified",view:"Read article",all:"All notices",active:"Active",archived:"Closed / archived"},
    hi:{open:"आवेदन जारी",upcoming:"जल्द शुरू",closed:"आवेदन बंद",empty:"इस क्षेत्र के लिए अभी कोई सत्यापित भर्ती सूचना उपलब्ध नहीं है।",vac:"रिक्तियाँ",org:"संस्था",verified:"अंतिम जाँच",view:"पूरा लेख पढ़ें",all:"सभी सूचनाएँ",active:"सक्रिय",archived:"बंद / संग्रहित"},
    bn:{open:"আবেদন চলছে",upcoming:"শীঘ্রই শুরু",closed:"আবেদন বন্ধ",empty:"এই অঞ্চলের জন্য বর্তমানে কোনও যাচাইকৃত নিয়োগের বিজ্ঞপ্তি নেই।",vac:"শূন্যপদ",org:"সংস্থা",verified:"শেষ যাচাই",view:"সম্পূর্ণ নিবন্ধ পড়ুন",all:"সব বিজ্ঞপ্তি",active:"চলমান",archived:"বন্ধ / সংরক্ষিত"}
  };
  const L = labels[lang] || labels.en;
  const field = (job,key) => job[key + (lang==="hi"?"Hi":lang==="bn"?"Bn":"")] || job[key] || "";
  const escape = v => String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const todayIndia=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  const datePart = value => {const dates=String(value||"").match(/20[0-9]{2}-[0-9]{2}-[0-9]{2}/g);return dates?dates[dates.length-1]:"";};
  const effectiveStatus = job => {const end=datePart(job.applicationEnd);if(end&&end<todayIndia())return "closed";return job.status||"—";};
  const matches = job => region === "central"
    ? job.region === "central"
    : job.region === "state" && job.state === region;
  fetch("/jobs/data/jobs.json").then(r=>{if(!r.ok)throw new Error("data");return r.json();}).then(data=>{
    if(!Array.isArray(data)) throw new Error("invalid data");
    const jobs = data.filter(j=>j && j.id && j.title && j.officialNotificationUrl && matches(j))
      .sort((a,b)=>String(b.publishedAt || b.lastUpdated || b.lastChecked || "").localeCompare(String(a.publishedAt || a.lastUpdated || a.lastChecked || "")));
    count.textContent = jobs.length;
    if(!jobs.length){list.innerHTML='<p class="notice">'+escape(L.empty)+'</p>';return;}
    const active=jobs.filter(j=>effectiveStatus(j)!=="closed");
    const closed=jobs.filter(j=>effectiveStatus(j)==="closed");
    const renderGroup=(items,label)=>items.length?'<h3 class="region-group-title">'+escape(label)+'</h3>'+items.map(j=>{
      const url=(lang==="en"?"/jobs/":"/"+lang+"/jobs/")+encodeURIComponent(j.id)+".html";
      const currentStatus=effectiveStatus(j);
      const status=L[currentStatus]||currentStatus||"";
      return '<article class="job-card"><h3><a href="'+url+'">'+escape(field(j,"title"))+'</a></h3>'+
      '<p><strong>'+escape(L.org)+':</strong> '+escape(field(j,"organization"))+'</p>'+
      '<p><strong>'+escape(L.vac)+':</strong> '+escape(field(j,"vacancies")||"See notification")+'</p>'+
      '<p><strong>'+escape(L.verified)+':</strong> '+escape(j.lastChecked||"—")+'</p>'+
      '<div class="meta"><span class="pill '+escape(j.status)+'">'+escape(status)+'</span><span class="pill">'+escape(field(j,"categoryLabel")||j.category)+'</span></div>'+
      '<p><a class="apply-link" href="'+url+'">'+escape(L.view)+' →</a></p></article>';
    }).join(""):'';
    list.innerHTML=renderGroup(active,L.active)+renderGroup(closed,L.archived);
  }).catch(()=>{
    list.innerHTML='<p class="notice">'+escape(L.empty)+'</p>';
    count.textContent="—";
  });
})();