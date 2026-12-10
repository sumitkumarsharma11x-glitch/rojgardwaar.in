(() => {
 const root=document.getElementById("job-detail"),id=new URLSearchParams(location.search).get("id");
 const esc=v=>String(v??"अधिसूचना में उल्लेख नहीं").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const pick=(j,hi,en)=>j[hi]||j[en]||"अधिसूचना में उल्लेख नहीं";
 if(!id){root.innerHTML='<p class="notice">कोई भर्ती नहीं चुनी गई। <a href="./">सभी नौकरियाँ देखें</a>।';return;}
 fetch("../../jobs/data/jobs.json").then(r=>{if(!r.ok)throw Error("data unavailable");return r.json();}).then(jobs=>{
 const j=Array.isArray(jobs)?jobs.find(x=>x.id===id):null;if(!j){root.innerHTML='<p class="notice">यह सूचना उपलब्ध नहीं है। <a href="./">नौकरियों पर वापस जाएँ</a>।';return;}
 const fields=[["भर्ती संस्था","organizationHi","organization"],["पद का नाम","postHi","post"],["रिक्तियाँ","vacanciesHi","vacancies"],["शैक्षणिक योग्यता","qualificationHi","qualification"],["आयु सीमा","ageLimitHi","ageLimit"],["आवेदन शुल्क","feeHi","fee"],["आवेदन शुरू","applicationStartHi","applicationStart"],["अंतिम तारीख","applicationEndHi","applicationEnd"],["चयन प्रक्रिया","selectionProcessHi","selectionProcess"],["कार्यस्थल","locationHi","location"]];
 const facts=fields.map(([label,hi,en])=>`<div class="fact"><small>${label}</small><strong>${esc(pick(j,hi,en))}</strong></div>`).join("");
 const safe=v=>typeof v==="string"&&/^https:\/\//i.test(v)?v:"",official=safe(j.officialNotificationUrl),apply=safe(j.applyUrl);
 root.innerHTML=`<span class="pill">${esc(j.categoryLabelHi||j.categoryLabel||j.category)}</span><h1>${esc(pick(j,"titleHi","title"))}</h1><p>${esc(pick(j,"organizationHi","organization"))} · ${esc(pick(j,"locationHi","location")||"भारत")}</p><div class="facts">${facts}</div><h2>महत्वपूर्ण जानकारी</h2><p>${esc(pick(j,"importantNotesHi","importantNotes"))}</p><h2>आधिकारिक स्रोत</h2><p>अंतिम जाँच: <strong>${esc(j.lastChecked)}</strong> · अपडेट: <strong>${esc(j.lastUpdated||j.lastChecked)}</strong></p>${official?`<a class="apply-link" href="${esc(official)}" target="_blank" rel="noopener noreferrer">आधिकारिक अधिसूचना ↗</a>`:""} ${apply?`<a class="apply-link" href="${esc(apply)}" target="_blank" rel="noopener noreferrer">आधिकारिक आवेदन पोर्टल ↗</a>`:""}<p class="notice">यह एक स्वतंत्र जानकारी-सारांश है। आधिकारिक अधिसूचना और उसके संशोधन ही अंतिम माने जाएँगे।</p>`;
 document.title=pick(j,"titleHi","title")+" | RojgarDwaar";
 }).catch(()=>{root.innerHTML='<p class="notice">अभी भर्ती का विवरण लोड नहीं हो पा रहा है। कृपया बाद में कोशिश करें।</p>';});
})();