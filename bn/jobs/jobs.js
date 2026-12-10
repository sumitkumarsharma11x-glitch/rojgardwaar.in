(() => {
  const list=document.getElementById("job-list"),search=document.getElementById("job-search"),category=document.getElementById("category-filter"),status=document.getElementById("status-filter"),count=document.getElementById("result-count"),clear=document.getElementById("clear-filters");
  let jobs=[];
  const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const pick=(job,bn,en)=>job[bn]||job[en]||"";
  const statusLabel=v=>({open:"আবেদন চলছে",upcoming:"শীঘ্রই শুরু",closed:"আবেদন বন্ধ"}[v]||"অবস্থা যাচাই করুন");
  function render(){
    const term=search.value.trim().toLocaleLowerCase("bn");
    const filtered=jobs.filter(j=>[j.titleBn,j.organizationBn,j.qualificationBn,j.locationBn,j.title,j.organization,j.qualification,j.location,j.category].join(" ").toLocaleLowerCase("bn").includes(term)&&(category.value==="all"||j.category===category.value)&&(status.value==="all"||j.status===status.value));
    count.textContent=filtered.length+"টি বিজ্ঞপ্তি";
    if(!filtered.length){list.innerHTML=jobs.length?'<p class="notice">এই ফিল্টারে কোনো বিজ্ঞপ্তি পাওয়া যায়নি। অন্যভাবে খুঁজুন অথবা ফিল্টার মুছুন।</p>':'<p class="notice"><strong>যাচাইকৃত চাকরির বিজ্ঞপ্তি প্রস্তুত করা হচ্ছে।</strong><br>সরকারি বিজ্ঞপ্তি যাচাই করার পরেই এখানে নিয়োগ প্রকাশ করা হবে। অনুগ্রহ করে পরে আবার দেখুন।</p>';return;}
    list.innerHTML=filtered.map(j=>`<article class="job-card"><h3><a href="./job.html?id=${encodeURIComponent(j.id)}">${esc(pick(j,"titleBn","title"))}</a></h3><p>${esc(pick(j,"organizationBn","organization"))} · ${esc(pick(j,"locationBn","location")||"ভারত")}</p><p>শিক্ষাগত যোগ্যতা: ${esc(pick(j,"qualificationBn","qualification")||"সরকারি বিজ্ঞপ্তি দেখুন")}</p><div class="meta"><span class="pill ${esc(j.status)}">${statusLabel(j.status)}</span><span class="pill">${esc(j.categoryLabelBn||j.categoryLabel||j.category)}</span></div><p>সর্বশেষ যাচাই: ${esc(j.lastChecked||"উল্লেখ নেই")}</p></article>`).join("");
  }
  [search,category,status].forEach(el=>el.addEventListener("input",render));
  clear.addEventListener("click",()=>{search.value="";category.value="all";status.value="all";render();});
  fetch("../../jobs/data/jobs.json").then(r=>{if(!r.ok)throw Error("data unavailable");return r.json();}).then(data=>{if(!Array.isArray(data))throw Error("invalid data");jobs=data.filter(j=>j&&j.id&&j.title&&j.organization&&j.officialNotificationUrl&&j.lastChecked);render();}).catch(()=>{count.textContent="তথ্য পাওয়া যাচ্ছে না";list.innerHTML='<p class="notice">এই মুহূর্তে চাকরির তথ্য লোড করা যাচ্ছে না। পরে আবার চেষ্টা করুন।</p>';});
})();