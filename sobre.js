(function () {
  'use strict';

  var root = document.documentElement;
  var currentLang = 'pt';
  var themeToggle = document.getElementById('theme-toggle');
  var metaTheme = document.getElementById('meta-theme-color');
  var metaDescEl = document.querySelector('meta[name="description"]');
  var ptMetaDesc = metaDescEl ? metaDescEl.getAttribute('content') : '';

  function setThemeAria() {
    if (!themeToggle) return;
    var dark = root.getAttribute('data-theme') === 'dark';
    themeToggle.setAttribute('aria-pressed', dark ? 'true' : 'false');
    themeToggle.setAttribute('aria-label', currentLang === 'en'
      ? (dark ? 'Switch to light theme' : 'Switch to dark theme')
      : (dark ? 'Ativar tema claro' : 'Ativar tema escuro'));
  }
  function setNavAria(open) {
    if (!navToggle) return;
    navToggle.setAttribute('aria-label', currentLang === 'en'
      ? (open ? 'Close navigation menu' : 'Open navigation menu')
      : (open ? 'Fechar menu de navegação' : 'Abrir menu de navegação'));
  }

  function applyTheme(t) {
    var next = t === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    if (metaTheme) metaTheme.setAttribute('content', next === 'dark' ? '#0a1117' : '#f1f4f6');
    setThemeAria();
    try { localStorage.setItem('cerjo-theme', next); } catch (e) {}
  }

  if (themeToggle) {
    applyTheme(root.getAttribute('data-theme') || 'light');
    themeToggle.addEventListener('click', function () {
      applyTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  }

  var navToggle = document.getElementById('nav-toggle');
  var siteNav = document.getElementById('site-nav');
  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function () {
      var open = !siteNav.classList.contains('is-open');
      siteNav.classList.toggle('is-open', open);
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      setNavAria(open);
    });
    siteNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        siteNav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        setNavAria(false);
      });
    });
  }

  /* Timeline filter + gentle IntersectionObserver reveal */
  var tlBtns = Array.prototype.slice.call(document.querySelectorAll('[data-tl-filter]'));
  var tlItems = Array.prototype.slice.call(document.querySelectorAll('#tl-list .tl-entry'));
  var tlCount = document.getElementById('tl-count');
  var currentTl = 'all';

  function updateTimeline() {
    var shown = 0;
    tlItems.forEach(function (el) {
      var ok = currentTl === 'all' || el.getAttribute('data-kind') === currentTl;
      el.hidden = !ok;
      if (ok) shown += 1;
    });
    if (tlCount) {
      tlCount.textContent = currentLang === 'en'
        ? 'Showing ' + shown + ' milestones'
        : 'Exibindo ' + shown + ' marcos';
    }
  }

  tlBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      currentTl = btn.getAttribute('data-tl-filter');
      tlBtns.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      updateTimeline();
    });
  });

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    tlItems.forEach(function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight) el.classList.add('is-pending');
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.remove('is-pending'); io.unobserve(e.target); }
      });
    }, { threshold: 0.08 });
    tlItems.forEach(function (el) { io.observe(el); });
  }

  /* Chronology Data (verified UTC repo creation dates + local Cerjo Media Studio) */
  var CHRONO = [
    { key: '2023-04-06', pt: 'Abr/2023', en: 'Apr 2023', name: 'TCC FAETEC (Java)', srcPt: '1º commit comprovado (06/04/2023)', srcEn: 'First verified commit (Apr 6, 2023)', stPt: 'Histórico · formação técnica', stEn: 'Historical · vocational capstone', hist: true },
    { key: '2025-09-23', pt: 'Set/2025', en: 'Sep 2025', name: 'RPG Ficha (legado)', srcPt: 'Criação do repo GitHub (UTC)', srcEn: 'GitHub repo created (UTC)', stPt: 'Histórico · legado', stEn: 'Historical · legacy', hist: true },
    { key: '2025-12-02', pt: 'Dez/2025', en: 'Dec 2025', name: 'O Livro Vermelho', srcPt: 'Criação do repo GitHub (UTC)', srcEn: 'GitHub repo created (UTC)', stPt: 'Em produção (uso pessoal)', stEn: 'Production (personal)', href: '/showcase#demos' },
    { key: '2026-05-26', pt: 'Mai/2026', en: 'May 2026', name: 'AcademiaApp', srcPt: 'Criação do repo GitHub (UTC)', srcEn: 'GitHub repo created (UTC)', stPt: 'Em produção (em evolução)', stEn: 'Production (evolving)', href: '/projetos/academia' },
    { key: '2026-08-12', pt: 'Ago/2026', en: 'Aug 2026', name: 'Sports Motion Analyzer', srcPt: 'Criação do repo GitHub (UTC)', srcEn: 'GitHub repo created (UTC)', stPt: 'Experimental · repo privado', stEn: 'Experimental · private repo' },
    { key: '2026-08-21', pt: 'Ago/2026', en: 'Aug 2026', name: 'NutriApp', srcPt: 'Criação do repo GitHub (UTC)', srcEn: 'GitHub repo created (UTC)', stPt: 'Em desenvolvimento · privado', stEn: 'In development · private' },
    { key: '2026-08-26', pt: 'Ago/2026', en: 'Aug 2026', name: 'Vértice Performance', srcPt: 'Criação do repo GitHub (UTC)', srcEn: 'GitHub repo created (UTC)', stPt: 'Proposta conceitual', stEn: 'Concept proposal', href: 'https://vertice-performance-alpha.vercel.app/' },
    { key: '2026-09-01', pt: 'Set/2026', en: 'Sep 2026', name: 'Cerjo Control Center / DevBoard', srcPt: 'Criação do repo GitHub (UTC)', srcEn: 'GitHub repo created (UTC)', stPt: 'Interno · v1.0.1 (29/12/2026)', stEn: 'Internal · v1.0.1 (Dec 2026)' },
    { key: '2026-09-02a', pt: 'Set/2026', en: 'Sep 2026', name: 'StageTrack', srcPt: 'Criação do repo GitHub (UTC)', srcEn: 'GitHub repo created (UTC)', stPt: 'Em desenvolvimento', stEn: 'In development', href: 'https://github.com/krrozino/stagetrack' },
    { key: '2026-09-02b', pt: 'Set/2026', en: 'Sep 2026', name: 'cerjo.dev', srcPt: 'Criação do repo GitHub (UTC)', srcEn: 'GitHub repo created (UTC)', stPt: 'Portfólio oficial (à parte dos 18)', stEn: 'Portfolio (outside the 18)', hist: true },
    { key: '2026-09-02c', pt: 'Set/2026', en: 'Sep 2026', name: 'Pádua FloodSim', srcPt: 'Criação do repo GitHub (UTC)', srcEn: 'GitHub repo created (UTC)', stPt: 'Experimental · v0.2.0-academic (nov/2026)', stEn: 'Experimental · v0.2.0-academic (Nov 2026)', href: '/projetos/padua-floodsim' },
    { key: '2026-09-10', pt: 'Set/2026', en: 'Sep 2026', name: 'Mães que Oram', srcPt: 'Criação do repo GitHub (UTC)', srcEn: 'GitHub repo created (UTC)', stPt: 'Em produção (cliente)', stEn: 'Production (client)', href: '/projetos/maes-que-oram' },
    { key: '2026-09-13', pt: 'Set/2026', en: 'Sep 2026', name: 'Injorn Web', srcPt: 'Criação do repo GitHub (UTC)', srcEn: 'GitHub repo created (UTC)', stPt: 'Em produção (preview)', stEn: 'Production (preview)', href: 'https://github.com/krrozino/injorn-web' },
    { key: '2026-09-18', pt: 'Set/2026', en: 'Sep 2026', name: 'WinLab Configurator', srcPt: 'Criação do repo GitHub (UTC)', srcEn: 'GitHub repo created (UTC)', stPt: 'MVP 0.9.4 RC piloto', stEn: 'MVP 0.9.4 RC pilot', href: '/projetos/winlab' },
    { key: '2026-09-23', pt: 'Set/2026', en: 'Sep 2026', name: 'EduGrid (PaduaDevs)', srcPt: 'Criação do repo GitHub (UTC)', srcEn: 'GitHub repo created (UTC)', stPt: 'Proposta · Sprint 0', stEn: 'Proposal · Sprint 0', href: 'https://github.com/PaduaDevs/EduGrid' },
    { key: '2026-10-08', pt: 'Out/2026', en: 'Oct 2026', name: 'EloDo', srcPt: 'Criação do repo GitHub (UTC)', srcEn: 'GitHub repo created (UTC)', stPt: 'Em desenvolvimento · fundação local', stEn: 'In development · local foundation' },
    { key: '2026-11-03', pt: 'Nov/2026', en: 'Nov 2026', name: 'Taekwondo para Todos', srcPt: 'Criação do repo GitHub (UTC)', srcEn: 'GitHub repo created (UTC)', stPt: 'Em produção · v0.3.0', stEn: 'Production · v0.3.0', href: '/showcase#demos' },
    { key: '2026-11-10', pt: 'Nov/2026', en: 'Nov 2026', name: 'Make Me Angel', srcPt: 'Criação do repo GitHub (UTC)', srcEn: 'GitHub repo created (UTC)', stPt: 'Em produção (preview)', stEn: 'Production (preview)', href: '/showcase#demos' },
    { key: '2026-12-14', pt: 'Dez/2026', en: 'Dec 2026', name: 'Alquimia Clube', srcPt: 'Criação do repo GitHub (UTC)', srcEn: 'GitHub repo created (UTC)', stPt: 'Em produção · v1.0.2 (30/12/2026)', stEn: 'Production · v1.0.2 (Dec 2026)' },
    { key: '2026-12-17', pt: 'Dez/2026', en: 'Dec 2026', name: 'STEEL', srcPt: 'Criação do repo GitHub (UTC)', srcEn: 'GitHub repo created (UTC)', stPt: 'Em produção · v1.0.0 (29/12/2026)', stEn: 'Production · v1.0.0 (Dec 2026)', href: 'https://steel-app-six.vercel.app' },
    { key: '2026-12-30', pt: 'Dez/2026', en: 'Dec 2026', name: 'Cerjo Media Studio', srcPt: 'Criação local (sem repo GitHub)', srcEn: 'Local creation (no GitHub repo)', stPt: 'Interno · v0.1.0 (pesquisa)', stEn: 'Internal · v0.1.0 (research)' }
  ];

  var tbody = document.getElementById('chrono-tbody');
  var sortBtns = Array.prototype.slice.call(document.querySelectorAll('[data-chrono-sort]'));
  var chronoSort = 'desc';

  function renderChrono() {
    if (!tbody) return;
    var rows = CHRONO.slice().sort(function (a, b) {
      return chronoSort === 'desc' ? b.key.localeCompare(a.key) : a.key.localeCompare(b.key);
    });
    tbody.innerHTML = '';
    rows.forEach(function (r) {
      var tr = document.createElement('tr');
      if (r.hist) tr.className = 'is-history';
      var tdDate = document.createElement('td');
      tdDate.textContent = currentLang === 'en' ? r.en : r.pt;
      var tdName = document.createElement('td');
      if (r.href) {
        var a = document.createElement('a');
        a.className = 'text-link';
        a.href = r.href;
        if (r.href.indexOf('http') === 0) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
        a.textContent = r.name;
        tdName.appendChild(a);
      } else {
        var strong = document.createElement('strong');
        strong.textContent = r.name;
        tdName.appendChild(strong);
      }
      var tdSrc = document.createElement('td');
      tdSrc.textContent = currentLang === 'en' ? r.srcEn : r.srcPt;
      var tdSt = document.createElement('td');
      tdSt.textContent = currentLang === 'en' ? r.stEn : r.stPt;
      tr.appendChild(tdDate); tr.appendChild(tdName); tr.appendChild(tdSrc); tr.appendChild(tdSt);
      tbody.appendChild(tr);
    });
  }

  sortBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      chronoSort = b.getAttribute('data-chrono-sort');
      sortBtns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      renderChrono();
    });
  });

  /* PT / EN switcher */
  var EN = {
    'skip': 'Skip to content',
    'nav.home': 'Home', 'nav.projects': 'Projects', 'nav.showcase': 'Showcase', 'nav.about': 'About', 'nav.resume': 'Resume', 'nav.contact': 'Contact',
    'hero.kicker': 'Identity, background & credibility',
    'hero.p1': 'My interest in technology began before my first line of code, exploring computers and electronic hardware. In 2021, during the pandemic, I started studying programming and turned that curiosity into formal technical and academic training.',
    'hero.p2': 'I completed the IT Technician program at FAETEC, delivered my first project in Java as my 2023 capstone, and started my B.Ed. in Computing at UFF — INFES that same year. In February 2026 I started my first formal role at Microlins in Santo Antônio de Pádua/RJ.',
    'hero.p3': 'The <strong>cerjo.dev</strong> identity began in August 2026 by noticing real problems faced by people around me — gym routines, small businesses, computer labs, and regional research — and building verifiable software to solve them.',
    'hero.ctaPt': 'Resume PT-BR (PDF)', 'hero.ctaEn': 'Resume EN (PDF)',
    'card.nameLabel': 'Professional name', 'card.locLabel': 'Location', 'card.locVal': 'Santo Antônio de Pádua — RJ, Brazil',
    'card.focusLabel': 'Focus', 'card.focusVal': 'Software development, technology education, automation, and applied computing research',
    'card.contactLabel': 'Direct contact',
    'tl.kicker': '2021 — 2026', 'tl.title': 'Trajectory timeline', 'tl.desc': 'Personal, academic, professional, and software milestones in chronological order — no exaggerations or invented dates.',
    'tl.fAll': 'Full timeline', 'tl.fEdu': 'Education', 'tl.fPro': 'Professional', 'tl.fProj': 'Projects & milestones',
    'tl.tagEdu': 'Education', 'tl.tagPro': 'Professional', 'tl.tagProj': 'Projects',
    'tl.m1.t': 'Started studying programming', 'tl.m1.d': 'During the pandemic, I took my first steps in programming, motivated by an earlier interest in computers and electronics.',
    'tl.m2.t': 'Enrolled in IT Technician — FAETEC', 'tl.m2.d': 'Started vocational IT studies alongside High School (Teacher Training Track, 2020–2023) at Colégio Estadual Rui Guimarães de Almeida.',
    'tl.m3.t': 'First original project — FAETEC Java Capstone', 'tl.m3.d': 'Developed the technical capstone in Java. First verified commit on April 6, 2023 (kept in historical trajectory outside the 18-project catalog).',
    'tl.m4.t': 'Started B.Ed. in Computing — UFF / INFES', 'tl.m4.d': 'Completed the IT Technician program and two FAETEC robotics courses, beginning undergraduate studies at UFF.',
    'tl.m5.t': 'Early digital RPG project records', 'tl.m5.d': 'Created the legacy <em>RPG Ficha</em> repo (Sep 2025) and <em>O Livro Vermelho</em> (Dec 2025), now demonstrated with fictional data in Showcase.',
    'tl.m6.t': 'First professional role — Microlins', 'tl.m6.d': 'Started on Feb 23, 2026 as Technology Educator & IT Intern in Santo Antônio de Pádua/RJ, supporting lab operations, teaching, spreadsheets, programming, and AI.',
    'tl.m7.t': 'AcademiaApp — main repository', 'tl.m7.d': 'Repository created on May 26, 2026 (UTC) for the web/mobile workout management and load-tracking platform.',
    'tl.m8.t': 'Independent practice — cerjo.dev', 'tl.m8.d': 'Began independent work as Software/Web Developer, expanding personal, research, and commercial projects (Sports Motion Analyzer, NutriApp, Vértice Performance).',
    'tl.m9.t': 'Engineering, research & client expansion', 'tl.m9.d': 'Created repositories for DevBoard/Control Center, StageTrack, cerjo.dev, Pádua FloodSim (with Zenodo DOI), Mães que Oram, Injorn Web, WinLab, EduGrid, EloDo, Taekwondo para Todos, and Make Me Angel.',
    'tl.m10.t': 'Release consolidation & local media research', 'tl.m10.d': 'Production releases for Alquimia Clube (v1.0.2), STEEL (v1.0.0), and Cerjo Control Center (v1.0.1), plus local creation of Cerjo Media Studio (Dec 30, 2026, no GitHub repo).',
    'tl.linkShowcase': 'Open demo in Showcase', 'tl.linkCase': 'View case study', 'tl.linkCatalog': 'View full catalog',
    'exp.kicker': 'Professional experience', 'exp.title': 'Formal and independent roles', 'exp.desc': 'No internal information, student records, employee details, or private client data are disclosed.',
    'exp.mPeriod': 'Feb 23, 2026 — present', 'exp.mRole': 'Technology Educator & IT Intern',
    'exp.m1': 'Teaching and hands-on mentoring in computing fundamentals.', 'exp.m2': 'Planning workshops and practical activities.',
    'exp.m3': 'Technical support for the computer lab.', 'exp.m4': 'Organizing pedagogical and administrative routines.',
    'exp.m5': 'Excel and Google Sheets.', 'exp.m6': 'Supporting programming and AI activities.', 'exp.mNote': 'First formal professional role.',
    'exp.cPeriod': 'August 2026 — present', 'exp.cRole': 'Independent Software / Web Developer',
    'exp.c1': 'Web and mobile application development.', 'exp.c2': 'Building commercial software solutions.',
    'exp.c3': 'Requirements gathering.', 'exp.c4': 'Authentication, databases, and integrations.',
    'exp.c5': 'Automation, testing, version control, deployment, and maintenance.', 'exp.cNote': 'Period verified against official resume.',
    'edu.kicker': 'Education & honors', 'edu.title': 'Academic, additional training & awards', 'edu.desc': 'No unverified course hours, certifications, or extra dates are added.',
    'edu.inProgress': 'In progress', 'edu.done': 'Completed', 'edu.uff': '2023 — in progress · Fluminense Federal University',
    'edu.faetec': '2022–2023 · Java capstone (first commit: Apr 6, 2023)', 'edu.em': 'High School — Teacher Training Track · 2020–2023',
    'edu.extraLabel': 'Additional training', 'edu.extra': 'Intro to Robotics — FAETEC (2023) · Learning Robotics — FAETEC (2023) · Basic/intermediate English.',
    'aw.title': 'Awards & honors', 'aw.oba': '4 medals — 3 silver and 1 bronze', 'aw.mobfog': '2 medals — 1 silver and 1 bronze',
    'aw.onlent': '1st place', 'aw.verTitle': 'Youth Councilor', 'aw.verDesc': 'City Council of Santo Antônio de Pádua',
    'sk.kicker': 'Practical evidence', 'sk.title': 'Technical skills by domain', 'sk.desc': 'No arbitrary percentage bars. Each domain links directly to projects that prove its application.',
    'sk.backend': 'Backend & data', 'sk.devops': 'Engineering & DevOps', 'sk.sci': 'Scientific computing & computer vision',
    'sk.auto': 'Automation', 'sk.autoList': 'PowerShell and artificial intelligence tooling.',
    'sk.edu': 'Technology education', 'sk.eduList': 'IT teaching, programming, robotics, and digital tools.',
    'ch.kicker': 'GitHub UTC metadata & local record', 'ch.title': 'Project chronology',
    'ch.desc': 'Repository creation date does not equal effective development start or production launch. The 2 historical entries stay outside the 18-project catalog.',
    'ch.newest': 'Newest first', 'ch.oldest': 'Oldest first', 'ch.count': '18 catalog projects + 2 historical milestones (cerjo.dev listed separately)',
    'ch.colDate': 'Month/year', 'ch.colProject': 'Project', 'ch.colSource': 'Record type', 'ch.colStage': 'Stage / Release',
    'cv.kicker': 'Verified public version', 'cv.title': 'Professional resume (PDF)',
    'cv.desc': 'A4 document generated from the same verified facts on this page — no home address, ID numbers, or private phone. Content-hashed SHA-256 filenames.',
    'cv.btnPt': 'Download Resume PT-BR (PDF)', 'cv.btnEn': 'Download Resume EN (PDF)', 'cv.meta': '1 page A4 · selectable text · updated Dec 2026',
    'footer.note': 'Independent portfolio of Sérgio Izaque'
  };

  var nodes = Array.prototype.slice.call(document.querySelectorAll('[data-i18n]'));
  var ptSnap = {};
  nodes.forEach(function (el) { ptSnap[el.getAttribute('data-i18n')] = el.innerHTML; });
  var ptTitle = document.title;
  var tlDates = Array.prototype.slice.call(document.querySelectorAll('.tl-date'));
  tlDates.forEach(function (el) { el.setAttribute('data-pt-date', el.textContent); });
  var TL_DATE_EN = { 'Abr/2023': 'Apr 2023', 'Set–Dez/2025': 'Sep–Dec 2025', 'Fev/2026': 'Feb 2026', 'Mai/2026': 'May 2026', 'Ago/2026': 'Aug 2026', 'Set–Nov/2026': 'Sep–Nov 2026', 'Dez/2026': 'Dec 2026' };
  var SOBRE_ARIA = [
    ['.brand', 'cerjo.dev — voltar à página inicial', 'cerjo.dev — back to home'],
    ['#site-nav', 'Navegação principal', 'Primary navigation'],
    ['.header-prefs', 'Preferências de visualização', 'Display preferences'],
    ['.lang-switch', 'Idioma', 'Language'],
    ['.about-card', 'Ficha profissional pública', 'Public professional profile'],
    ['.tl-controls .filter-bar', 'Filtrar linha do tempo', 'Filter trajectory timeline'],
    ['[aria-label="Ordenar cronologia dos projetos"]', 'Ordenar cronologia dos projetos', 'Sort project chronology']
  ];
  var langBtns = Array.prototype.slice.call(document.querySelectorAll('[data-lang-btn]'));

  function applyLang(lang) {
    currentLang = lang === 'en' ? 'en' : 'pt';
    root.setAttribute('lang', currentLang === 'en' ? 'en' : 'pt-BR');
    document.title = currentLang === 'en'
      ? 'About Sérgio Izaque Pinheiro Carrozino — Trajectory & Resume | cerjo.dev'
      : ptTitle;
    if (metaDescEl) {
      metaDescEl.setAttribute('content', currentLang === 'en'
        ? 'About Sérgio Izaque Pinheiro Carrozino (cerjo.dev): technology background, Microlins and independent experience, UFF/FAETEC education, awards, project chronology, and PDF resumes.'
        : ptMetaDesc);
    }
    nodes.forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      el.innerHTML = currentLang === 'en' && EN[k] ? EN[k] : ptSnap[k];
    });
    tlDates.forEach(function (el) {
      var raw = el.getAttribute('data-pt-date') || '';
      el.textContent = currentLang === 'en' && TL_DATE_EN[raw] ? TL_DATE_EN[raw] : raw;
    });
    SOBRE_ARIA.forEach(function (p) {
      var el = document.querySelector(p[0]);
      if (el) el.setAttribute('aria-label', currentLang === 'en' ? p[2] : p[1]);
    });
    setThemeAria();
    setNavAria(siteNav ? siteNav.classList.contains('is-open') : false);
    langBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang-btn') === currentLang ? 'true' : 'false');
    });
    try { localStorage.setItem('cerjo-lang', currentLang); } catch (e) {}
    updateTimeline();
    renderChrono();
  }

  langBtns.forEach(function (b) {
    b.addEventListener('click', function () { applyLang(b.getAttribute('data-lang-btn')); });
  });

  renderChrono();
  updateTimeline();
  try {
    if (localStorage.getItem('cerjo-lang') === 'en') applyLang('en');
  } catch (e) {}
})();
