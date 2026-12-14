#!/usr/bin/env node
// Generate crawlable, language-specific static job detail pages from jobs/data/jobs.json.
// Run from the repository root: node jobs/scripts/generate-static-pages.js
const fs = require("node:fs");
const path = require("node:path");
const jobs = JSON.parse(fs.readFileSync("jobs/data/jobs.json", "utf8"));
const config = {
  "en": {
    "dir": "jobs",
    "lang": "en",
    "listing": "/jobs/",
    "home": "Home",
    "all": "All Government Jobs",
    "overview": "Recruitment overview",
    "dates": "Important dates",
    "start": "Application opens",
    "end": "Last date",
    "exam": "Examination date",
    "post": "Entry / course",
    "vac": "Approximate vacancies",
    "qual": "Educational qualification",
    "age": "Age limit",
    "fee": "Application fee",
    "selection": "Selection process",
    "location": "Location / training",
    "extra": "Before you apply",
    "official": "Official notification (PDF)",
    "apply": "Apply through official portal",
    "last": "Last verified",
    "correction": "Report a correction",
    "warning": "RojgarDwaar is an independent information platform, not a government website. The recruiting authority's official notification and any corrigendum take precedence. Check every condition in the complete notice before applying.",
    "before": "Check the post-wise eligibility, age cut-off, fee, dates, document requirements and interview/exam instructions in the official notice.",
    "details": "Recruitment details",
    "links": "Official links"
  },
  "hi": {
    "dir": "hi/jobs",
    "lang": "hi",
    "listing": "/hi/jobs/",
    "home": "होम",
    "all": "सभी सरकारी नौकरियाँ",
    "overview": "भर्ती का विवरण",
    "dates": "महत्वपूर्ण तारीखें",
    "start": "आवेदन शुरू",
    "end": "अंतिम तारीख",
    "exam": "परीक्षा की तारीख",
    "post": "प्रवेश / पाठ्यक्रम",
    "vac": "अनुमानित रिक्तियाँ",
    "qual": "शैक्षणिक योग्यता",
    "age": "आयु सीमा",
    "fee": "आवेदन शुल्क",
    "selection": "चयन प्रक्रिया",
    "location": "स्थान / प्रशिक्षण",
    "extra": "आवेदन से पहले",
    "official": "आधिकारिक नोटिफिकेशन (PDF)",
    "apply": "आधिकारिक पोर्टल पर आवेदन करें",
    "last": "अंतिम जाँच",
    "correction": "सुधार की सूचना दें",
    "warning": "RojgarDwaar एक स्वतंत्र सूचना मंच है, सरकारी वेबसाइट नहीं। भर्ती प्राधिकरण की आधिकारिक अधिसूचना और संशोधन ही अंतिम मान्य होंगे। आवेदन से पहले पूरा नोटिस पढ़ें।",
    "before": "आधिकारिक नोटिस में पद के अनुसार योग्यता, आयु-सीमा, शुल्क, तारीखें, दस्तावेज़ और परीक्षा/इंटरव्यू निर्देश जाँचें।",
    "details": "भर्ती का विवरण",
    "links": "आधिकारिक लिंक"
  },
  "bn": {
    "dir": "bn/jobs",
    "lang": "bn",
    "listing": "/bn/jobs/",
    "home": "হোম",
    "all": "সব সরকারি চাকরি",
    "overview": "নিয়োগের বিবরণ",
    "dates": "গুরুত্বপূর্ণ তারিখ",
    "start": "আবেদন শুরু",
    "end": "শেষ তারিখ",
    "exam": "পরীক্ষার তারিখ",
    "post": "এন্ট্রি / কোর্স",
    "vac": "আনুমানিক শূন্যপদ",
    "qual": "শিক্ষাগত যোগ্যতা",
    "age": "বয়সসীমা",
    "fee": "আবেদন ফি",
    "selection": "নির্বাচন প্রক্রিয়া",
    "location": "স্থান / প্রশিক্ষণ",
    "extra": "আবেদনের আগে",
    "official": "সরকারি বিজ্ঞপ্তি (PDF)",
    "apply": "সরকারি আবেদন পোর্টালে আবেদন করুন",
    "last": "শেষ যাচাই",
    "correction": "ভুল তথ্য জানান",
    "warning": "RojgarDwaar একটি স্বাধীন তথ্য প্ল্যাটফর্ম, সরকারি ওয়েবসাইট নয়। নিয়োগকারী কর্তৃপক্ষের সরকারি বিজ্ঞপ্তি ও পরবর্তী সংশোধনীই চূড়ান্ত। আবেদন করার আগে সম্পূর্ণ বিজ্ঞপ্তি পড়ুন।",
    "before": "সরকারি বিজ্ঞপ্তিতে পদভিত্তিক যোগ্যতা, বয়সসীমা, ফি, তারিখ, নথিপত্র এবং পরীক্ষা/ইন্টারভিউয়ের নির্দেশ যাচাই করুন।",
    "details": "নিয়োগের বিবরণ",
    "links": "সরকারি লিংক"
  }
};
const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
const field = (job,key,lang) => job[key + (lang === "hi" ? "Hi" : lang === "bn" ? "Bn" : "")] || job[key] || "Not stated in official notification";
function render(job,lang) {
  const L=config[lang], title=field(job,"title",lang), org=field(job,"organization",lang);
  const description=lang==="en" ? title+": vacancies, eligibility, age limit, fees, important dates and official recruitment links." : lang==="hi" ? title+": रिक्तियाँ, योग्यता, आयु सीमा, शुल्क, महत्वपूर्ण तारीखें और आधिकारिक भर्ती लिंक।" : title+": শূন্যপদ, যোগ্যতা, বয়সসীমা, ফি, গুরুত্বপূর্ণ তারিখ ও সরকারি নিয়োগ লিংক।";
  const canonical="https://rojgardwaar.in/"+L.dir+"/"+job.id+".html";
  const lastmod=job.lastChecked || "";
  const breadcrumb=lang==="hi" ? ["होम","सरकारी नौकरियाँ",title] : lang==="bn" ? ["হোম","সরকারি চাকরি",title] : ["Home","Government Jobs",title];
  const alternates=Object.entries(config).map(([code,c])=>'  <link rel="alternate" hreflang="'+(code==="en"?"en-IN":code==="hi"?"hi-IN":"bn-IN")+'" href="https://rojgardwaar.in/'+c.dir+'/'+job.id+'.html">').join("\n");
  const labels=[["post",L.post],["vacancies",L.vac],["qualification",L.qual],["ageLimit",L.age],["fee",L.fee],["selectionProcess",L.selection],["location",L.location]];
  const facts=labels.map(([key,label])=>'    <div class="fact"><small>'+esc(label)+'</small><strong>'+esc(field(job,key,lang))+'</strong></div>').join("\n");
  const dateExam=job.examDate || (lang==="hi" ? "आधिकारिक नोटिस देखें" : lang==="bn" ? "সরকারি বিজ্ঞপ্তি দেখুন" : "See official notice");
  return '<!doctype html>\n<html lang="'+lang+'">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width,initial-scale=1">\n  <title>'+esc(title)+' | RojgarDwaar</title>\n  <meta name="description" content="'+esc(description)+'">\n  <meta name="robots" content="index,follow,max-image-preview:large">\n  <meta property="og:type" content="article">\n  <meta property="og:title" content="'+esc(title)+' | RojgarDwaar">\n  <meta property="og:description" content="'+esc(description)+'">\n  <meta property="og:url" content="'+canonical+'">\n  <meta name="last-modified" content="'+esc(lastmod)+'">\n  <link rel="canonical" href="'+canonical+'">\n'+alternates+'\n  <meta name="theme-color" content="#123b78">\n  <script src="/js/meta-pixel.js" defer></script>\n  <link rel="stylesheet" href="'+(lang==="en"?"./jobs.css":"../../jobs/jobs.css")+'">\n</head>\n<body>\n<header class="site-header"><a class="brand" href="/">ROJGARDWAAR<span>.IN</span></a><nav><a href="'+L.listing+'">'+esc(L.all)+'</a><a href="/jobs/'+job.id+'.html">English</a><a href="/hi/jobs/'+job.id+'.html">हिन्दी</a><a href="/bn/jobs/'+job.id+'.html">বাংলা</a></nav></header>\n<main class="container detail-container"><nav aria-label="breadcrumb" class="breadcrumbs"><a href="/">'+esc(breadcrumb[0])+'</a> / <a href="'+L.listing+'">'+esc(breadcrumb[1])+'</a> / <span>'+esc(title)+'</span></nav><a class="back-link" href="'+L.listing+'">← '+esc(L.all)+'</a><article class="detail-card"><span class="pill">'+esc(field(job,"categoryLabel",lang))+'</span><h1>'+esc(title)+'</h1><p>'+esc(org)+'</p><h2>'+esc(L.overview)+'</h2><p>'+esc(field(job,"importantNotes",lang))+'</p><p><strong>'+esc(L.last)+':</strong> '+esc(job.lastChecked)+'</p><h2>'+esc(L.dates)+'</h2><div class="facts"><div class="fact"><small>'+esc(L.start)+'</small><strong>'+esc(job.applicationStart)+'</strong></div><div class="fact"><small>'+esc(L.end)+'</small><strong>'+esc(job.applicationEnd)+'</strong></div><div class="fact"><small>'+esc(L.exam)+'</small><strong>'+dateExam+'</strong></div></div><h2>'+esc(L.details)+'</h2><div class="facts">\n'+facts+'\n</div><h2>'+esc(L.extra)+'</h2><p>'+esc(L.before)+'</p><h2>'+esc(L.links)+'</h2><p><a class="apply-link" href="'+esc(job.officialNotificationUrl)+'" target="_blank" rel="noopener noreferrer">'+esc(L.official)+' ↗</a></p>'+(job.applyUrl ? '<p><a class="apply-link" href="'+esc(job.applyUrl)+'" target="_blank" rel="noopener noreferrer">'+esc(L.apply)+' ↗</a></p>' : '')+'<p class="notice">'+esc(L.warning)+'</p></article></main><footer><a href="/pages/contact.html">'+esc(L.correction)+'</a> · RojgarDwaar</footer>\n</body>\n</html>\n';
}
for (const job of jobs) for (const lang of Object.keys(config)) {
  const target=path.join(config[lang].dir,job.id+".html");
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.writeFileSync(target,render(job,lang),"utf8");
  process.stdout.write("Generated "+target+"\\n");
}
