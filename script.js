const jobs = [
  {
    id: "frontend-react-remote",
    title: "Frontend Developer",
    company: "NourTech",
    location: "عن بعد",
    type: "full-time",
    level: "mid",
    salary: 1800,
    date: "2026-05-02",
    tags: ["React", "JavaScript", "CSS"],
    url: "https://www.linkedin.com/jobs/search/?keywords=Frontend%20Developer&location=Remote",
  },
  {
    id: "accountant-dubai",
    title: "محاسب",
    company: "Dar Finance",
    location: "دبي",
    type: "full-time",
    level: "junior",
    salary: 1300,
    date: "2026-04-29",
    tags: ["Excel", "ERP", "تقارير مالية"],
    url: "https://www.linkedin.com/jobs/search/?keywords=Accountant&location=Dubai",
  },
  {
    id: "support-parttime",
    title: "Customer Support Specialist",
    company: "CareDesk",
    location: "عن بعد",
    type: "part-time",
    level: "junior",
    salary: 700,
    date: "2026-05-01",
    tags: ["English", "CRM", "Chat"],
    url: "https://remoteok.com/remote-support-jobs",
  },
  {
    id: "backend-node",
    title: "Backend Engineer",
    company: "StackWave",
    location: "عمّان",
    type: "contract",
    level: "senior",
    salary: 2600,
    date: "2026-04-24",
    tags: ["Node.js", "PostgreSQL", "APIs"],
    url: "https://www.linkedin.com/jobs/search/?keywords=Backend%20Engineer&location=Amman",
  },
  {
    id: "marketing-content",
    title: "Content Marketing Executive",
    company: "Madar Studio",
    location: "بيروت",
    type: "full-time",
    level: "mid",
    salary: 1200,
    date: "2026-04-27",
    tags: ["SEO", "Copywriting", "Social Media"],
    url: "https://www.linkedin.com/jobs/search/?keywords=Content%20Marketing&location=Beirut",
  },
  {
    id: "ui-intern",
    title: "UI/UX Intern",
    company: "Pixel Lab",
    location: "دمشق",
    type: "internship",
    level: "junior",
    salary: 350,
    date: "2026-04-22",
    tags: ["Figma", "Research", "Wireframes"],
    url: "https://www.google.com/search?q=UI%2FUX+Intern+Damascus+jobs",
  },
  {
    id: "data-analyst",
    title: "Data Analyst",
    company: "Insight Bay",
    location: "عن بعد",
    type: "full-time",
    level: "mid",
    salary: 1900,
    date: "2026-04-30",
    tags: ["SQL", "Power BI", "Python"],
    url: "https://www.linkedin.com/jobs/search/?keywords=Data%20Analyst&location=Remote",
  },
  {
    id: "sales-riyadh",
    title: "Sales Representative",
    company: "Tawasol",
    location: "الرياض",
    type: "full-time",
    level: "junior",
    salary: 1100,
    date: "2026-04-18",
    tags: ["B2B", "Arabic", "Pipeline"],
    url: "https://www.linkedin.com/jobs/search/?keywords=Sales%20Representative&location=Riyadh",
  },
];

const labels = {
  "full-time": "دوام كامل",
  "part-time": "دوام جزئي",
  contract: "عقد",
  internship: "تدريب",
  junior: "مبتدئ",
  mid: "متوسط",
  senior: "خبير",
};

const form = document.querySelector("#jobFilters");
const sortSelect = document.querySelector("#sort");
const results = document.querySelector("#results");
const resultCount = document.querySelector("#resultCount");
const resultSummary = document.querySelector("#resultSummary");
const sourceLinks = document.querySelector("#sourceLinks");
const savedJobs = document.querySelector("#savedJobs");
const themeToggle = document.querySelector("#themeToggle");

const saved = new Set(JSON.parse(localStorage.getItem("savedJobs") || "[]"));

const getFilters = () => {
  const data = new FormData(form);
  return {
    keyword: (data.get("keyword") || "").toString().trim().toLowerCase(),
    location: (data.get("location") || "").toString().trim().toLowerCase(),
    type: data.get("type"),
    level: data.get("level"),
    salary: Number(data.get("salary")) || 0,
    remoteOnly: data.get("remoteOnly") === "on",
    sort: sortSelect.value,
  };
};

const getMatchScore = (job, filters) => {
  const haystack = `${job.title} ${job.company} ${job.location} ${job.tags.join(" ")}`.toLowerCase();
  let score = 0;
  if (filters.keyword && haystack.includes(filters.keyword)) score += 3;
  if (filters.location && job.location.toLowerCase().includes(filters.location)) score += 2;
  if (filters.type !== "all" && job.type === filters.type) score += 1;
  if (filters.level !== "all" && job.level === filters.level) score += 1;
  if (filters.remoteOnly && job.location === "عن بعد") score += 1;
  return score;
};

