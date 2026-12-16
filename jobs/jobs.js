(() => {
  const list=document.getElementById("job-list"),search=document.getElementById("job-search"),category=document.getElementById("category-filter"),status=document.getElementById("status-filter"),count=document.getElementById("result-count"),clear=document.getElementById("clear-filters"),state=document.getElementById("state-filter"),qualification=document.getElementById("qualification-filter"),deadline=document.getElementById("deadline-filter"),pagination=document.getElementById("job-pagination");
  const lang="en",pageSize=10;let jobs=[],currentPage=1;
  const esc=v=>String(v??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const field=(j,k)=>j[k+(lang==="hi"?"Hi":lang==="bn"?"Bn":"")]||j[k]||"";
  const statusLabel=v=>({open:"Applications open",upcoming:"Upcoming",closed:"Applications closed"}[v]||v||"—");
  const todayIndia=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  const datePart=v=>{const m=String(v||"").match(/20[0-9]{2}-[0-9]{2}-[0-9]{2}/g);return m?m[m.length-1]:"";};
  const effectiveStatus=j=>{const end=datePart(j.applicationEnd);if(end&&end<todayIndia())return "closed";return j.status||"—";};
  function render(){
   const term=search.value.trim().toLocaleLowerCase(lang),q=qualification.value.trim().toLocaleLowerCase(lang),d=deadline.value;
   const filtered=jobs.filter(j=>{
    const hay=[field(j,"title"),field(j,"organization"),field(j,"qualification"),field(j,"location"),j.title,j.organization,j.qualification,j.location,j.category].join(" ").toLocaleLowerCase(lang);
    const end=datePart(j.applicationEnd);
    return (!term||hay.includes(term))&&(!q||field(j,"qualification").toLocaleLowerCase(lang).includes(q)||String(j.qualification||"").toLocaleLowerCase().includes(q))&&(category.value==="all"||j.category===category.value)&&(status.value==="all"||effectiveStatus(j)===status.value)&&(state.value==="all"||(state.value==="central"?j.region==="central":j.state===state.value))&&(!d||(end&&end>=d));
   });
   count.textContent=filtered.length+(lang==="hi"?" सूचनाएँ":lang==="bn"?"টি বিজ্ঞপ্তি":" notices");
   if(!filtered.length){list.innerHTML='<p class="notice">'+(jobs.length?"No notices match these filters. Try another search or clear the filters.":"Verified job notices are being prepared.")+'</p>';pagination.innerHTML="";return;}
   const pages=Math.max(1,Math.ceil(filtered.length/pageSize));if(currentPage>pages)currentPage=pages;
   const start=(currentPage-1)*pageSize,visible=filtered.slice(start,start+pageSize);
   list.innerHTML=visible.map(j=>{const url="./"+encodeURIComponent(j.id)+".html";return '<article class="job-card"><h3><a href="'+url+'">'+esc(field(j,"title"))+'</a></h3><p>'+esc(field(j,"organization"))+' · '+esc(field(j,"location")||"India")+'</p><p>Qualification: '+esc(field(j,"qualification")||"See official notification")+'</p><div class="meta"><span class="pill '+esc(effectiveStatus(j))+'">'+esc(statusLabel(effectiveStatus(j)))+'</span><span class="pill">'+esc(field(j,"categoryLabel")||j.category)+'</span><span class="pill">'+esc(j.state||j.region||"—")+'</span></div><p>Last verified: '+esc(j.lastChecked||"—")+'</p></article>';}).join("");
   pagination.innerHTML=pages>1?'<button type="button" class="button secondary" data-page="'+(currentPage-1)+'" '+(currentPage===1?"disabled":"")+'>Previous</button><span>Page '+currentPage+' / '+pages+'</span><button type="button" class="button secondary" data-page="'+(currentPage+1)+'" '+(currentPage===pages?"disabled":"")+'>Next</button>':"";
   pagination.querySelectorAll("button[data-page]").forEach(b=>b.addEventListener("click",()=>{currentPage=Number(b.dataset.page);render();}));
  }
  [search,category,status,state,qualification,deadline].forEach(el=>el.addEventListener("input",()=>{currentPage=1;render();}));
  clear.addEventListener("click",()=>{search.value="";category.value="all";status.value="all";state.value="all";qualification.value="";deadline.value="";currentPage=1;render();});
  fetch("./data/jobs.json").then(r=>{if(!r.ok)throw Error("data unavailable");return r.json();}).then(data=>{if(!Array.isArray(data))throw Error("invalid data");jobs=data.filter(j=>j&&j.id&&j.title&&j.organization&&j.officialNotificationUrl&&j.lastChecked).sort((a,b)=>String(b.publishedAt||"").localeCompare(String(a.publishedAt||"")));render();}).catch(()=>{count.textContent="—";list.innerHTML='<p class="notice">Job data could not be loaded. Please try again later.</p>';});
 })();
