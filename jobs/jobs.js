(() => {
  const list = document.getElementById("job-list");
  const search = document.getElementById("job-search");
  const category = document.getElementById("category-filter");
  const status = document.getElementById("status-filter");
  const count = document.getElementById("result-count");
  const clear = document.getElementById("clear-filters");
  let jobs = [];

  const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const statusLabel = value => ({open:"Applications open",upcoming:"Upcoming",closed:"Closed"}[value] || "Status to be confirmed");

  function render() {
    const term = search.value.trim().toLowerCase();
    const filtered = jobs.filter(job => {
      const haystack = [job.title,job.organization,job.category,job.qualification,job.location].join(" ").toLowerCase();
      return (!term || haystack.includes(term)) &&
        (category.value === "all" || job.category === category.value) &&
        (status.value === "all" || job.status === status.value);
    });
    count.textContent = filtered.length + (filtered.length === 1 ? " notice" : " notices");
    if (!filtered.length) {
      list.innerHTML = jobs.length
        ? '<p class="notice">No notices match these filters. Try another search or clear the filters.</p>'
        : '<p class="notice"><strong>Verified job notices are being prepared.</strong><br>We will publish a recruitment here only after checking its official notification. Please check back soon.</p>';
      return;
    }
    list.innerHTML = filtered.map(job => `
      <article class="job-card">
        <h3><a href="./job.html?id=${encodeURIComponent(job.id)}">${escapeHTML(job.title)}</a></h3>
        <p>${escapeHTML(job.organization)} · ${escapeHTML(job.location || "India")}</p>
        <p>Qualification: ${escapeHTML(job.qualification || "See official notification")}</p>
        <div class="meta"><span class="pill ${escapeHTML(job.status)}">${statusLabel(job.status)}</span><span class="pill">${escapeHTML(job.categoryLabel || job.category)}</span></div>
        <p>Last checked: ${escapeHTML(job.lastChecked || "Not provided")}</p>
      </article>`).join("");
  }

  [search,category,status].forEach(control => control.addEventListener("input",render));
  clear.addEventListener("click",() => {search.value="";category.value="all";status.value="all";render();});
  fetch("./data/jobs.json").then(response => {
    if (!response.ok) throw new Error("Could not load job data");
    return response.json();
  }).then(data => {
    if (!Array.isArray(data)) throw new Error("Job data must be an array");
    jobs = data.filter(job => job && job.id && job.title && job.organization && job.officialNotificationUrl && job.lastChecked);
    render();
  }).catch(() => {
    count.textContent = "Unavailable";
    list.innerHTML = '<p class="notice">Job data could not be loaded right now. Please refresh later.</p>';
  });
})();