const filterJobs = () => {
  const filters = getFilters();
  const filtered = jobs
    .map((job) => ({ ...job, score: getMatchScore(job, filters) }))
    .filter((job) => {
      const haystack = `${job.title} ${job.company} ${job.location} ${job.tags.join(" ")}`.toLowerCase();
      const keywordOk = !filters.keyword || haystack.includes(filters.keyword);
      const locationOk = !filters.location || job.location.toLowerCase().includes(filters.location);
      const typeOk = filters.type === "all" || job.type === filters.type;
      const levelOk = filters.level === "all" || job.level === filters.level;
      const salaryOk = job.salary >= filters.salary;
      const remoteOk = !filters.remoteOnly || job.location === "عن بعد";
      return keywordOk && locationOk && typeOk && levelOk && salaryOk && remoteOk;
    });

  if (filters.sort === "salary") {
    filtered.sort((a, b) => b.salary - a.salary);
  } else if (filters.sort === "match") {
    filtered.sort((a, b) => b.score - a.score || new Date(b.date) - new Date(a.date));
  } else {
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  renderJobs(filtered, filters);
  renderSources(filters);
};

const renderJobs = (items, filters) => {
  resultCount.textContent = `${items.length} ${items.length === 1 ? "فرصة" : "فرص"}`;
  resultSummary.textContent = filters.keyword || filters.location ? "مطابقة للفلاتر الحالية" : "آخر الفرص المتاحة";

  if (!items.length) {
    results.innerHTML = `<div class="empty-state">ما في نتائج مطابقة حالياً. جرّب كلمة أوسع أو افتح مصادر البحث الجانبية.</div>`;
    renderSaved();
    return;
  }

  results.innerHTML = items.map((job) => jobTemplate(job)).join("");
  document.querySelectorAll("[data-save]").forEach((button) => {
    button.addEventListener("click", () => toggleSave(button.dataset.save));
  });
  renderSaved();
};

const jobTemplate = (job) => {
  const savedClass = saved.has(job.id) ? " is-saved" : "";
  const savedText = saved.has(job.id) ? "محفوظة" : "حفظ";

  return `
    <article class="job-card">
      <div class="job-head">
        <div>
          <h2>${job.title}</h2>
          <p class="company">${job.company}</p>
        </div>
        <span class="salary">$${job.salary.toLocaleString("en-US")}</span>
      </div>
      <div class="tags">
        ${job.tags.map((tag) => `<span class="tag">${tag}</span>`).join("")}
      </div>
      <div class="job-meta">
        <span>${job.location}</span>
        <span>${labels[job.type]}</span>
        <span>${labels[job.level]}</span>
        <span>${formatDate(job.date)}</span>
      </div>
      <div class="job-actions">
        <a class="secondary-button" href="${job.url}" target="_blank" rel="noreferrer">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 17 17 7" />
            <path d="M8 7h9v9" />
          </svg>
          تقديم
        </a>
        <button class="save-button${savedClass}" type="button" data-save="${job.id}">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M19 21 12 17 5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z" />
          </svg>
          ${savedText}
        </button>
      </div>
    </article>
  `;
};

const renderSources = (filters) => {
  const keyword = encodeURIComponent(filters.keyword || "jobs");
  const location = encodeURIComponent(filters.location || (filters.remoteOnly ? "remote" : ""));
  const query = [keyword, location].filter(Boolean).join("%20");

  const sources = [
    ["LinkedIn", `https://www.linkedin.com/jobs/search/?keywords=${keyword}&location=${location}`],
    ["Google Jobs", `https://www.google.com/search?q=${query}+jobs`],
    ["Remote OK", `https://remoteok.com/remote-${keyword}-jobs`],
    ["We Work Remotely", `https://weworkremotely.com/remote-jobs/search?term=${keyword}`],
  ];

  sourceLinks.innerHTML = sources
    .map(
      ([name, url]) => `
        <a class="source-link" href="${url}" target="_blank" rel="noreferrer">
          <span>${name}</span>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 17 17 7" />
            <path d="M8 7h9v9" />
          </svg>
        </a>
      `,
    )
    .join("");
};

const renderSaved = () => {
  const items = jobs.filter((job) => saved.has(job.id));
  savedJobs.innerHTML = items.length
    ? items.map((job) => `<a class="saved-item" href="${job.url}" target="_blank" rel="noreferrer"><span>${job.title}</span><span>${job.location}</span></a>`).join("")
    : `<div class="empty-state">لسه ما حفظت فرص</div>`;
};

const toggleSave = (id) => {
  if (saved.has(id)) {
    saved.delete(id);
  } else {
    saved.add(id);
  }

  localStorage.setItem("savedJobs", JSON.stringify([...saved]));
  filterJobs();
};

const formatDate = (date) =>
  new Intl.DateTimeFormat("ar", {
    month: "short",
    day: "numeric",
  }).format(new Date(date));

form.addEventListener("submit", (event) => {
  event.preventDefault();
  filterJobs();
});

form.addEventListener("input", filterJobs);
sortSelect.addEventListener("change", filterJobs);

themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "" : "dark";
  document.documentElement.dataset.theme = nextTheme;
  localStorage.setItem("theme", nextTheme);
});

document.documentElement.dataset.theme = localStorage.getItem("theme") || "";
filterJobs();
