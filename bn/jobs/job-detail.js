(() => {
 const root=document.getElementById("job-detail"),params=new URLSearchParams(location.search),id=params.get("id");
 const esc=v=>String(v??"বিজ্ঞপ্তিতে উল্লেখ নেই").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const pick=(j,bn,en)=>j[bn]||j[en]||"বিজ্ঞপ্তিতে উল্লেখ নেই";
 if(!id){root.innerHTML='<p class="notice">কোনো নিয়োগ নির্বাচন করা হয়নি। <a href="./">সব চাকরি দেখুন</a>।';return;}
 fetch("../../jobs/data/jobs.json").then(r=>{if(!r.ok)throw Error("data unavailable");return r.json();}).then(jobs=>{
  const j=Array.isArray(jobs)?jobs.find(x=>x.id===id):null;
  if(!j){root.innerHTML='<p class="notice">এই বিজ্ঞপ্তিটি পাওয়া যায়নি। <a href="./">চাকরির তালিকায় ফিরুন</a>।';return;}
  const fields=[["নিয়োগকারী সংস্থা","organizationBn","organization"],["পদের নাম","postBn","post"],["শূন্যপদ","vacanciesBn","vacancies"],["শিক্ষাগত যোগ্যতা","qualificationBn","qualification"],["বয়সসীমা","ageLimitBn","ageLimit"],["আবেদন ফি","feeBn","fee"],["আবেদন শুরু","applicationStartBn","applicationStart"],["আবেদনের শেষ তারিখ","applicationEndBn","applicationEnd"],["নির্বাচন পদ্ধতি","selectionProcessBn","selectionProcess"],["কর্মস্থল","locationBn","location"]];
  const facts=fields.map(([label,bn,en])=>`<div class="fact"><small>${label}</small><strong>${esc(pick(j,bn,en))}</strong></div>`).join("");
  const safeUrl=v=>typeof v==="string"&&/^https:\/\//i.test(v)?v:"";
  const official=safeUrl(j.officialNotificationUrl),apply=safeUrl(j.applyUrl);
  root.innerHTML=`<span class="pill">${esc(j.categoryLabelBn||j.categoryLabel||j.category)}</span><h1>${esc(pick(j,"titleBn","title"))}</h1><p>${esc(pick(j,"organizationBn","organization"))} · ${esc(pick(j,"locationBn","location")||"ভারত")}</p><div class="facts">${facts}</div><h2>গুরুত্বপূর্ণ তথ্য</h2><p>${esc(pick(j,"importantNotesBn","importantNotes"))}</p><h2>সরকারি সূত্র</h2><p>সর্বশেষ যাচাই: <strong>${esc(j.lastChecked)}</strong> · আপডেট: <strong>${esc(j.lastUpdated||j.lastChecked)}</strong></p>${official?`<a class="apply-link" href="${esc(official)}" target="_blank" rel="noopener noreferrer">সরকারি বিজ্ঞপ্তি ↗</a>`:""} ${apply?`<a class="apply-link" href="${esc(apply)}" target="_blank" rel="noopener noreferrer">সরকারি আবেদন পোর্টাল ↗</a>`:""}<p class="notice">এটি একটি স্বাধীন তথ্য-সারাংশ। সরকারি বিজ্ঞপ্তি এবং পরবর্তী সংশোধনীই চূড়ান্ত বলে গণ্য হবে।</p>`;
  document.title=pick(j,"titleBn","title")+" | RojgarDwaar";
 }).catch(()=>{root.innerHTML='<p class="notice">এই মুহূর্তে নিয়োগের তথ্য লোড করা যাচ্ছে না। পরে আবার চেষ্টা করুন।</p>';});
})();