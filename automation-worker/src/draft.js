// AI article drafting is allowed only after a human marks a record verified.
const headers = (env, extra={}) => ({apikey:env.SUPABASE_SERVICE_ROLE_KEY,Authorization:"Bearer "+env.SUPABASE_SERVICE_ROLE_KEY,...extra});
const allowedTags = new Set(["h2","h3","p","ul","ol","li","strong","em","table","thead","tbody","tr","th","td"]);
function sanitize(html) {
  return String(html||"").replace(/<(script|style|iframe|object)[\s\S]*?<\/\1>/gi,"")
    .replace(/<\/?([a-z0-9]+)(?:\s[^>]*)?>/gi,(m,t)=>allowedTags.has(t.toLowerCase())?(m.startsWith("</")?"</"+t.toLowerCase()+">":"<"+t.toLowerCase()+">"):"").slice(0,30000);
}
export async function makeDraft(env,id) {
  if(!env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY secret is missing");
  const base=env.SUPABASE_URL.replace(/\/$/,"")+"/rest/v1/job_notifications";
  const r=await fetch(base+"?id=eq."+encodeURIComponent(id)+"&select=id,title,source_name,source_url,summary,category,published_at,language,status,extracted_facts,verification_notes&limit=1",{headers:headers(env)});
  if(!r.ok) throw new Error("Supabase read failed: "+r.status);
  const row=(await r.json())[0]; if(!row) throw new Error("Notification not found");
  if(row.status!=="verified") throw new Error("Only verified records can be drafted");
  const facts=row.extracted_facts||{};
  if(!facts.official_notice_url||!row.verification_notes) throw new Error("Add official_notice_url to extracted_facts and verification_notes after checking the official notice");
  const prompt=[
    "You write original job-information articles for RojgarDwaar. Return ONLY JSON with keys article_title,seo_title,slug,focus_keyword,meta_description,article_html.",
    "Use only the verified facts below. Never invent dates, vacancies, fees, age limits, salary, eligibility or links. Omit unknown facts. Do not copy the feed summary. Do not imply official endorsement. Include the official notice URL as a source link. No keyword stuffing.",
    "Write in "+(row.language==="hi"?"Hindi":"clear English")+". HTML tags allowed: h2,h3,p,ul,ol,li,strong,em,table,thead,tbody,tr,th,td. Meta description <=160 characters. Slug lowercase hyphenated.",
    "Feed record: "+JSON.stringify({title:row.title,category:row.category,source_name:row.source_name,source_url:row.source_url,published_at:row.published_at}),
    "Human verification notes: "+row.verification_notes,
    "Verified facts: "+JSON.stringify(facts)
  ].join("\n\n");
  const model=env.GEMINI_MODEL||"gemini-2.5-flash";
  const ai=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+encodeURIComponent(model)+":generateContent?key="+encodeURIComponent(env.GEMINI_API_KEY),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{temperature:0.2,responseMimeType:"application/json"}})});
  if(!ai.ok) throw new Error("Gemini API failed: HTTP "+ai.status+" "+(await ai.text()).slice(0,250));
  const out=await ai.json(), raw=out.candidates?.[0]?.content?.parts?.map(x=>x.text||"").join("")||"";
  let d; try{d=JSON.parse(raw)}catch{throw new Error("Gemini returned invalid JSON")}
  const title=String(d.article_title||"").slice(0,180), seo=String(d.seo_title||title).slice(0,180);
  const slug=String(d.slug||"").toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-|-$/g,"").slice(0,100);
  const meta=String(d.meta_description||"").slice(0,160), html=sanitize(d.article_html);
  if(!title||!slug||!meta||!html) throw new Error("Draft is missing required article/SEO fields");
  const saved=await fetch(base+"?id=eq."+encodeURIComponent(id),{method:"PATCH",headers:headers(env,{"Content-Type":"application/json","Prefer":"return=representation"}),body:JSON.stringify({status:"drafted",article_title:title,seo_title:seo,slug,focus_keyword:String(d.focus_keyword||"").slice(0,100),meta_description:meta,article_html:html,updated_at:new Date().toISOString()})});
  if(!saved.ok) throw new Error("Supabase save failed: HTTP "+saved.status+" "+(await saved.text()).slice(0,250));
  return {ok:true,status:"drafted",record:(await saved.json())[0]};
}
