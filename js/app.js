/* ==========================================================================
   ARTAX DEV — Premium Portfolio · app.js
   Preloader · 5-theme switcher · mobile nav · live GitHub projects ·
   pricing/order/collaboration · online payment handoff ·
   scroll reveal · active nav · AJAX contact form · back-to-top
   ========================================================================== */
(function () {
  "use strict";

  /* ---------------- API configuration ----------------
     Backend endpoints for the contact form and orders.
     The site lives in the root; inner pages set data-base="../" on <body>.
     - PHP (default):  "php/contact.php" + "php/order.php" + "php/payment.php"
     - Ruby (Sinatra): "ruby/app.rb" serves POST /contact and POST /order
       on http://localhost:4567 — point the endpoints there to use Ruby.
     Change API_ENDPOINT / ORDER_ENDPOINT below to switch backends. */
  const PAGE_BASE = (document.body && document.body.dataset.base) || "";
  const API_ENDPOINT = PAGE_BASE + "php/contact.php";
  const ORDER_ENDPOINT = PAGE_BASE + "php/order.php";
  const PAYMENT_ENDPOINT = PAGE_BASE + "php/payment.php";

  /* ================= LOGO CONFIG =================
     برای تغییر لوگو، یکی از دو راه را انجام بده:
     1) فایل «assets/logo.png» را با لوگوی خودت جایگزین کن (بدون تغییر کد).
     2) یا مسیر زیر را به فایل لوگوی جدیدت تغییر بده.
        مثال:  const LOGO_SRC = "assets/my-logo.png";
     این مقدار به‌صورت خودکار روی همه لوگوها اعمال می‌شود:
     نوبار، هیرو، پنل درباره ما، فوتر، پیش‌بارگذاری و favicon.
     اگر فایل پیدا نشود، به LOGO_FALLBACK (نسخه SVG) برمی‌گردد.
  =============================================== */
  const LOGO_SRC = PAGE_BASE + "assets/logo.png";
  const LOGO_FALLBACK = PAGE_BASE + "assets/logo.svg";

  function applyLogo() {
    document.querySelectorAll("[data-logo]").forEach((img) => {
      img.onerror = function () {
        this.onerror = null;
        this.src = LOGO_FALLBACK;
      };
      img.src = LOGO_SRC;
    });
    const favicon = document.querySelector('link[rel="icon"]');
    if (favicon) favicon.setAttribute("href", LOGO_SRC);
  }
  applyLogo();

  /* ---------------- Helpers ---------------- */
  const faDigits = (v) => String(v).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
  const faPrice = (n) => Number(n).toLocaleString("fa-IR");
  const esc = (str) =>
    String(str == null ? "" : str).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));

  function timeAgoFa(iso) {
    const t = new Date(iso).getTime();
    if (!isFinite(t)) return "به‌تازگی";
    const diff = Date.now() - t;
    if (diff <= 60000) return "لحظاتی پیش";
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return faDigits(mins) + " دقیقه پیش";
    const hours = Math.floor(mins / 60);
    if (hours < 24) return faDigits(hours) + " ساعت پیش";
    const days = Math.floor(hours / 24);
    if (days < 30) return faDigits(days) + " روز پیش";
    const months = Math.floor(days / 30);
    if (months < 12) return faDigits(months) + " ماه پیش";
    return faDigits(Math.floor(months / 12)) + " سال پیش";
  }

  /* ---------------- Data ---------------- */
  const skillBars = [
    { name: "HTML5 / CSS3", level: 95 },
    { name: "JavaScript (ES6+)", level: 88 },
    { name: "PHP / Laravel", level: 82 },
    { name: "Vue.js / React", level: 78 },
    { name: "MySQL / SQL", level: 80 },
    { name: "Python / Django", level: 72 }
  ];

  const tags = [
    "HTML5", "CSS3", "JavaScript", "Bootstrap", "Vue.js", "React",
    "PHP", "Laravel", "AJAX", "REST API", "SQL", "MySQL",
    "Python", "Django", "Linux", "Ubuntu", "Git", "GitHub",
    "VS Code", "Docker", "XAMPP", "Composer"
  ];

  /* ---------------- Static fallback projects ----------------
     اگر GitHub API در دسترس نبود (مثلاً rate limit یا آفلاین)،
     این لیست نمایش داده می‌شود. */
  const fallbackProjects = [
    { name: "kiyan-cart", url: "https://github.com/kiyan-rahmati/kiyan-cart", description: "کارت ویزیت دیجیتال و رزومه تعاملی", language: "CSS", stars: 0, forks: 0, pushedAt: "2026-12-19T00:00:00Z", homepage: "https://kiyan-rahmati.github.io/kiyan-cart/", topics: [] },
    { name: "Porton-exam", url: "https://github.com/kiyan-rahmati/Porton-exam", description: "سامانه مدیریت آموزش و آزمون (Proton Exam)", language: "TypeScript", stars: 1, forks: 0, pushedAt: "2026-12-19T00:00:00Z", homepage: "https://kiyan-rahmati.github.io/Porton-exam/", topics: [] },
    { name: "ticketshop", url: "https://github.com/kiyan-rahmati/ticketshop", description: "سیستم فروش بلیت با سبد خرید و مدیریت سفارش", language: "JavaScript", stars: 1, forks: 0, pushedAt: "2026-12-19T00:00:00Z", homepage: "https://kiyan-rahmati.github.io/ticketshop/", topics: [] },
    { name: "naroon_coffe", url: "https://github.com/kiyan-rahmati/naroon_coffe", description: "فروشگاه آنلاین کافه نارون با ۵ تم و پنل ادمین", language: "JavaScript", stars: 1, forks: 0, pushedAt: "2026-12-19T00:00:00Z", homepage: "https://kiyan-rahmati.github.io/naroon_coffe", topics: [] },
    { name: "LexiBot", url: "https://github.com/sepanta-hosseini/LexiBot", description: "بات تلگرام هوش مصنوعی برای یادگیری لغات انگلیسی، ترجمه و مترادف", language: "Python", stars: 0, forks: 0, pushedAt: "2026-11-21T00:00:00Z", homepage: "", topics: [] },
    { name: "TiTanic_survival_prediction", url: "https://github.com/sepanta-hosseini/TiTanic_survival_prediction", description: "پیش‌بینی نجات مسافران تایتانیک با یادگیری ماشین", language: "Python", stars: 0, forks: 0, pushedAt: "2026-12-19T00:00:00Z", homepage: "", topics: [] }
  ].map((p) => Object.assign({ owner: p.url.includes("sepanta") ? "sepanta-hosseini" : "kiyan-rahmati", ownerName: p.url.includes("sepanta") ? "سپنتا حسینی" : "کیان رحمتی" }, p));

  /* ---------------- Live GitHub projects config ---------------- */
  const GITHUB_ACCOUNTS = [
    { login: "kiyan-rahmati", name: "کیان رحمتی" },
    { login: "sepanta-hosseini", name: "سپنتا حسینی" }
  ];
  const GH_CACHE_KEY = "artax-gh-projects-v2";
  const GH_CACHE_TTL = 10 * 60 * 1000; // 10 minutes

  /* توضیحات فارسی پروژه‌های شناخته‌شده (جایگزین توضیح خالی/انگلیسی API) */
  const repoFaDescriptions = {
    "kiyan-rahmati/planner-vue.js-": "اپلیکیشن برنامه‌ریز روزانه با Vue.js",
    "kiyan-rahmati/support-rocket-": "قالب پشتیبانی و تیکتینگ با CSS",
    "kiyan-rahmati/music-player": "پلیر موسیقی وب با رابط مدرن",
    "kiyan-rahmati/novadash": "داشبورد مدیریتی مدرن با Vue.js",
    "kiyan-rahmati/cyber-guess": "بازی حدس امنیتی با منطق تعاملی و رابط جذاب",
    "kiyan-rahmati/Form-pilot": "ابزار ساخت و مدیریت فرم‌های وب",
    "kiyan-rahmati/kiyan-rahmati.github.io": "وب‌سایت شخصی (نسخه اول)",
    "kiyan-rahmati/ticketshop": "سیستم فروش بلیت با سبد خرید و مدیریت سفارش",
    "kiyan-rahmati/firefox_test": "صفحه تب جدید سفارشی فایرفاکس با Bootstrap و PHP",
    "kiyan-rahmati/naroon_coffe": "فروشگاه آنلاین کافه نارون با ۵ تم و پنل ادمین",
    "kiyan-rahmati/CSharp-Learning": "دوره آفلاین زبان C# با درس‌ها و مثال‌های اجرایی",
    "kiyan-rahmati/iran_search": "موتور جستجوی وب فارسی",
    "kiyan-rahmati/kiyan-cart": "کارت ویزیت دیجیتال و رزومه تعاملی",
    "kiyan-rahmati/Porton-exam": "سامانه مدیریت آموزش و آزمون (Proton Exam)",
    "kiyan-rahmati/snake_play_nokia_1": "بازی مار نوکیا در مرورگر با ۵ مرحله",
    "sepanta-hosseini/Number_Guessing_Game": "بازی حدس عدد با پایتون و چند سطح دشواری",
    "sepanta-hosseini/TiTanic_survival_prediction": "پیش‌بینی نجات مسافران تایتانیک با یادگیری ماشین (Pandas، NumPy، Scikit-learn)",
    "sepanta-hosseini/SepantaHosseini-Portfolio": "کارت ویزیت و پورتفولیوی شخصی سپنتا",
    "sepanta-hosseini/LexiBot": "بات تلگرام هوش مصنوعی برای یادگیری لغات انگلیسی، ترجمه و مترادف",
    "sepanta-hosseini/translator-api": "API مترجم",
    "sepanta-hosseini/WeatherBot": "بات تلگرام هواشناسی",
    "sepanta-hosseini/Telegram-babe-bot": "بات تلگرام برای پیدا کردن جملات زیبا برای عزیزان"
  };

  const langColors = {
    JavaScript: "#f1e05a", TypeScript: "#3178c6", Vue: "#41b883", HTML: "#e34c26",
    CSS: "#563d7c", Python: "#3572A5", PHP: "#4F5D95", "C#": "#178600",
    Java: "#b07219", Shell: "#89e051", Ruby: "#701516", default: "#d4af37"
  };

  /* ---------------- Preloader ---------------- */
  const preloader = document.getElementById("preloader");
  window.addEventListener("load", () => {
    setTimeout(() => preloader && preloader.classList.add("hidden"), 500);
  });
  // Safety fallback
  setTimeout(() => preloader && preloader.classList.add("hidden"), 3200);

  /* ---------------- Theme switcher ---------------- */
  const themes = ["obsidian", "navy", "emerald", "ivory", "pearl"];
  const themeLabels = {
    obsidian: "اُبسیدیَن (مشکی طلایی)",
    navy: "نیوی سلطنتی",
    emerald: "زمردی",
    ivory: "عاجی (روشن)",
    pearl: "مرواریدی (روشن)"
  };
  const themeBtn = document.getElementById("theme-toggle");
  let theme = localStorage.getItem("artax-theme") || "obsidian";

  function applyTheme(t) {
    document.body.className = "theme-" + t;
    document.body.setAttribute("data-theme", t);
    localStorage.setItem("artax-theme", t);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t === "ivory" || t === "pearl" ? "#f8f3e7" : "#08080a");
    if (themeBtn) {
      themeBtn.setAttribute("aria-label", "پوسته: " + themeLabels[t]);
      themeBtn.title = "پوسته: " + themeLabels[t];
    }
  }
  applyTheme(theme);

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      theme = themes[(themes.indexOf(theme) + 1) % themes.length];
      applyTheme(theme);
    });
  }

  /* ---------------- Mobile nav ---------------- */
  const menuBtn = document.getElementById("mobile-menu");
  const navLinks = document.getElementById("nav-links");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    navLinks.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      })
    );
  }

  /* ---------------- Render skills bars ---------------- */
  const barsWrap = document.getElementById("skills-bars");
  if (barsWrap) {
    barsWrap.innerHTML = skillBars.map((s) => `
      <div class="skill-row">
        <div class="skill-head"><b>${esc(s.name)}</b><i>${faDigits(s.level)}٪</i></div>
        <div class="skill-bar"><div class="skill-fill" data-level="${s.level}"></div></div>
      </div>`).join("");
  }

  /* ---------------- Render tag cloud ---------------- */
  const tagCloud = document.getElementById("tag-cloud");
  if (tagCloud) {
    tagCloud.innerHTML = tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("");
  }

  /* ---------------- Animate skill bars when visible ---------------- */
  const barObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const fill = entry.target;
        fill.style.width = fill.dataset.level + "%";
        barObserver.unobserve(fill);
      }
    });
  }, { threshold: 0.4 });
  document.querySelectorAll(".skill-fill").forEach((el) => barObserver.observe(el));

  /* ==========================================================
     LIVE PROJECTS — GitHub API (both team accounts)
     ========================================================== */
  const grid = document.getElementById("projects-grid");

  if (grid) {
    const statusBox = document.getElementById("projects-status");
    const statusText = document.getElementById("projects-status-text");
    const refreshBtn = document.getElementById("projects-refresh");
    const filterBtns = Array.from(document.querySelectorAll("#project-filters .filter-btn"));

    let liveRepos = [];
    let activeFilter = "all";
    let currentSource = "live";
    let loading = false;
    const ownerScope = grid.dataset.owner || "";
    const cardLimit = Number(grid.dataset.limit || 0);

    function scopedRepos() {
      return liveRepos.filter((p) => !ownerScope || p.owner === ownerScope);
    }

    function updateOverview() {
      const totalEl = document.getElementById("ov-total");
      if (!totalEl) return;
      const scoped = scopedRepos();
      const langs = new Set(scoped.map((p) => p.language).filter(Boolean));
      const stars = scoped.reduce((sum, p) => sum + (Number(p.stars) || 0), 0);
      const latest = scoped
        .map((p) => new Date(p.pushedAt).getTime())
        .filter((t) => isFinite(t))
        .sort((a, b) => b - a)[0];
      totalEl.textContent = faDigits(scoped.length);
      const starsEl = document.getElementById("ov-stars");
      const langsEl = document.getElementById("ov-langs");
      const latestEl = document.getElementById("ov-latest");
      if (starsEl) starsEl.textContent = faDigits(stars);
      if (langsEl) langsEl.textContent = faDigits(langs.size);
      if (latestEl) latestEl.textContent = latest ? timeAgoFa(new Date(latest).toISOString()) : "—";
    }

    function statusLabel(sourceNote) {
      const count = scopedRepos().length;
      const base = ownerScope
        ? `زنده از GitHub · ${faDigits(count)} پروژه`
        : `زنده از GitHub · ${faDigits(count)} پروژه از ${faDigits(GITHUB_ACCOUNTS.length)} حساب`;
      return sourceNote ? base + " " + sourceNote : base;
    }

    function setStatus(state, text) {
      if (statusBox) {
        statusBox.classList.remove("is-loading", "is-live", "is-error");
        statusBox.classList.add("is-" + state);
      }
      if (statusText) statusText.textContent = text;
    }

    function renderLoadingCards(count) {
      grid.innerHTML = Array.from({ length: count || 6 }).map(() => `
        <div class="project-skeleton" aria-hidden="true">
          <span class="sk sk-line sk-sm"></span>
          <span class="sk sk-line sk-lg"></span>
          <span class="sk sk-line"></span>
          <span class="sk sk-line"></span>
          <span class="sk sk-line sk-md"></span>
          <span class="sk sk-line sk-sm"></span>
        </div>`).join("");
    }

    function repoCard(p, idx) {
      const ownerClass = p.owner === "sepanta-hosseini" ? "sepanta" : "kiyan";
      const color = langColors[p.language] || langColors.default;
      const topics = (p.topics || []).slice(0, 3).map((t) => `<span class="topic-chip">#${esc(t)}</span>`).join("");
      const desc = p.description || "پروژه‌ای از تیم ARTAX DEV — برای جزئیات بیشتر در گیت‌هاب ببینید.";
      let home = (p.homepage || "").trim();
      if (home && !/^https?:\/\//i.test(home)) home = "https://" + home;

      return `
      <article class="project-card project-card--live reveal visible" data-owner="${esc(p.owner)}" style="animation-delay:${Math.min(idx, 10) * 45}ms">
        <div class="project-top">
          <span class="project-owner"><i class="owner-dot owner-dot--${ownerClass}"></i>${esc(p.ownerName)}</span>
          <span class="project-num">PROJECT ${faDigits(String(idx + 1).padStart(2, "0"))}</span>
        </div>
        <h3><a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.name)}</a></h3>
        <p>${esc(desc)}</p>
        <div class="project-tech">
          ${p.language ? `<span class="lang-chip"><i style="background:${color}"></i>${esc(p.language)}</span>` : ""}
          ${topics}
        </div>
        <div class="project-meta">
          <span title="ستاره‌ها">★ ${faDigits(p.stars || 0)}</span>
          ${p.forks ? `<span title="فورک">⑂ ${faDigits(p.forks)}</span>` : ""}
          <span class="project-updated">به‌روزرسانی: ${timeAgoFa(p.pushedAt)}</span>
        </div>
        <div class="project-links">
          <a href="${esc(p.url)}" target="_blank" rel="noopener" class="project-link">مشاهده در گیت‌هاب ←</a>
          ${home ? `<a href="${esc(home)}" target="_blank" rel="noopener" class="project-link project-link--demo">دموی زنده ↗</a>` : ""}
        </div>
      </article>`;
    }

    function renderProjects() {
      const ownerFilter = ownerScope || activeFilter;
      let list = liveRepos.filter((p) => ownerFilter === "all" || p.owner === ownerFilter);
      if (cardLimit > 0) list = list.slice(0, cardLimit);
      if (!list.length) {
        grid.innerHTML = `<div class="projects-empty">پروژه‌ای برای این فیلتر پیدا نشد.</div>`;
        return;
      }
      grid.innerHTML = list.map(repoCard).join("");
    }

    function readCache() {
      try {
        const raw = sessionStorage.getItem(GH_CACHE_KEY);
        if (!raw) return null;
        const cache = JSON.parse(raw);
        if (!cache || !Array.isArray(cache.repos) || !cache.repos.length) return null;
        if (Date.now() - cache.ts > GH_CACHE_TTL) return null;
        return cache.repos;
      } catch (e) {
        return null;
      }
    }

    function writeCache(repos) {
      try {
        sessionStorage.setItem(GH_CACHE_KEY, JSON.stringify({ ts: Date.now(), repos }));
      } catch (e) { /* ignore quota / privacy mode */ }
    }

    async function fetchAccountRepos(account) {
      const url = `https://api.github.com/users/${encodeURIComponent(account.login)}/repos?per_page=100&sort=pushed`;
      const res = await fetch(url, { headers: { Accept: "application/vnd.github+json" } });
      if (!res.ok) {
        const err = new Error(res.status === 403 ? "rate-limit" : "http-" + res.status);
        err.status = res.status;
        throw err;
      }
      const list = await res.json();
      if (!Array.isArray(list)) throw new Error("invalid-payload");

      return list
        .filter((r) =>
          r && !r.fork &&
          r.name.toLowerCase() !== account.login.toLowerCase() &&
          r.name.toLowerCase() !== ".github"
        )
        .map((r) => ({
          owner: account.login,
          ownerName: account.name,
          name: r.name,
          url: r.html_url,
          description: repoFaDescriptions[`${account.login}/${r.name}`] || r.description || "",
          language: r.language || "",
          stars: Number(r.stargazers_count) || 0,
          forks: Number(r.forks_count) || 0,
          pushedAt: r.pushed_at || r.updated_at || new Date().toISOString(),
          homepage: r.homepage || "",
          topics: Array.isArray(r.topics) ? r.topics : []
        }));
    }

    async function loadLiveProjects(force) {
      if (loading) return;
      loading = true;
      if (refreshBtn) refreshBtn.classList.add("spinning");
      clearTimeout(loadLiveProjects._t);

      if (!force) {
        const cached = readCache();
        if (cached) {
          liveRepos = cached;
          currentSource = "live";
          renderProjects();
          updateOverview();
          setStatus("live", statusLabel("(از کش موقت)"));
          loading = false;
          if (refreshBtn) refreshBtn.classList.remove("spinning");
          return;
        }
      }

      if (!liveRepos.length) {
        renderLoadingCards(cardLimit > 0 ? cardLimit : 6);
        setStatus("loading", "در حال دریافت پروژه‌ها از GitHub ...");
      } else {
        setStatus("loading", "در حال بروزرسانی لیست پروژه‌ها ...");
      }

      try {
        const results = await Promise.allSettled(GITHUB_ACCOUNTS.map(fetchAccountRepos));
        const okAccounts = [];
        const failedAccounts = [];
        const combined = [];

        results.forEach((r, i) => {
          const acc = GITHUB_ACCOUNTS[i];
          if (r.status === "fulfilled") {
            okAccounts.push(acc);
            combined.push(...r.value);
          } else {
            failedAccounts.push(acc.name);
          }
        });

        if (!combined.length) throw new Error("all-failed");

        combined.sort((a, b) => new Date(b.pushedAt) - new Date(a.pushedAt));
        liveRepos = combined;
        currentSource = "live";
        writeCache(liveRepos);
        renderProjects();
        updateOverview();

        if (failedAccounts.length) {
          setStatus("error", `زنده از GitHub · ${faDigits(scopedRepos().length)} پروژه — دریافت پروژه‌های ${failedAccounts.join("، ")} ناموفق بود (محدودیت موقت API)`);
        } else {
          setStatus("live", statusLabel());
        }
      } catch (err) {
        // Fallback to static curated list
        liveRepos = fallbackProjects.slice();
        currentSource = "fallback";
        renderProjects();
        updateOverview();
        setStatus("error", "اتصال به GitHub API برقرار نشد — نمایش نمونه‌کارهای منتخب (برای تلاش دوباره روی ↻ بزنید)");
      } finally {
        loading = false;
        if (refreshBtn) refreshBtn.classList.remove("spinning");
      }
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.filter || "all";
        filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
        renderProjects();
      });
    });

    if (refreshBtn) {
      refreshBtn.addEventListener("click", () => {
        try { sessionStorage.removeItem(GH_CACHE_KEY); } catch (e) { /* ignore */ }
        loadLiveProjects(true);
      });
    }

    loadLiveProjects(false);
  }

  /* ---------------- Reveal on scroll ---------------- */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal, .section-head, .service-card, .testimonial, .contact-card, .about-panel, .path-card, .price-card").forEach((el) => {
    if (el.classList.contains("visible")) return;
    el.classList.add("reveal");
    revealObserver.observe(el);
  });

  /* ---------------- Back to top ---------------- */
  const backTop = document.getElementById("back-to-top");
  if (backTop) {
    backTop.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------------- Navbar scroll + active link ---------------- */
  const navbar = document.getElementById("navbar");
  const sections = Array.from(document.querySelectorAll("section[id]"));
  const navAnchors = Array.from(document.querySelectorAll(".nav-links a"));
  const isHomePage = !!document.getElementById("home");

  function onScroll() {
    const y = window.scrollY;
    if (navbar) navbar.classList.toggle("scrolled", y > 20);

    // active link (in-page sections on the home page only; subpages keep their static active link)
    if (isHomePage) {
      let current = "";
      sections.forEach((sec) => {
        if (y >= sec.offsetTop - 140) current = sec.id;
      });
      // Sections without a nav item (skills / live-projects / testimonials) keep the previous active link.
      const targetHref = (!current || current === "home")
        ? "index.html"
        : navAnchors.some((a) => a.getAttribute("href") === "index.html#" + current)
          ? "index.html#" + current
          : "";
      if (targetHref) {
        navAnchors.forEach((a) => {
          const href = a.getAttribute("href") || "";
          if (href === "index.html" || href.startsWith("index.html#")) {
            a.classList.toggle("active", href === targetHref);
          }
        });
      }
    }

    // back to top
    if (backTop) backTop.classList.toggle("visible", y > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------------- Contact form (AJAX -> PHP) ---------------- */
  const form = document.getElementById("contact-form");
  const formBtn = document.getElementById("form-btn");
  const formBtnText = document.getElementById("form-btn-text");
  const formLoader = document.getElementById("form-loader");
  const formMessage = document.getElementById("form-message");

  function showMessage(type, text) {
    if (!formMessage) return;
    formMessage.className = "form-message show " + type;
    formMessage.textContent = text;
  }

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      // Basic client-side validation
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const subject = form.subject.value.trim();
      const message = form.message.value.trim();
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (!name || !subject || !message) { showMessage("error", "لطفاً همه فیلدها را پر کنید."); return; }
      if (!emailOk) { showMessage("error", "آدرس پست الکترونیک معتبر نیست."); return; }

      formBtn.disabled = true;
      formBtnText.textContent = "در حال ارسال ...";
      if (formLoader) formLoader.style.display = "inline-block";
      if (formMessage) formMessage.className = "form-message";

      try {
        const res = await fetch(API_ENDPOINT, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" }
        });
        const data = await res.json();

        if (res.ok && data.status === "success") {
          showMessage("success", data.message || "پیام شما با موفقیت ارسال شد.");
          form.reset();
        } else {
          showMessage("error", data.message || "خطا در ارسال پیام.");
        }
      } catch (err) {
        if (navigator.onLine === false) {
          showMessage("error", "اتصال اینترنت قطع است. لطفاً پس از برقراری اتصال دوباره تلاش کنید.");
        } else {
          showMessage("error", "خطا در ارتباط با سرور. لطفاً از طریق ایمیل تماس بگیرید.");
        }
      } finally {
        formBtn.disabled = false;
        formBtnText.textContent = "ارسال پیام";
        if (formLoader) formLoader.style.display = "none";
      }
    });
  }

  /* ==========================================================
     PRICING · ORDER · COLLABORATION · ONLINE PAYMENT
     ========================================================== */
  const orderForm = document.getElementById("order-form");
  if (orderForm) {
    const tabs = Array.from(document.querySelectorAll(".order-tab"));
    const panels = Array.from(document.querySelectorAll(".order-panel"));
    const submitBtn = document.getElementById("order-submit");
    const submitText = document.getElementById("order-submit-text");
    const orderLoader = document.getElementById("order-loader");
    const orderMsg = document.getElementById("order-message");
    const packageSelect = document.getElementById("order-package");
    const priceText = document.getElementById("order-price-text");
    let activeTab = "order";

    function showOrderMessage(type, text) {
      if (!orderMsg) return;
      orderMsg.className = "form-message show " + type;
      orderMsg.textContent = text;
    }
    function clearOrderMessage() {
      if (!orderMsg) return;
      orderMsg.className = "form-message";
      orderMsg.textContent = "";
    }

    function updatePricePreview() {
      if (!packageSelect || !priceText) return;
      const opt = packageSelect.options[packageSelect.selectedIndex];
      const price = Number(opt && opt.dataset.price ? opt.dataset.price : 0);
      priceText.textContent = price > 0 ? faPrice(price) + " تومان" : "توافقی (پس از مشاوره)";
    }
    if (packageSelect) packageSelect.addEventListener("change", updatePricePreview);
    updatePricePreview();

    function switchTab(tab) {
      activeTab = tab;
      tabs.forEach((t) => {
        const on = t.dataset.tab === tab;
        t.classList.toggle("active", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
      });
      panels.forEach((p) => { p.hidden = p.dataset.panel !== tab; });
      if (submitText) submitText.textContent = tab === "order" ? "ثبت سفارش و ادامه" : "ارسال درخواست همکاری";
      clearOrderMessage();
    }

    tabs.forEach((t) => t.addEventListener("click", () => switchTab(t.dataset.tab)));

    // "ثبت سفارش این بسته" buttons on pricing cards
    document.querySelectorAll("[data-select-package]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pkg = btn.dataset.selectPackage;
        switchTab("order");
        if (packageSelect) {
          packageSelect.value = pkg;
          updatePricePreview();
        }
        const online = orderForm.querySelector('input[name="payment_method"][value="online"]');
        if (online) online.checked = true;
        const target = document.getElementById("order");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        const nameInput = document.getElementById("order-name");
        if (nameInput) setTimeout(() => { try { nameInput.focus({ preventScroll: true }); } catch (e) { nameInput.focus(); } }, 500);
      });
    });

    // Preselect package from URL: pricing.html?package=business
    try {
      const wanted = new URLSearchParams(window.location.search).get("package");
      if (wanted && packageSelect && Array.from(packageSelect.options).some((o) => o.value === wanted)) {
        packageSelect.value = wanted;
        updatePricePreview();
      }
    } catch (e) { /* ignore */ }

    const val = (id) => {
      const el = document.getElementById(id);
      return el ? String(el.value || "").trim() : "";
    };
    const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

    orderForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearOrderMessage();

      const isOrder = activeTab === "order";
      const name = val(isOrder ? "order-name" : "collab-name");
      const email = val(isOrder ? "order-email" : "collab-email");
      const phone = val(isOrder ? "order-phone" : "collab-phone");
      const message = val(isOrder ? "order-message" : "collab-message");

      if (!name) { showOrderMessage("error", "لطفاً نام و نام خانوادگی را وارد کنید."); return; }
      if (!emailOk(email)) { showOrderMessage("error", "آدرس پست الکترونیک معتبر نیست."); return; }
      if (isOrder && !packageSelect.value) { showOrderMessage("error", "لطفاً بسته مورد نظر را انتخاب کنید."); return; }
      if (!isOrder && !val("collab-role")) { showOrderMessage("error", "لطفاً حوزه همکاری را انتخاب کنید."); return; }
      if (message.length < 10) { showOrderMessage("error", "لطفاً توضیحات را کامل‌تر بنویسید (حداقل ۱۰ کاراکتر)."); return; }

      const payload = new FormData();
      payload.append("type", activeTab);
      payload.append("name", name);
      payload.append("email", email);
      payload.append("phone", phone);
      payload.append("message", message);
      payload.append("website", val("order-website")); // honeypot

      if (isOrder) {
        const methodEl = orderForm.querySelector('input[name="payment_method"]:checked');
        payload.append("package", packageSelect.value);
        payload.append("payment_method", methodEl ? methodEl.value : "consult");
        payload.append("deadline", val("order-deadline"));
        payload.append("budget", val("order-budget"));
      } else {
        payload.append("role", val("collab-role"));
        payload.append("portfolio", val("collab-portfolio"));
      }

      function showDemoSuccess() {
        const demoId = "ARX-DEMO-" + Math.floor(1000 + Math.random() * 9000);
        if (isOrder) {
          const pkgOpt = packageSelect ? packageSelect.options[packageSelect.selectedIndex] : null;
          const title = pkgOpt ? pkgOpt.dataset.title || "" : "";
          const method = payload.get("payment_method") || "consult";
          let extra = "این ثبت در حالت نمایشی انجام شد؛ پس از راه‌اندازی سایت روی هاست، سفارش به‌صورت واقعی ثبت و به ایمیل تیم ارسال می‌شود.";
          if (method === "online") extra += " پرداخت آنلاین نیز پس از تکمیل پیکربندی درگاه فعال خواهد شد.";
          showOrderMessage("success", `سفارش نمایشی شما${title ? " («" + title + "»)" : ""} با کد ${demoId} ثبت شد. ` + extra);
          orderForm.reset();
          updatePricePreview();
        } else {
          showOrderMessage("success", `درخواست همکاری نمایشی شما با کد ${demoId} ثبت شد. این ثبت در حالت نمایشی انجام شد؛ پس از راه‌اندازی روی هاست به‌صورت واقعی ارسال می‌شود.`);
          orderForm.reset();
        }
      }

      submitBtn.disabled = true;
      submitText.textContent = "در حال ارسال ...";
      if (orderLoader) orderLoader.style.display = "inline-block";

      try {
        const res = await fetch(ORDER_ENDPOINT, {
          method: "POST",
          body: payload,
          headers: { Accept: "application/json" }
        });
        const resType = res.headers.get("content-type") || "";
        const data = resType.indexOf("application/json") !== -1
          ? await res.json().catch(() => null)
          : null;

        // Static hosting or backend not deployed yet → showcase mode (demonstration).
        // Our PHP/Ruby endpoints always answer JSON, so a non-JSON success/404/405 means
        // the site is running on a static host (e.g. GitHub Pages) without the backend.
        if (!data && (res.ok || [403, 404, 405, 501].includes(res.status))) {
          showDemoSuccess();
          return;
        }
        if (!res.ok || !data || data.status !== "success") {
          showOrderMessage("error", (data && data.message) || "خطا در ثبت درخواست. لطفاً دوباره تلاش کنید.");
          return;
        }

        const orderId = data.order_id || "";
        const method = isOrder ? (payload.get("payment_method") || "consult") : "";

        // Collaboration request — no payment
        if (!isOrder) {
          showOrderMessage("success", data.message || `درخواست همکاری شما با کد ${orderId} ثبت شد. به‌زودی با شما تماس می‌گیریم.`);
          orderForm.reset();
          return;
        }

        // Card-to-card or phone consultation — order saved, no gateway redirect
        if (method !== "online" || !Number(data.amount)) {
          let extra = "";
          if (method === "card") extra = " شماره کارت و جزئیات پرداخت برای شما ارسال می‌شود.";
          if (method === "consult") extra = " برای هماهنگی پرداخت با شما تماس می‌گیریم.";
          if (method === "online") extra = " برای پروژه سفارشی، مبلغ پس از مشاوره اعلام و پرداخت می‌شود.";
          showOrderMessage("success", `سفارش شما با کد پیگیری ${orderId} ثبت شد.` + extra);
          orderForm.reset();
          updatePricePreview();
          return;
        }

        // Online payment — request gateway URL from server (Zarinpal)
        showOrderMessage("info", `سفارش شما با کد ${orderId} ثبت شد؛ در حال انتقال به درگاه پرداخت امن ...`);
        submitText.textContent = "در حال انتقال به درگاه ...";

        const payRes = await fetch(PAYMENT_ENDPOINT, {
          method: "POST",
          body: new URLSearchParams({ order_id: orderId }),
          headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" }
        });
        const payType = payRes.headers.get("content-type") || "";
        const pay = payType.indexOf("application/json") !== -1
          ? await payRes.json().catch(() => null)
          : null;

        if (payRes.ok && pay && pay.status === "success" && pay.payment_url) {
          window.location.href = pay.payment_url;
          return;
        }

        // Gateway not configured yet (showcase mode) — order is saved, explain politely
        if (!pay || pay.code === "gateway_unconfigured" || pay.code === "no_amount") {
          const note = pay && pay.message
            ? pay.message
            : "پرداخت آنلاین پس از راه‌اندازی درگاه فعال می‌شود.";
          showOrderMessage("success", `سفارش شما با کد پیگیری ${orderId} ثبت شد. ${note}`);
          orderForm.reset();
          updatePricePreview();
          return;
        }

        showOrderMessage("error",
          `سفارش شما با کد پیگیری ${orderId} ثبت شد، اما اتصال به درگاه پرداخت ممکن نشد: ` +
          (pay.message || "خطای نامشخص") +
          " — می‌توانید از طریق کارت به کارت یا تماس تلفنی پرداخت کنید."
        );
      } catch (err) {
        // Offline: don't pretend the order was saved — ask the user to reconnect.
        if (navigator.onLine === false) {
          showOrderMessage("error", "اتصال اینترنت قطع است و ثبت سفارش انجام نشد. لطفاً پس از برقراری اتصال دوباره تلاش کنید.");
          return;
        }
        // Network error / file:// preview / static hosting → demo mode
        showDemoSuccess();
      } finally {
        submitBtn.disabled = false;
        submitText.textContent = activeTab === "order" ? "ثبت سفارش و ادامه" : "ارسال درخواست همکاری";
        if (orderLoader) orderLoader.style.display = "none";
      }
    });
  }

  /* ==========================================================
     PWA · Service Worker · Install button · Install help modal
     ========================================================== */
  (() => {
    const DOC = document.documentElement;
    const DOWNLOAD_URL = PAGE_BASE + "downloads/artax-dev-app.zip";
    const standalone = () =>
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
      window.navigator.standalone === true;
    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    let deferredPrompt = null;
    let modalEl = null;

    const statusEl = document.getElementById("app-status");
    function setStatus(text) { if (statusEl) statusEl.textContent = text; }

    function syncInstalledState() {
      const installed = standalone();
      DOC.classList.toggle("pwa-installed", installed);
      if (installed) {
        setStatus("✓ وب‌اپ ARTAX DEV روی این دستگاه نصب شده است؛ از صفحه اصلی یا منوی برنامه‌ها بازش کن.");
      } else if (deferredPrompt) {
        setStatus("وب‌اپ آماده نصب است — روی دکمه «نصب وب‌اپ» بزن.");
      } else if (isIOS) {
        setStatus("روی iPhone / iPad: دکمه اشتراک‌گذاری (Share) ← «افزودن به صفحه اصلی» (Add to Home Screen).");
      } else {
        setStatus("برای نصب، دکمه «نصب وب‌اپ» را بزن؛ اگر پنجره نصب باز نشد، از منوی مرورگر گزینه «Install app / نصب برنامه» را انتخاب کن.");
      }
    }

    function closeModal() {
      if (!modalEl) return;
      modalEl.classList.remove("open");
      modalEl.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    function openModal() {
      if (!modalEl) {
        modalEl = document.createElement("div");
        modalEl.className = "install-modal";
        modalEl.id = "install-modal";
        modalEl.setAttribute("role", "dialog");
        modalEl.setAttribute("aria-modal", "true");
        modalEl.setAttribute("aria-labelledby", "install-modal-title");
        modalEl.setAttribute("aria-hidden", "true");
        modalEl.innerHTML = `
          <div class="install-modal-backdrop" data-close-modal></div>
          <div class="install-modal-card" role="document">
            <button type="button" class="install-modal-close" data-close-modal aria-label="بستن">✕</button>
            <span class="install-modal-kicker">اپلیکیشن ARTAX DEV</span>
            <h3 id="install-modal-title">نصب وب‌اپ روی دستگاه</h3>
            <p class="install-modal-lead" id="install-modal-lead"></p>
            <ol class="install-steps" id="install-modal-steps"></ol>
            <div class="install-modal-actions">
              <a class="btn btn-gold btn-sm" href="${esc(DOWNLOAD_URL)}" download>دانلود نسخه ZIP</a>
              <button type="button" class="btn btn-ghost btn-sm" data-close-modal>متوجه شدم</button>
            </div>
          </div>`;
        document.body.appendChild(modalEl);
        modalEl.addEventListener("click", (e) => {
          if (e.target.closest("[data-close-modal]")) closeModal();
        });
      }

      const stepsEl = modalEl.querySelector("#install-modal-steps");
      const leadEl = modalEl.querySelector("#install-modal-lead");
      const steps = [];
      if (deferredPrompt) {
        leadEl.textContent = "مرورگر تو از نصب مستقیم پشتیبانی می‌کند.";
        steps.push("روی دکمه «نصب وب‌اپ» بزن و در پنجره بازشده گزینه Install / نصب را تأیید کن.");
        steps.push("آیکون ARTAX DEV روی صفحه اصلی یا میز برنامه‌ها اضافه می‌شود.");
      } else if (isIOS) {
        leadEl.textContent = "در Safari روی iPhone یا iPad این مراحل را انجام بده:";
        steps.push("دکمه اشتراک‌گذاری (Share) در نوار پایین Safari را بزن.");
        steps.push("گزینه «Add to Home Screen» (افزودن به صفحه اصلی) را انتخاب کن.");
        steps.push("روی «Add» بزن تا آیکون ARTAX DEV روی صفحه اصلی ظاهر شود.");
      } else {
        leadEl.textContent = "اگر مرورگرت پنجره نصب را نشان نداد، از منوی مرورگر استفاده کن یا نسخه ZIP را دانلود کن:";
        steps.push("در Chrome / Edge روی منوی سه‌نقطه (⋮) بزن و «Install app» یا «Apps → Install this site as an app» را انتخاب کن.");
        steps.push("نسخه ZIP را دانلود کن و برای اجرای کامل PWA آن را روی localhost یا یک هاست HTTPS قرار بده.");
        steps.push("پس از نصب، وب‌اپ از صفحه اصلی/میز برنامه‌ها و حتی بدون اینترنت باز می‌شود.");
      }
      stepsEl.innerHTML = steps.map((s) => `<li>${esc(s)}</li>`).join("");
      modalEl.classList.add("open");
      modalEl.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      const closeBtn = modalEl.querySelector(".install-modal-close");
      if (closeBtn) closeBtn.focus({ preventScroll: true });
    }

    async function triggerInstall() {
      if (standalone()) { syncInstalledState(); return; }
      if (deferredPrompt) {
        const promptEvent = deferredPrompt;
        deferredPrompt = null;
        try {
          promptEvent.prompt();
          const choice = await promptEvent.userChoice;
          if (choice && choice.outcome === "accepted") {
            setStatus("در حال نصب وب‌اپ ...");
            return;
          }
          setStatus("نصب لغو شد؛ هر وقت خواستی دوباره روی «نصب وب‌اپ» بزن.");
        } catch (err) {
          syncInstalledState();
          openModal();
        }
        return;
      }
      openModal();
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });

    // Delegated clicks so buttons added later (or in the modal) work too.
    document.addEventListener("click", (e) => {
      const btn = e.target.closest && e.target.closest("[data-install-app]");
      if (btn) {
        e.preventDefault();
        triggerInstall();
      }
    });

    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredPrompt = e;
      DOC.classList.add("pwa-installable");
      syncInstalledState();
    });
    window.addEventListener("appinstalled", () => {
      deferredPrompt = null;
      DOC.classList.remove("pwa-installable");
      DOC.classList.add("pwa-installed");
      setStatus("✓ وب‌اپ با موفقیت نصب شد — از صفحه اصلی یا منوی برنامه‌ها بازش کن.");
    });
    if (window.matchMedia) {
      try {
        window.matchMedia("(display-mode: standalone)").addEventListener("change", syncInstalledState);
      } catch (e) { /* older browsers */ }
    }
    syncInstalledState();

    // Register the service worker (needs HTTPS or localhost; skipped on file://)
    if ("serviceWorker" in navigator && /^https?:$/.test(window.location.protocol)) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register(PAGE_BASE + "sw.js").catch((err) => {
          console.warn("Service worker registration failed:", err && err.message ? err.message : err);
        });
      });
    }
  })();

  /* ---------------- Year ---------------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Run once on load
  onScroll();
})();
