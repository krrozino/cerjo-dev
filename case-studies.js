/* cerjo.dev — Case Studies (theme sync, mobile menu, PT/EN, public preview toggle) */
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

  /* Public preview viewport toggle */
  document.querySelectorAll('[data-public-preview]').forEach(function (preview) {
    var controls = Array.prototype.slice.call(preview.querySelectorAll('[data-preview-device]'));
    controls.forEach(function (control) {
      control.addEventListener('click', function () {
        var mobile = control.getAttribute('data-preview-device') === 'mobile';
        preview.classList.toggle('is-mobile', mobile);
        controls.forEach(function (btn) {
          btn.setAttribute('aria-pressed', String(btn === control));
        });
      });
    });
  });

  /* Shared + per-case PT/EN translations */
  var SHARED_EN = {
    'skip': 'Skip to content',
    'nav.home': 'Home',
    'nav.projects': 'Projects',
    'nav.showcase': 'Showcase',
    'nav.about': 'About',
    'nav.contact': 'Contact',
    'bc.home': 'Home',
    'bc.projects': 'Projects',
    'about.label': 'About the project',
    'story.eyebrow': 'Context & development',
    'story.title': 'From problem to solution',
    'story.c1': '01 / Context',
    'story.c1t': 'The challenge',
    'story.c2': '02 / Path',
    'story.c2t': 'The solution',
    'story.c3': '03 / Role',
    'story.c3t': 'Work delivered',
    'feat.eyebrow': 'Features & decisions',
    'feat.title': 'What was built',
    'status.eyebrow': 'Project progress',
    'status.title': 'Current status and next steps',
    'status.nowLabel': 'Now',
    'status.nowTitle': 'Current status',
    'status.nextLabel': 'Next steps',
    'status.nextTitle': 'Planned evolution',
    'more.eyebrow': 'More in the portfolio',
    'more.title': 'Other case studies',
    'cta.eyebrow': 'Let’s talk?',
    'cta.title': 'Want to discuss a project?',
    'cta.desc': 'If you want to talk about an idea, an opportunity, or a case study, reach out directly.',
    'cta.btn': 'Send email',
    'footer.note': 'Projects, research, and software engineering',
    'preview.desktop': 'Desktop',
    'preview.mobile': 'Mobile'
  };

  var CASE_EN = {
    academia: {
      title: 'Gym Management Platform | Case Study | cerjo.dev',
      desc: 'Case study of AcademiaApp: web trainer dashboard (Next.js) and student mobile app (React Native/Expo) connected via Firestore with domain tests and Security Rules.',
      eyebrow: 'Real product · Web and mobile app',
      h1: 'Gym Management Platform',
      lead: 'Two connected workflows: trainers organize prescriptions and periodization while students run workouts and log training loads.',
      ctaPrimary: 'Discuss a system',
      ctaSecondary: 'Other projects on GitHub',
      status: 'In production and evolution',
      aside: 'Born from a real operational need at a gym — focused on everyday usability for training preparation and follow-up rather than a conceptual mockup.'
    },
    'padua-floodsim': {
      title: 'Pádua FloodSim | Case Study | cerjo.dev',
      desc: 'Case study of Pádua FloodSim: experimental academic visualization of official SGB flood extents along the Pomba River, with traceability and explicit scientific limits.',
      eyebrow: 'Academic research · Geotechnology',
      h1: 'Pádua FloodSim',
      lead: 'Geospatial visualization of Pomba River flood scenarios with official references, traceability, and explicit scientific limits.',
      ctaPrimary: 'Open interactive map',
      ctaSecondary: 'View repository',
      ctaDoi: 'Check academic DOI',
      status: 'Experimental V1 · academic release',
      aside: 'Pádua FloodSim investigates how to translate hydrological and spatial data into a clear visualization for Santo Antônio de Pádua and surrounding areas.'
    },
    winlab: {
      title: 'WinLab Configurator | Case Study | cerjo.dev',
      desc: 'Case study of WinLab Configurator: local-first PowerShell package generator for shared Windows labs with preflight checks, SHA-256 manifest, and rollback.',
      eyebrow: 'Engineering tool · Windows automation',
      h1: 'WinLab Configurator',
      lead: 'Configuration of shared Windows workstations with auditable PowerShell packages, lab controls, and safe rollback paths.',
      ctaPrimary: 'Code & documentation',
      ctaSecondary: 'Discuss automation',
      status: 'MVP 0.9.4 RC · pilot candidate',
      aside: 'Addresses a recurring challenge in schools and labs: standardizing shared Windows machines without manual rework on every setup.'
    },
    'maes-que-oram': {
      title: 'Mães que Oram — Landing Page | Case Study | cerjo.dev',
      desc: 'Case study of Mães que Oram: responsive client landing page built with HTML, CSS, and JavaScript uniting overview, digital materials, and social channels.',
      eyebrow: 'Client project · Digital presence',
      h1: 'Mães que Oram — Landing Page',
      lead: 'A lean digital presence to introduce the initiative, guide navigation, and bring together digital materials and social channels.',
      ctaPrimary: 'Open live site',
      ctaSecondary: 'View source code',
      status: 'Published',
      aside: 'Built to provide one clear, responsive address uniting the initiative overview, social links, and available digital materials.'
    }
  };

  var slug = document.body.getAttribute('data-case-slug') || '';
  var i18nNodes = Array.prototype.slice.call(document.querySelectorAll('[data-i18n]'));
  var ptSnap = {};
  i18nNodes.forEach(function (el) { ptSnap[el.getAttribute('data-i18n')] = el.innerHTML; });
  var ptTitle = document.title;
  var langBtns = Array.prototype.slice.call(document.querySelectorAll('[data-lang-btn]'));

  function applyLang(lang) {
    var next = lang === 'en' ? 'en' : 'pt';
    currentLang = next;
    root.setAttribute('lang', next === 'en' ? 'en' : 'pt-BR');
    var caseMap = CASE_EN[slug] || {};
    document.title = next === 'en' && caseMap.title ? caseMap.title : ptTitle;
    if (metaDescEl) metaDescEl.setAttribute('content', next === 'en' && caseMap.desc ? caseMap.desc : ptMetaDesc);
    if (siteNav) siteNav.setAttribute('aria-label', next === 'en' ? 'Portfolio navigation' : 'Navegação do portfólio');
    var prefs = document.querySelector('.header-prefs'); if (prefs) prefs.setAttribute('aria-label', next === 'en' ? 'Display preferences' : 'Preferências de visualização');
    var lsw = document.querySelector('.lang-switch'); if (lsw) lsw.setAttribute('aria-label', next === 'en' ? 'Language' : 'Idioma');
    setThemeAria();
    setNavAria(siteNav ? siteNav.classList.contains('is-open') : false);
    i18nNodes.forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      var enVal = k.indexOf('case.') === 0 ? caseMap[k.slice(5)] : SHARED_EN[k];
      el.innerHTML = next === 'en' && enVal ? enVal : ptSnap[k];
    });
    langBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang-btn') === next ? 'true' : 'false');
    });
    try { localStorage.setItem('cerjo-lang', next); } catch (e) {}
  }

  langBtns.forEach(function (b) {
    b.addEventListener('click', function () { applyLang(b.getAttribute('data-lang-btn')); });
  });

  try {
    if (localStorage.getItem('cerjo-lang') === 'en') applyLang('en');
  } catch (e) {}
})();
