(function () {
  'use strict';

  /* Theme & mobile menu sync with Home */
  var currentLang = 'pt';
  var themeToggle = document.getElementById('theme-toggle');
  var metaTheme = document.getElementById('meta-theme-color');
  var scMetaDescEl = document.querySelector('meta[name="description"]');
  var scPtMetaDesc = scMetaDescEl ? scMetaDescEl.getAttribute('content') : '';
  function setThemeAria() {
    if (!themeToggle) return;
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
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
    document.documentElement.setAttribute('data-theme', next);
    if (metaTheme) metaTheme.setAttribute('content', next === 'dark' ? '#0a1117' : '#f1f4f6');
    setThemeAria();
    try { localStorage.setItem('cerjo-theme', next); } catch (e) {}
  }
  if (themeToggle) {
    applyTheme(document.documentElement.getAttribute('data-theme') || 'light');
    themeToggle.addEventListener('click', function () {
      var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(cur === 'dark' ? 'light' : 'dark');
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

  var SC_I18N_EN = {
    'skip': 'Skip to content',
    'nav.home': 'Home',
    'nav.demos': 'Demos',
    'nav.gallery': 'Gallery',
    'nav.about': 'About',
    'nav.curation': 'Curation',
    'nav.contact': 'Contact',
    'hero.kicker': 'Cerjo Showcase · curated archive & pilot demos',
    'hero.title': 'Products in use, reviewed screen by screen.',
    'hero.lead': 'SHA-256 verified captures paired with a reusable interactive demo environment. Everything runs locally in the browser with fictional data — zero real accounts or production access.',
    'hero.ctaDemos': 'Try interactive demos',
    'hero.ctaGallery': 'Explore gallery',
    'facts.archiveLabel': 'Verified archive',
    'facts.archiveVal': '43 approved captures · 7 retained under review',
    'facts.demosLabel': 'Interactive demos',
    'facts.demosVal': '6 isolated modules (AcademiaApp, Make Me Angel, Livro Vermelho, FloodSim, Taekwondo & WinLab)',
    'facts.isoLabel': 'Isolation',
    'facts.isoVal': 'In-memory fictional data · zero backend or production',
    'demos.kicker': 'Reusable demo environment',
    'demos.title': 'Interactive demos inside the portfolio',
    'demos.intro': 'Switch between the six demo modules below, toggle desktop/tablet/mobile frames, expand the viewport, or reset in-memory state at any time.',
    'demos.badge': 'No real accounts or production',
    'tab.academia': 'Interactive app · fictional data',
    'tab.angel': 'Navigable landing preview',
    'tab.rpg': 'Sheet & tactical map · fictional',
    'tab.flood': 'Synthetic scenarios · experimental',
    'tab.tkd': 'Public library & atlas',
    'tab.winlab': 'Web configurator · fictional',
    'ctrl.expand': 'Expand',
    'ctrl.reset': 'Reset demo',
    'up.title': 'Planned upcoming demos',
    'up.sub': 'All 6 initial archive products have active modules above; this same shell will host additional projects as authorized.',
    'up.steel.badge': 'In production · v1.0.0 (future demo)',
    'up.steel.desc': 'Local-first PWA in production; isolated synthetic demo planned for a future round.',
    'up.alq.badge': 'In production · v1.0.2 (future demo)',
    'up.alq.desc': 'Published application; any future demo catalog will strictly use fictional data with no client details.',
    'up.cc.badge': 'Internal · v1.0.1 (future demo)',
    'up.cc.desc': 'Internal product (evolved from DevBoard); any future demo will display synthetic telemetry only.',
    'gal.kicker': 'Curated gallery',
    'gal.title': 'Approved captures by project and device',
    'gal.desc': 'All 43 public approved images (including 6 newly sanitized WinLab captures) converted to WebP with SHA-256 content-hashed URLs. Click any capture to zoom.',
    'gal.all': 'All (43)',
    'dev.all': 'All formats',
    'flood.banner': '<strong>Scientific notice — Pádua FloodSim:</strong> Experimental project in development. Simulation with fictional data, with no official forecast value.',
    'gov.title': 'Curation transparency and archive integrity',
    'gov.sub': '50/50 SHA-256 hashes verified · 43 approved (6 WinLab recaptured & sanitized) · 7 retained',
    'lb.prev': 'Previous',
    'lb.next': 'Next',
    'lb.zoom': 'Zoom (1:1)',
    'lb.close': 'Close',
    'angel.openOrig': 'Open original',
    'acad.authSub': 'Original Next.js 16 + Expo 54 (RNW) · isolated build without Firebase',
    'acad.roleTrainer': 'Trainer (Next.js)',
    'acad.roleStudent': 'Student (Expo Web)',
    'acad.pill': '0 external calls · resettable session',
    'acad.launchKicker': 'Real static build · no generic simulation',
    'acad.launchTitle': 'Run the original AcademiaApp interfaces in your browser',
    'acad.launchDesc': 'These on-demand previews load the original components from <strong>web-trainer</strong> (Next.js 16 + Tailwind 4 + Lucide) and <strong>mobile-student</strong> (Expo 54 + React Native Web + Gifted Charts). At build time, Firebase and Sentry were replaced with in-memory adapters using 100% fictional data.',
    'acad.launchTrainer': 'Launch Trainer (Next.js)',
    'acad.launchStudent': 'Launch Student (Expo Web)',
    'auth.pill': '0 external calls · resettable session',
    'auth.kicker': 'Real static build · no generic simulation',
    'rpg.authSub': 'Original React 19 + Vite + PixiJS 8 · isolated build without Firebase/AI',
    'rpg.launchTitle': 'Run the original O Livro Vermelho interface',
    'rpg.launchDesc': 'Loads version 4.20.1 on demand with fictional D&D 5e sheets (<strong>Lyra Voss</strong>, <strong>Bram Ferro</strong>, <strong>Vesper</strong>), inventory, dice roller, initiative, and tactical map for <em>Crônicas de Valen</em>. Firebase, RTDB, Sentry, and Gemini were replaced at build time with in-memory adapters.',
    'rpg.launchBtn': 'Launch O Livro Vermelho',
    'flood.authSub': 'Original Next.js 16 + MapLibre GL 6.7 · offline synthetic mode',
    'flood.bannerStrong': 'Mandatory scientific notice:',
    'flood.bannerBody': 'Experimental research project in development. Offline synthetic polygons and series, with no official forecast value and no replacement for Civil Defense, INEA, or SGB alerts.',
    'flood.launchTitle': 'Run the original Pádua FloodSim map and comparator',
    'flood.launchDesc': 'Reuses the real <strong>FloodDashboard</strong>, <strong>FloodMap (MapLibre GL)</strong>, <strong>ScenarioAreaChart</strong>, <strong>ScenarioComparisonCard</strong>, and layer controls. Map and hydrology data are isolated at build time with local <strong>synthetic</strong> geometries and series (zero external tiles).',
    'flood.launchBtn': 'Launch Pádua FloodSim',
    'tkd.authSub': 'Original Astro 7 + React 19 · offline public catalog without Supabase',
    'tkd.launchTitle': 'Browse the original Taekwondo para Todos library',
    'tkd.launchDesc': 'Compiled from the original pages and React components (<strong>Catalogo</strong>, <strong>Atlas</strong>, <strong>Poomsae</strong>, <strong>Kyorugi</strong>, <strong>Fundamentos</strong>, and <strong>Fontes</strong>). Internal research routes and Supabase connections were excluded at build time.',
    'tkd.launchBtn': 'Open Catalog',
    'winlab.authSub': 'Original Next.js 16 · fictional LAB-HORIZONTE-01 workstation',
    'winlab.launchTitle': 'Configure the fictional lab in the original WinLab UI',
    'winlab.launchDesc': 'Runs the original configurator (<strong>MVP 0.9</strong>) with presets, security policies, live validation, app catalog, and review. PowerShell/ZIP downloads are intercepted in memory — nothing is written to or executed on your computer.',
    'winlab.launchBtn': 'Launch WinLab Configurator'
  };
  var scI18nNodes = Array.prototype.slice.call(document.querySelectorAll('[data-i18n]'));
  var scPtSnap = {};
  scI18nNodes.forEach(function (el) { scPtSnap[el.getAttribute('data-i18n')] = el.innerHTML; });
  var scPtTitle = document.title;
  var scLangBtns = Array.prototype.slice.call(document.querySelectorAll('[data-lang-btn]'));

  var DEMO_BADGES_EN = {
    academia: 'Demo environment · fictional in-memory data · isolated from production',
    angel: 'Demo preview · pricing hidden · no checkout',
    rpg: 'Demo environment · fictional in-memory campaign · no backend',
    floodsim: 'Offline academic study · synthetic data · no official forecast value',
    tkd: 'Public demo library · independent educational initiative',
    winlab: 'Web configurator demo · fictional LAB-HORIZONTE-01 station · no Windows bridge'
  };

  function applyShowcaseLang(lang) {
    currentLang = lang === 'en' ? 'en' : 'pt';
    document.documentElement.setAttribute('lang', currentLang === 'en' ? 'en' : 'pt-BR');
    document.title = currentLang === 'en'
      ? 'Cerjo Showcase — Gallery & Interactive Demos | cerjo.dev'
      : scPtTitle;
    if (scMetaDescEl) {
      scMetaDescEl.setAttribute('content', currentLang === 'en'
        ? 'Cerjo Showcase: curated desktop, tablet, and mobile captures and six isolated interactive demos running on fictional data.'
        : scPtMetaDesc);
    }
    var scBrand = document.querySelector('.brand');
    if (scBrand) scBrand.setAttribute('aria-label', currentLang === 'en' ? 'cerjo.dev — back to home' : 'cerjo.dev — voltar à página inicial');
    if (siteNav) siteNav.setAttribute('aria-label', currentLang === 'en' ? 'Primary navigation' : 'Navegação principal');
    var prefs = document.querySelector('.header-prefs'); if (prefs) prefs.setAttribute('aria-label', currentLang === 'en' ? 'Display preferences' : 'Preferências de visualização');
    var lsw = document.querySelector('.lang-switch'); if (lsw) lsw.setAttribute('aria-label', currentLang === 'en' ? 'Language' : 'Idioma');
    var pEl = document.getElementById('lb-prev'); if (pEl) pEl.setAttribute('aria-label', currentLang === 'en' ? 'Previous capture' : 'Captura anterior');
    var nEl = document.getElementById('lb-next'); if (nEl) nEl.setAttribute('aria-label', currentLang === 'en' ? 'Next capture' : 'Próxima captura');
    var cEl = document.getElementById('lb-close'); if (cEl) cEl.setAttribute('aria-label', currentLang === 'en' ? 'Close capture viewer' : 'Fechar visualização');
    setThemeAria();
    setNavAria(siteNav ? siteNav.classList.contains('is-open') : false);
    scI18nNodes.forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      var val = currentLang === 'en' ? (SC_I18N_EN[k] || scPtSnap[k]) : scPtSnap[k];
      if (val !== undefined) el.innerHTML = val;
    });
    scLangBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang-btn') === currentLang ? 'true' : 'false');
    });
    if (typeof demoBadge !== 'undefined' && demoBadge && typeof activeDemo !== 'undefined') {
      demoBadge.textContent = currentLang === 'en'
        ? DEMO_BADGES_EN[activeDemo]
        : DEMO_CATALOG[activeDemo].badge;
    }
    if (typeof demoExpandBtn !== 'undefined' && demoExpandBtn && typeof demoShell !== 'undefined' && demoShell) {
      var isExp = demoShell.classList.contains('is-expanded');
      demoExpandBtn.textContent = currentLang === 'en' ? (isExp ? 'Collapse' : 'Expand') : (isExp ? 'Recolher' : 'Expandir');
    }
    if (typeof angelToggleLive !== 'undefined' && angelToggleLive && typeof angelState !== 'undefined') {
      var ac = angelCopy();
      angelToggleLive.textContent = angelState.mode === 'live' ? ac.backBtn : ac.loadBtn;
      if (angelState.mode === 'live') {
        angelLiveStatus.textContent = angelState.statusKey === 'requested' ? ac.requested : ac.loading;
        var liveFrame = angelIframeSlot ? angelIframeSlot.querySelector('iframe') : null;
        if (liveFrame) liveFrame.title = ac.iframeTitle;
      } else if (angelState.statusKey === 'blocked' || angelState.statusKey === 'error' || angelState.statusKey === 'timeout') {
        angelCaption.textContent = ac[angelState.statusKey];
      }
    }
    if (typeof galleryState !== 'undefined' && galleryState.manifest) {
      renderGallery();
    }
    try { localStorage.setItem('cerjo-lang', currentLang); } catch (e) {}
  }

  scLangBtns.forEach(function (b) {
    b.addEventListener('click', function () { applyShowcaseLang(b.getAttribute('data-lang-btn')); });
  });

  var FLOODSIM_DISCLAIMER = 'Projeto experimental em desenvolvimento. Simulação com dados fictícios, sem valor de previsão oficial.';

  /* =========================================================================
   * 1. Reusable Demo Host Controller (Desktop/Tablet/Mobile, Expand, Reset)
   * ========================================================================= */
  var DEMO_CATALOG = {
    academia: {
      id: 'academia',
      badge: 'Ambiente demonstrativo · dados fictícios em memória · isolado de produção'
    },
    angel: {
      id: 'angel',
      badge: 'Preview demonstrativo · preços ocultados · sem checkout'
    },
    rpg: {
      id: 'rpg',
      badge: 'Ambiente demonstrativo · campanha fictícia em memória · sem backend'
    },
    floodsim: {
      id: 'floodsim',
      badge: 'Estudo acadêmico offline · dados sintéticos · sem valor de previsão oficial'
    },
    tkd: {
      id: 'tkd',
      badge: 'Biblioteca pública demonstrativa · iniciativa educacional independente'
    },
    winlab: {
      id: 'winlab',
      badge: 'Configurador web demonstrativo · estação fictícia LAB-HORIZONTE-01 · sem ponte Windows'
    }
  };

  var demoHost = document.getElementById('demo-host');
  var demoShell = document.getElementById('demo-shell');
  var demoFrame = document.getElementById('demo-viewport-frame');
  var demoBadge = document.getElementById('demo-env-badge');
  var demoLiveStatus = document.getElementById('demo-live-status');
  var demoExpandBtn = document.getElementById('demo-expand');
  var demoResetBtn = document.getElementById('demo-reset');
  var demoTabs = demoHost ? Array.prototype.slice.call(demoHost.querySelectorAll('[data-demo]')) : [];
  var vpButtons = demoHost ? Array.prototype.slice.call(demoHost.querySelectorAll('[data-vp]')) : [];
  var activeDemo = 'academia';
  var lastExpandedFocus = null;

  function announce(msg) {
    if (demoLiveStatus) demoLiveStatus.textContent = msg;
  }

  function setViewport(vp) {
    demoShell.setAttribute('data-viewport', vp);
    demoFrame.setAttribute('data-viewport', vp);
    vpButtons.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-vp') === vp ? 'true' : 'false');
    });
    if (activeDemo === 'angel') renderAngelLocal(angelState.section);
  }

  function setExpanded(expand) {
    demoShell.classList.toggle('is-expanded', expand);
    demoExpandBtn.setAttribute('aria-expanded', expand ? 'true' : 'false');
    demoExpandBtn.textContent = currentLang === 'en' ? (expand ? 'Collapse' : 'Expand') : (expand ? 'Recolher' : 'Expandir');
    document.body.style.overflow = expand ? 'hidden' : '';
    if (expand) {
      lastExpandedFocus = document.activeElement;
      demoExpandBtn.focus();
    } else if (lastExpandedFocus && typeof lastExpandedFocus.focus === 'function') {
      lastExpandedFocus.focus();
    }
  }

  function switchDemo(id, focusTab) {
    if (!DEMO_CATALOG[id]) return;
    activeDemo = id;
    demoBadge.textContent = currentLang === 'en' ? DEMO_BADGES_EN[id] : DEMO_CATALOG[id].badge;
    demoTabs.forEach(function (t) {
      var sel = t.getAttribute('data-demo') === id;
      t.setAttribute('aria-selected', sel ? 'true' : 'false');
      t.setAttribute('tabindex', sel ? '0' : '-1');
      if (sel && focusTab) t.focus();
    });
    document.getElementById('demo-panel-academia').hidden = id !== 'academia';
    document.getElementById('demo-panel-angel').hidden = id !== 'angel';
    document.getElementById('demo-panel-rpg').hidden = id !== 'rpg';
    document.getElementById('demo-panel-floodsim').hidden = id !== 'floodsim';
    document.getElementById('demo-panel-tkd').hidden = id !== 'tkd';
    document.getElementById('demo-panel-winlab').hidden = id !== 'winlab';
    if (id === 'angel' && angelState.mode === 'local') {
      renderAngelLocal(angelState.section);
    }
    var labels = {
      academia: 'AcademiaApp (dados fictícios)',
      angel: 'Make Me Angel (preview navegável)',
      rpg: 'Livro Vermelho (campanha fictícia)',
      floodsim: 'Pádua FloodSim (experimental · dados sintéticos)',
      tkd: 'Taekwondo para Todos (biblioteca pública)',
      winlab: 'WinLab (configurador fictício LAB-HORIZONTE-01)'
    };
    announce('Demonstração ativa: ' + labels[id] + '.');
  }

  /* =========================================================================
   * 2. Pilot 1 — Authentic AcademiaApp Embedded App Host (Build-Time Isolated)
   *    Loads original compiled web-trainer (Next.js 16) & mobile-student (Expo 54)
   *    strictly on demand — ZERO iframes or demo bundles loaded on page open.
   * ========================================================================= */
  var acadState = {
    role: 'trainer',
    launched: false,
    src: '/demos/academia-trainer/',
  };
  var acadRoleBtns = Array.prototype.slice.call(document.querySelectorAll('[data-acad-role]'));
  var acadSrcBtns = Array.prototype.slice.call(document.querySelectorAll('[data-acad-src]'));
  var acadRoutesTrainer = document.getElementById('acad-routes-trainer');
  var acadRoutesStudent = document.getElementById('acad-routes-student');
  var acadLaunchStage = document.getElementById('acad-launch-stage');
  var acadLaunchImg = document.getElementById('acad-launch-img');
  var acadIframeWrap = document.getElementById('acad-iframe-wrap');
  var acadIframeSlot = document.getElementById('acad-iframe-slot');
  var acadLaunchTrainerBtn = document.getElementById('acad-launch-trainer');
  var acadLaunchStudentBtn = document.getElementById('acad-launch-student');

  function updateAcadRouteButtons() {
    acadRoleBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-acad-role') === acadState.role ? 'true' : 'false');
    });
    if (acadRoutesTrainer) acadRoutesTrainer.hidden = acadState.role !== 'trainer';
    if (acadRoutesStudent) acadRoutesStudent.hidden = acadState.role !== 'student';
    acadSrcBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-acad-src') === acadState.src ? 'true' : 'false');
    });
    if (acadLaunchImg && !acadState.launched) {
      acadLaunchImg.src = acadState.role === 'student'
        ? '/assets/academiaapp/aluno-plano-de-treino.webp'
        : '/assets/academiaapp/treinador-painel.webp';
    }
  }

  function mountAcadIframe(src, role) {
    acadState.role = role || (src.indexOf('academia-student') !== -1 ? 'student' : 'trainer');
    acadState.src = src;
    acadState.launched = true;
    updateAcadRouteButtons();
    if (acadLaunchStage) acadLaunchStage.hidden = true;
    if (acadIframeWrap) acadIframeWrap.hidden = false;
    if (acadIframeSlot) {
      acadIframeSlot.innerHTML = '';
      var fr = document.createElement('iframe');
      fr.src = src;
      fr.title = acadState.role === 'student'
        ? (currentLang === 'en' ? 'AcademiaApp Student App (Expo Web isolated demo)' : 'App do Aluno AcademiaApp (demo isolada Expo Web)')
        : (currentLang === 'en' ? 'AcademiaApp Trainer Dashboard (Next.js isolated demo)' : 'Painel do Treinador AcademiaApp (demo isolada Next.js)');
      fr.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-modals');
      fr.setAttribute('referrerpolicy', 'same-origin');
      fr.setAttribute('loading', 'eager');
      acadIframeSlot.appendChild(fr);
    }
    announce(currentLang === 'en'
      ? 'Loaded authentic ' + acadState.role + ' demo (isolated fictional data).'
      : 'Demo autêntica (' + (acadState.role === 'student' ? 'Aluno' : 'Treinador') + ') carregada com dados fictícios isolados.');
  }

  function resetAcadDemo() {
    try {
      window.sessionStorage.removeItem('cerjo_academia_demo_v1');
    } catch (e) {}
    var activeFrame = acadIframeSlot ? acadIframeSlot.querySelector('iframe') : null;
    if (activeFrame && activeFrame.contentWindow) {
      try {
        activeFrame.contentWindow.postMessage({ type: 'CERJO_DEMO_RESET' }, window.location.origin);
      } catch (e) {}
    }
    acadState.role = 'trainer';
    acadState.src = '/demos/academia-trainer/';
    if (acadState.launched) {
      setViewport('desktop');
      mountAcadIframe('/demos/academia-trainer/', 'trainer');
    } else {
      updateAcadRouteButtons();
    }
  }

  /* =========================================================================
   * 3. Pilot 2 — Make Me Angel Local Preview + On-Demand Live Iframe Fallback
   * ========================================================================= */
  var ANGEL_URL = 'https://landing-page-angelica-preview.vercel.app/';
  var angelState = { section: 'inicio', mode: 'local', embedTimer: null, cspHandler: null, statusKey: 'idle', blocked: false };

  function angelCopy() {
    if (currentLang === 'en') {
      return {
        loadBtn: 'Load live preview',
        backBtn: 'Back to local preview',
        loading: 'Loading external live preview (' + ANGEL_URL + ')…',
        requested: 'External preview requested on demand. If the page does not appear below (due to browser or origin restrictions), use "Back to local preview" or "Open original".',
        blocked: 'External embedding was blocked by security policy or origin restrictions. Returned to local fallback; use "Open original" if needed.',
        error: 'Could not embed the external preview. Returned to local fallback.',
        timeout: 'Timed out loading the external preview. Returned to the navigable local preview.',
        localBack: 'Local preview restored.',
        resetMsg: 'Demo reset to initial state.',
        iframeTitle: 'Live preview of the Make Me Angel landing page'
      };
    }
    return {
      loadBtn: 'Carregar preview ao vivo',
      backBtn: 'Voltar ao preview local',
      loading: 'Carregando preview ao vivo externo (' + ANGEL_URL + ')…',
      requested: 'Preview externo solicitado sob demanda. Se a página não aparecer abaixo (por bloqueio do navegador ou da origem), use "Voltar ao preview local" ou "Abrir original".',
      blocked: 'Incorporação externa bloqueada pela política de segurança ou pela origem. Retornado ao fallback local; use "Abrir original" se desejar.',
      error: 'Não foi possível incorporar o preview externo. Retornado ao fallback local.',
      timeout: 'Tempo limite ao carregar o preview externo. Retornado ao preview local navegável.',
      localBack: 'Preview local reativado.',
      resetMsg: 'Demonstração reiniciada para o estado inicial.',
      iframeTitle: 'Preview ao vivo da landing page Make Me Angel'
    };
  }
  var angelImg = document.getElementById('angel-preview-img');
  var angelStage = document.getElementById('angel-image-stage');
  var angelFaq = document.getElementById('angel-faq-box');
  var angelCaption = document.getElementById('angel-caption');
  var angelLocalView = document.getElementById('angel-local-view');
  var angelLiveWrap = document.getElementById('angel-live-wrap');
  var angelLiveStatus = document.getElementById('angel-live-status');
  var angelIframeSlot = document.getElementById('angel-iframe-slot');
  var angelToggleLive = document.getElementById('angel-toggle-live');
  var angelSectionBtns = Array.prototype.slice.call(document.querySelectorAll('[data-angel-section]'));

  var ANGEL_MAP = {
    inicio: {
      desktop: { src: '/assets/showcase/make-me-angel/make-me-angel-01-01.5980842b-full.webp', w: 1440, h: 810, alt: 'Make Me Angel — página inicial desktop com preços ocultados' },
      mobile: { src: '/assets/showcase/make-me-angel/make-me-angel-01-05.0339e1b3-full.webp', w: 780, h: 1688, alt: 'Make Me Angel — página inicial mobile com preços ocultados' },
      caption: 'Seção inicial (revisão 84f9136 · preços ocultados · sem checkout). Troque o formato na barra acima para comparar desktop e mobile.'
    },
    metodo: {
      desktop: { src: '/assets/showcase/make-me-angel/make-me-angel-01-02.2e16a341-full.webp', w: 1440, h: 810, alt: 'Make Me Angel — método de atendimento em desktop' },
      mobile: { src: '/assets/showcase/make-me-angel/make-me-angel-01-05.0339e1b3-full.webp', w: 780, h: 1688, alt: 'Make Me Angel — visualização mobile do início e estrutura' },
      caption: 'Método de atendimento apresentado em etapas claras. Captura aprovada sem dados privados de clientes.'
    },
    materiais: {
      desktop: { src: '/assets/showcase/make-me-angel/make-me-angel-01-06.9d5bffc8-full.webp', w: 780, h: 1688, alt: 'Make Me Angel — materiais do curso em captura mobile' },
      mobile: { src: '/assets/showcase/make-me-angel/make-me-angel-01-06.9d5bffc8-full.webp', w: 780, h: 1688, alt: 'Make Me Angel — materiais do curso em captura mobile' },
      caption: 'Apresentação dos materiais do curso (captura mobile aprovada).'
    },
    faq: {
      desktop: { src: '/assets/showcase/make-me-angel/make-me-angel-01-07.d6a814e6-full.webp', w: 780, h: 1688, alt: 'Make Me Angel — dúvidas frequentes' },
      mobile: { src: '/assets/showcase/make-me-angel/make-me-angel-01-07.d6a814e6-full.webp', w: 780, h: 1688, alt: 'Make Me Angel — dúvidas frequentes' },
      caption: 'Dúvidas frequentes simuladas localmente em HTML nativo, além da captura aprovada.'
    }
  };

  function renderAngelLocal(section) {
    angelState.section = section;
    angelSectionBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-angel-section') === section ? 'true' : 'false');
    });
    var entry = ANGEL_MAP[section] || ANGEL_MAP.inicio;
    var isMob = demoFrame.getAttribute('data-viewport') === 'mobile';
    var chosen = isMob ? entry.mobile : entry.desktop;

    if (section === 'faq') {
      angelStage.hidden = true;
      angelFaq.hidden = false;
    } else {
      angelStage.hidden = false;
      angelFaq.hidden = true;
      if (angelImg.getAttribute('src') !== chosen.src) angelImg.setAttribute('src', chosen.src);
      angelImg.width = chosen.w;
      angelImg.height = chosen.h;
      angelImg.alt = chosen.alt;
    }
    angelCaption.textContent = entry.caption;
  }

  function unmountAngelLive(message, statusKey) {
    if (angelState.embedTimer) {
      clearTimeout(angelState.embedTimer);
      angelState.embedTimer = null;
    }
    if (angelState.cspHandler) {
      document.removeEventListener('securitypolicyviolation', angelState.cspHandler);
      angelState.cspHandler = null;
    }
    var ac = angelCopy();
    angelState.mode = 'local';
    angelState.statusKey = statusKey || 'idle';
    angelIframeSlot.innerHTML = '';
    angelLiveWrap.hidden = true;
    angelLocalView.hidden = false;
    angelToggleLive.setAttribute('data-mode', 'local');
    angelToggleLive.textContent = ac.loadBtn;
    if (message && (statusKey === 'blocked' || statusKey === 'error' || statusKey === 'timeout')) {
      angelCaption.textContent = message;
    }
    if (message) announce(message);
  }

  function mountAngelLive() {
    if (angelState.embedTimer) {
      clearTimeout(angelState.embedTimer);
      angelState.embedTimer = null;
    }
    if (angelState.cspHandler) {
      document.removeEventListener('securitypolicyviolation', angelState.cspHandler);
      angelState.cspHandler = null;
    }
    var ac = angelCopy();
    angelState.blocked = false;
    angelState.mode = 'live';
    angelState.statusKey = 'loading';
    angelLocalView.hidden = true;
    angelLiveWrap.hidden = false;
    angelToggleLive.setAttribute('data-mode', 'live');
    angelToggleLive.textContent = ac.backBtn;
    angelLiveStatus.textContent = ac.loading;

    angelState.cspHandler = function (ev) {
      var eff = ev.effectiveDirective || '';
      var viol = ev.violatedDirective || '';
      if ((eff === 'frame-src' || viol.indexOf('frame-src') === 0) && angelState.mode === 'live') {
        angelState.blocked = true;
        unmountAngelLive(angelCopy().blocked, 'blocked');
      }
    };
    document.addEventListener('securitypolicyviolation', angelState.cspHandler);

    var iframe = document.createElement('iframe');
    iframe.src = ANGEL_URL;
    iframe.title = ac.iframeTitle;
    iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin');
    iframe.setAttribute('loading', 'eager');
    iframe.setAttribute('referrerpolicy', 'no-referrer');

    var settled = false;
    iframe.addEventListener('load', function () {
      if (angelState.blocked || angelState.mode !== 'live') return;
      try {
        if (iframe.contentDocument && iframe.contentDocument.URL === 'about:blank') return;
      } catch (e) {}
      settled = true;
      if (angelState.embedTimer) {
        clearTimeout(angelState.embedTimer);
        angelState.embedTimer = null;
      }
      angelState.statusKey = 'requested';
      angelLiveStatus.textContent = angelCopy().requested;
    });
    iframe.addEventListener('error', function () {
      if (angelState.mode !== 'live') return;
      angelState.blocked = true;
      unmountAngelLive(angelCopy().error, 'error');
    });

    angelIframeSlot.innerHTML = '';
    angelIframeSlot.appendChild(iframe);

    var timeoutMs = Number(angelToggleLive.getAttribute('data-embed-timeout')) || 8000;
    angelState.embedTimer = setTimeout(function () {
      if (!settled && angelState.mode === 'live') {
        unmountAngelLive(angelCopy().timeout, 'timeout');
      }
    }, timeoutMs);
  }

  /* =========================================================================
   * 4. Reusable Authentic Embedded App Host for Expanded Products
   *    (O Livro Vermelho, Pádua FloodSim, Taekwondo para Todos, WinLab)
   *    Strictly on-demand — ZERO iframes or demo bundles loaded on page open.
   * ========================================================================= */
  var HOST_META = {
    rpg: { storageKey: 'cerjo_livro_demo_v1', defaultSrc: '/demos/livro-vermelho/#/', label: 'O Livro Vermelho' },
    floodsim: { storageKey: 'cerjo_floodsim_demo_v1', defaultSrc: '/demos/padua-floodsim/', label: 'Pádua FloodSim' },
    tkd: { storageKey: 'cerjo_tkd_demo_theme', defaultSrc: '/demos/taekwondo/', label: 'Taekwondo para Todos' },
    winlab: { storageKey: 'cerjo_winlab_demo_v1', defaultSrc: '/demos/winlab/', label: 'WinLab Configurator' }
  };
  var hostState = {
    rpg: { launched: false, src: HOST_META.rpg.defaultSrc },
    floodsim: { launched: false, src: HOST_META.floodsim.defaultSrc },
    tkd: { launched: false, src: HOST_META.tkd.defaultSrc },
    winlab: { launched: false, src: HOST_META.winlab.defaultSrc }
  };

  function mountHostDemo(key, src) {
    var meta = HOST_META[key];
    if (!meta) return;
    var nextSrc = src || meta.defaultSrc;
    hostState[key].launched = true;
    hostState[key].src = nextSrc;

    var stage = document.getElementById('launch-stage-' + key);
    var wrap = document.getElementById('iframe-wrap-' + key);
    var slot = document.getElementById('iframe-slot-' + key);
    if (stage) stage.hidden = true;
    if (wrap) wrap.hidden = false;

    document.querySelectorAll('[data-host-demo="' + key + '"]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-host-src') === nextSrc ? 'true' : 'false');
    });

    if (slot) {
      slot.innerHTML = '';
      var fr = document.createElement('iframe');
      fr.src = nextSrc;
      fr.title = meta.label + (currentLang === 'en' ? ' (isolated authentic demo)' : ' (demo autêntica isolada)');
      fr.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-modals');
      fr.setAttribute('referrerpolicy', 'same-origin');
      fr.setAttribute('loading', 'eager');
      slot.appendChild(fr);
    }
    announce(currentLang === 'en'
      ? 'Loaded authentic demo: ' + meta.label + ' (isolated offline).'
      : 'Demo autêntica carregada: ' + meta.label + ' (isolada offline).');
  }

  function resetHostDemo(key) {
    var meta = HOST_META[key];
    if (!meta) return;
    try { window.sessionStorage.removeItem(meta.storageKey); } catch (e) {}
    var slot = document.getElementById('iframe-slot-' + key);
    var fr = slot ? slot.querySelector('iframe') : null;
    if (fr && fr.contentWindow) {
      try { fr.contentWindow.postMessage({ type: 'CERJO_DEMO_RESET' }, window.location.origin); } catch (e) {}
    }
    if (hostState[key].launched) mountHostDemo(key, meta.defaultSrc);
  }

  /* Bind Demo Host Events */
  if (demoHost) {
    demoTabs.forEach(function (tab, idx) {
      tab.addEventListener('click', function () { switchDemo(tab.getAttribute('data-demo'), false); });
      tab.addEventListener('keydown', function (ev) {
        var next = idx;
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') next = (idx + 1) % demoTabs.length;
        else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') next = (idx - 1 + demoTabs.length) % demoTabs.length;
        else if (ev.key === 'Home') next = 0;
        else if (ev.key === 'End') next = demoTabs.length - 1;
        else return;
        ev.preventDefault();
        switchDemo(demoTabs[next].getAttribute('data-demo'), true);
      });
    });

    vpButtons.forEach(function (btn) {
      btn.addEventListener('click', function () { setViewport(btn.getAttribute('data-vp')); });
    });

    demoExpandBtn.addEventListener('click', function () {
      setExpanded(!demoShell.classList.contains('is-expanded'));
    });

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && demoShell.classList.contains('is-expanded')) {
        setExpanded(false);
      }
    });

    demoResetBtn.addEventListener('click', function () {
      if (activeDemo === 'academia') {
        resetAcadDemo();
      } else if (activeDemo === 'angel') {
        unmountAngelLive('');
        setViewport('desktop');
        renderAngelLocal('inicio');
      } else if (HOST_META[activeDemo]) {
        resetHostDemo(activeDemo);
      }
      announce(angelCopy().resetMsg);
    });

    acadRoleBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var role = btn.getAttribute('data-acad-role');
        var nextSrc = role === 'student' ? '/demos/academia-student/' : '/demos/academia-trainer/';
        acadState.role = role;
        acadState.src = nextSrc;
        if (role === 'student') setViewport('mobile');
        else setViewport('desktop');
        if (acadState.launched) mountAcadIframe(nextSrc, role);
        else updateAcadRouteButtons();
      });
    });
    acadSrcBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextSrc = btn.getAttribute('data-acad-src');
        var role = nextSrc.indexOf('academia-student') !== -1 ? 'student' : 'trainer';
        if (role === 'student') setViewport('mobile');
        else setViewport('desktop');
        mountAcadIframe(nextSrc, role);
      });
    });
    if (acadLaunchTrainerBtn) {
      acadLaunchTrainerBtn.addEventListener('click', function () {
        setViewport('desktop');
        mountAcadIframe('/demos/academia-trainer/', 'trainer');
      });
    }
    if (acadLaunchStudentBtn) {
      acadLaunchStudentBtn.addEventListener('click', function () {
        setViewport('mobile');
        mountAcadIframe('/demos/academia-student/', 'student');
      });
    }

    angelSectionBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (angelState.mode === 'live') unmountAngelLive('');
        renderAngelLocal(btn.getAttribute('data-angel-section'));
      });
    });

    angelToggleLive.addEventListener('click', function () {
      if (angelState.mode === 'local') mountAngelLive();
      else unmountAngelLive(angelCopy().localBack, 'idle');
    });

    // Sync initial AcademiaApp role buttons (0 iframes loaded on page open)
    updateAcadRouteButtons();

    // Bind reusable Authentic Embedded App Host launch & route buttons
    document.querySelectorAll('[data-host-launch]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        mountHostDemo(btn.getAttribute('data-host-launch'), btn.getAttribute('data-host-src'));
      });
    });
    document.querySelectorAll('[data-host-demo]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        mountHostDemo(btn.getAttribute('data-host-demo'), btn.getAttribute('data-host-src'));
      });
    });
  }

  /* =========================================================================
   * 4. Curated Gallery + Filters + Native <dialog> Lightbox (On-Demand Full)
   * ========================================================================= */
  var PAGE_SIZE = 9;
  var galleryState = {
    manifest: null,
    project: 'all',
    device: 'all',
    visibleLimit: PAGE_SIZE,
    filtered: [],
    lightboxIndex: 0,
    lastTrigger: null
  };

  var grid = document.getElementById('sc-grid');
  var countEl = document.getElementById('sc-count');
  var emptyEl = document.getElementById('sc-empty');
  var emptyTextEl = document.getElementById('sc-empty-text');
  var emptyResetBtn = document.getElementById('sc-empty-reset');
  var loadMoreBtn = document.getElementById('sc-load-more');
  var floodBanner = document.getElementById('floodsim-banner');
  var projBtns = Array.prototype.slice.call(document.querySelectorAll('#filter-projects [data-project]'));
  var devBtns = Array.prototype.slice.call(document.querySelectorAll('#filter-devices [data-device]'));

  var lightbox = document.getElementById('showcase-lightbox');
  var lbMeta = document.getElementById('lb-meta');
  var lbTitle = document.getElementById('lb-title');
  var lbCounter = document.getElementById('lb-counter');
  var lbCanvas = document.getElementById('lb-canvas');
  var lbImage = document.getElementById('lb-image');
  var lbDesc = document.getElementById('lb-desc');
  var lbTech = document.getElementById('lb-tech');
  var lbDisclaimer = document.getElementById('lb-disclaimer');
  var lbPrev = document.getElementById('lb-prev');
  var lbNext = document.getElementById('lb-next');
  var lbZoom = document.getElementById('lb-zoom');
  var lbClose = document.getElementById('lb-close');

  function deviceLabel(dev) {
    if (dev === 'desktop') return 'Desktop';
    if (dev === 'tablet') return 'Tablet';
    if (dev === 'mobile') return 'Mobile';
    return dev;
  }

  function renderGallery() {
    if (!galleryState.manifest) return;
    var all = galleryState.manifest.approved;
    var filtered = all.filter(function (item) {
      var pOk = galleryState.project === 'all' || item.projectSlug === galleryState.project;
      var dOk = galleryState.device === 'all' || item.device === galleryState.device;
      return pOk && dOk;
    });
    galleryState.filtered = filtered;

    projBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-project') === galleryState.project ? 'true' : 'false');
    });
    devBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-device') === galleryState.device ? 'true' : 'false');
    });

    var hasFlood = filtered.some(function (i) { return i.projectSlug === 'padua-floodsim'; });
    floodBanner.hidden = !hasFlood;

    var shown = filtered.slice(0, galleryState.visibleLimit);
    grid.innerHTML = '';

    if (!filtered.length) {
      grid.hidden = true;
      emptyEl.hidden = false;
      loadMoreBtn.hidden = true;
      countEl.textContent = '0 capturas correspondem ao filtro selecionado';
      var projMeta = galleryState.manifest.projects.find(function (p) { return p.slug === galleryState.project; });
      var avail = projMeta ? projMeta.devicesAvailable.map(deviceLabel).join(', ') : 'outros formatos';
      emptyTextEl.textContent = projMeta
        ? projMeta.name + ' não possui captura "' + deviceLabel(galleryState.device) + '" nesta coleta. Formatos disponíveis: ' + avail + '.'
        : 'Nenhuma captura encontrada para esta combinação.';
      return;
    }

    grid.hidden = false;
    emptyEl.hidden = true;
    countEl.textContent = currentLang === 'en'
      ? 'Showing ' + shown.length + ' of ' + filtered.length + ' approved captures'
      : 'Exibindo ' + shown.length + ' de ' + filtered.length + ' capturas aprovadas';

    shown.forEach(function (item, idx) {
      var card = document.createElement('article');
      card.className = 'sc-card';

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sc-card-btn';
      btn.setAttribute('data-gallery-idx', String(idx));

      var media = document.createElement('div');
      media.className = 'sc-card-media sc-card-media--' + item.device;
      var img = document.createElement('img');
      img.src = item.thumb.src;
      img.width = item.thumb.width;
      img.height = item.thumb.height;
      img.alt = item.alt;
      img.loading = 'lazy';
      img.decoding = 'async';
      media.appendChild(img);

      var body = document.createElement('div');
      body.className = 'sc-card-body';

      var meta = document.createElement('p');
      meta.className = 'sc-card-meta' + (item.projectSlug === 'padua-floodsim' ? ' sc-card-meta--river' : '');
      meta.textContent = item.project + ' · ' + deviceLabel(item.device) + ' · ' + item.originalResolution;

      var h3 = document.createElement('h3');
      h3.textContent = item.feature;

      var desc = document.createElement('p');
      desc.textContent = item.description;

      body.appendChild(meta);
      body.appendChild(h3);
      body.appendChild(desc);

      if (item.requiredDisclaimer) {
        var disc = document.createElement('p');
        disc.className = 'sc-card-disclaimer';
        disc.textContent = item.requiredDisclaimer;
        body.appendChild(disc);
      }

      btn.appendChild(media);
      btn.appendChild(body);
      btn.addEventListener('click', function () {
        galleryState.lastTrigger = btn;
        openLightbox(idx);
      });

      card.appendChild(btn);
      grid.appendChild(card);
    });

    loadMoreBtn.hidden = shown.length >= filtered.length;
    if (!loadMoreBtn.hidden) {
      var remaining = filtered.length - shown.length;
      loadMoreBtn.textContent = currentLang === 'en'
        ? 'Load more captures (' + remaining + ' remaining)'
        : 'Carregar mais capturas (' + remaining + ' restantes)';
    }
  }

  function renderLightboxItem() {
    var item = galleryState.filtered[galleryState.lightboxIndex];
    if (!item) return;

    lbMeta.textContent = item.project + ' · ' + deviceLabel(item.device) + ' · ' + item.originalResolution;
    lbTitle.textContent = item.feature;
    lbCounter.textContent = (galleryState.lightboxIndex + 1) + ' / ' + galleryState.filtered.length;
    lbImage.src = item.full.src;
    lbImage.width = item.full.width;
    lbImage.height = item.full.height;
    lbImage.alt = item.alt;
    lbDesc.textContent = item.description;
    lbTech.textContent = currentLang === 'en'
      ? 'Version: ' + item.version + ' · Environment: ' + item.environment + ' · Privacy: ' + item.privacyNote
      : 'Versão: ' + item.version + ' · Ambiente: ' + item.environment + ' · Privacidade: ' + item.privacyNote;

    if (item.requiredDisclaimer) {
      lbDisclaimer.hidden = false;
      lbDisclaimer.textContent = item.requiredDisclaimer;
    } else {
      lbDisclaimer.hidden = true;
      lbDisclaimer.textContent = '';
    }
  }

  function openLightbox(idx) {
    galleryState.lightboxIndex = idx;
    lbCanvas.classList.remove('is-zoomed');
    lbZoom.setAttribute('aria-pressed', 'false');
    lbZoom.textContent = currentLang === 'en' ? 'Zoom (1:1)' : 'Ampliar (1:1)';
    renderLightboxItem();
    if (typeof lightbox.showModal === 'function') lightbox.showModal();
    else lightbox.setAttribute('open', '');
    lbClose.focus();
  }

  function stepLightbox(delta) {
    var len = galleryState.filtered.length;
    if (!len) return;
    galleryState.lightboxIndex = (galleryState.lightboxIndex + delta + len) % len;
    renderLightboxItem();
  }

  if (lightbox) {
    lbPrev.addEventListener('click', function () { stepLightbox(-1); });
    lbNext.addEventListener('click', function () { stepLightbox(1); });
    lbZoom.addEventListener('click', function () {
      var zoomed = lbCanvas.classList.toggle('is-zoomed');
      lbZoom.setAttribute('aria-pressed', zoomed ? 'true' : 'false');
      lbZoom.textContent = currentLang === 'en'
        ? (zoomed ? 'Fit to screen' : 'Zoom (1:1)')
        : (zoomed ? 'Ajustar à tela' : 'Ampliar (1:1)');
    });
    lbClose.addEventListener('click', function () { lightbox.close(); });
    lightbox.addEventListener('close', function () {
      if (galleryState.lastTrigger && typeof galleryState.lastTrigger.focus === 'function') {
        galleryState.lastTrigger.focus();
      }
    });
    lightbox.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); stepLightbox(-1); }
      if (ev.key === 'ArrowRight') { ev.preventDefault(); stepLightbox(1); }
    });
  }

  projBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      galleryState.project = btn.getAttribute('data-project');
      galleryState.visibleLimit = PAGE_SIZE;
      renderGallery();
    });
  });

  devBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      galleryState.device = btn.getAttribute('data-device');
      galleryState.visibleLimit = PAGE_SIZE;
      renderGallery();
    });
  });

  emptyResetBtn.addEventListener('click', function () {
    galleryState.device = 'all';
    galleryState.visibleLimit = PAGE_SIZE;
    renderGallery();
  });

  loadMoreBtn.addEventListener('click', function () {
    galleryState.visibleLimit += PAGE_SIZE;
    renderGallery();
  });

  try {
    if (localStorage.getItem('cerjo-lang') === 'en') applyShowcaseLang('en');
  } catch (e) {}

  fetch('/data/showcase-manifest.json')
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (manifest) {
      galleryState.manifest = manifest;
      renderGallery();
    })
    .catch(function (err) {
      countEl.textContent = currentLang === 'en'
        ? 'Could not load gallery manifest (' + err.message + ').'
        : 'Não foi possível carregar o manifesto da galeria (' + err.message + ').';
    });
})();
