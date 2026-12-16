(() => {
  const root=document.querySelector("[data-region-list]");
  if(!root)return;
  const region=root.dataset.region;
  const lang=(document.documentElement.lang||"en").slice(0,2);
  const latest=root.querySelector("[data-latest-items]");
  const open=root.querySelector("[data-open-items]");
  const latestCount=root.querySelector("[data-latest-count]");
  const openCount=root.querySelector("[data-open-count]");
  if(!latest||!open||!latestCount||!openCount)return;
  const labels={
    en:{open:"Applications open",upcoming:"Upcoming",closed:"Applications closed",empty:"No verified recruitment notices are currently listed for this region.",vac:"Vacancies",org:"Organization",verified:"Last verified",view:"Read article",deadline:"Last date",noOpen:"There are no verified notices with an active application window at present."},
    hi:{open:"आवेदन जारी",upcoming:"जल्द शुरू",closed:"आवेदन बंद",empty:"इस क्षेत्र के लिए अभी कोई सत्यापित भर्ती सूचना उपलब्ध नहीं है।",vac:"रिक्तियाँ",org:"संस्था",verified:"अंतिम जाँच",view:"पूरा लेख पढ़ें",deadline:"अंतिम तारीख",noOpen:"फिलहाल आवेदन की तारीख के अनुसार कोई खुली सत्यापित भर्ती उपलब्ध नहीं है।"},
    bn:{open:"আবেদন চলছে",upcoming:"শীঘ্রই শুরু",closed:"আবেদন বন্ধ",empty:"এই অঞ্চলের জন্য বর্তমানে কোনও যাচাইকৃত নিয়োগের বিজ্ঞপ্তি নেই।",vac:"শূন্যপদ",org:"সংস্থা",verified:"শেষ যাচাই",view:"সম্পূর্ণ নিবন্ধ পড়ুন",deadline:"শেষ তারিখ",noOpen:"বর্তমানে আবেদনের সময়সীমা অনুযায়ী কোনও খোলা যাচাইকৃত নিয়োগ নেই।"}
  };
  const L=labels[lang]||labels.en;
  const field=(job,key)=>job[key+(lang==="hi"?"Hi":lang==="bn"?"Bn":"")]||job[key]||"";
  const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const today=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  const dates=value=>String(value||"").match(/20[0-9]{2}-[0-9]{2}-[0-9]{2}/g)||[];
  const endDate=job=>{const found=dates(job.applicationEnd);return found.length?found[found.length-1]:"";};
  const status=job=>{const end=endDate(job);if(end&&end<today())return "closed";return job.status||"—";};
  const matches=job=>region==="central"?job.region==="central":job.region==="state"&&job.state===region;
  const card=job=>{
    const url=(lang==="en"?"/jobs/":"/"+lang+"/jobs/")+encodeURIComponent(job.id)+".html";
    const current=status(job);
    return '<article class="job-card"><h3><a href="'+url+'">'+esc(field(job,"title"))+'</a></h3>'+
      '<p><strong>'+esc(L.org)+':</strong> '+esc(field(job,"organization"))+'</p>'+
      '<p><strong>'+esc(L.vac)+':</strong> '+esc(field(job,"vacancies")||"See notification")+'</p>'+
      '<p><strong>'+esc(L.deadline)+':</strong> '+esc(job.applicationEnd||"See official notification")+'</p>'+
      '<p><strong>'+esc(L.verified)+':</strong> '+esc(job.lastChecked||"—")+'</p>'+
      '<div class="meta"><span class="pill '+esc(current)+'">'+esc(L[current]||current)+'</span><span class="pill">'+esc(field(job,"categoryLabel")||job.category||"")+'</span></div>'+
      '<p><a class="apply-link" href="'+url+'">'+esc(L.view)+' →</a></p></article>';
  };
  fetch("/jobs/data/jobs.json").then(response=>{if(!response.ok)throw Error("Job data unavailable");return response.json();}).then(data=>{
    if(!Array.isArray(data))throw Error("Invalid job data");
    const jobs=data.filter(job=>job&&job.id&&job.title&&job.officialNotificationUrl&&matches(job))
      .sort((a,b)=>String(b.publishedAt||b.lastUpdated||b.lastChecked||"").localeCompare(String(a.publishedAt||a.lastUpdated||a.lastChecked||"")));
    const active=jobs.filter(job=>status(job)!=="closed");
    latestCount.textContent=jobs.length;
    openCount.textContent=active.length;
    latest.innerHTML=jobs.length?jobs.map(card).join(""):'<p class="notice">'+esc(L.empty)+'</p>';
    open.innerHTML=active.length?active.map(card).join(""):'<p class="notice">'+esc(L.noOpen)+'</p>';
  }).catch(()=>{
    latestCount.textContent="—";openCount.textContent="—";
    latest.innerHTML='<p class="notice">'+esc(L.empty)+'</p>';
    open.innerHTML='<p class="notice">'+esc(L.empty)+'</p>';
  });
})();