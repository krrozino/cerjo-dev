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
    'angel.openOrig': 'Open original'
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
   * 2. Pilot 1 — AcademiaApp Interactive Sandbox (100% Fictional In-Memory)
   * ========================================================================= */
  var PLANS = ['Treino A · Pernas', 'Treino B · Peito e ombros', 'Treino C · Costas e braços'];

  function createInitialAcadState() {
    return {
      view: 'trainer',
      studentFilter: 'all',
      division: 'A',
      students: [
        { id: 's1', name: 'Clara Vale', last: 'hoje', status: 'active', plan: 'Treino A · Pernas' },
        { id: 's2', name: 'Lucas Vidal', last: 'ontem', status: 'active', plan: 'Treino B · Peito e ombros' },
        { id: 's3', name: 'Ana Luz', last: 'há 5 dias', status: 'absent', plan: 'Treino A · Pernas' },
        { id: 's4', name: 'Matheus Lira', last: 'há 7 dias', status: 'absent', plan: 'Treino C · Costas e braços' }
      ],
      exercises: {
        A: [
          { id: 'agachamento', name: 'Agachamento livre', prescription: '4 × 8 · descanso 90s', defaultLoad: 60, defaultReps: 8 },
          { id: 'legpress', name: 'Leg press 45°', prescription: '3 × 12 · descanso 60s', defaultLoad: 120, defaultReps: 12 },
          { id: 'elevacao', name: 'Elevação pélvica', prescription: '3 × 10 · descanso 60s', defaultLoad: 50, defaultReps: 10 }
        ],
        B: [
          { id: 'supino', name: 'Supino reto', prescription: '4 × 8 · descanso 90s', defaultLoad: 44, defaultReps: 8 },
          { id: 'inclinado', name: 'Crucifixo inclinado', prescription: '3 × 12 · descanso 60s', defaultLoad: 14, defaultReps: 12 },
          { id: 'desenvolvimento', name: 'Desenvolvimento halteres', prescription: '3 × 10 · descanso 60s', defaultLoad: 16, defaultReps: 10 }
        ]
      },
      prs: {
        'Agachamento livre': 58,
        'Leg press 45°': 112,
        'Supino reto': 42
      },
      sets: [],
      weights: [
        { date: '08/12', kg: 73.2 },
        { date: '15/12', kg: 72.8 },
        { date: '22/12', kg: 72.6 }
      ]
    };
  }

  var acadState = createInitialAcadState();
  var acadNavBtns = Array.prototype.slice.call(document.querySelectorAll('[data-acad-view]'));
  var acadFilterBtns = Array.prototype.slice.call(document.querySelectorAll('[data-student-filter]'));
  var acadDivisionBtns = Array.prototype.slice.call(document.querySelectorAll('[data-division]'));

  function renderAcadView(view) {
    acadState.view = view;
    acadNavBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-acad-view') === view ? 'true' : 'false');
    });
    document.getElementById('acad-view-trainer').hidden = view !== 'trainer';
    document.getElementById('acad-view-workout').hidden = view !== 'workout';
    document.getElementById('acad-view-progress').hidden = view !== 'progress';
    if (view === 'trainer') renderStudents();
    if (view === 'workout') renderExercises();
    if (view === 'progress') renderProgress();
  }

  function renderStudents() {
    var activeCount = acadState.students.filter(function (s) { return s.status === 'active'; }).length;
    var absentCount = acadState.students.filter(function (s) { return s.status === 'absent'; }).length;
    document.getElementById('acad-kpi-total').textContent = String(acadState.students.length);
    document.getElementById('acad-kpi-active').textContent = String(activeCount);
    document.getElementById('acad-kpi-absent').textContent = String(absentCount);

    acadFilterBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-student-filter') === acadState.studentFilter ? 'true' : 'false');
    });

    var list = document.getElementById('acad-student-list');
    list.innerHTML = '';
    var rows = acadState.students.filter(function (s) {
      return acadState.studentFilter === 'all' || s.status === acadState.studentFilter;
    });

    rows.forEach(function (st) {
      var row = document.createElement('div');
      row.className = 'acad-student-row';

      var info = document.createElement('div');
      var nm = document.createElement('strong');
      nm.textContent = st.name;
      var sm = document.createElement('small');
      sm.textContent = 'Último treino: ' + st.last + (st.status === 'active' ? ' · Ativo(a)' : ' · Ausente');
      info.appendChild(nm);
      info.appendChild(sm);

      var actions = document.createElement('div');
      actions.className = 'acad-student-actions';

      var select = document.createElement('select');
      select.className = 'acad-student-select';
      select.setAttribute('aria-label', 'Alterar ficha fictícia de ' + st.name);
      PLANS.forEach(function (pl) {
        var opt = document.createElement('option');
        opt.value = pl;
        opt.textContent = pl;
        if (pl === st.plan) opt.selected = true;
        select.appendChild(opt);
      });
      select.addEventListener('change', function () {
        st.plan = select.value;
        announce('Ficha de ' + st.name + ' atualizada localmente para ' + st.plan + '.');
        renderStudents();
      });

      var badge = document.createElement('span');
      badge.className = 'acad-badge' + (st.status === 'absent' ? ' is-warn' : '');
      badge.textContent = st.status === 'absent' ? 'Atenção' : 'Em dia';

      actions.appendChild(select);
      actions.appendChild(badge);
      row.appendChild(info);
      row.appendChild(actions);
      list.appendChild(row);
    });
  }

  function renderExercises() {
    acadDivisionBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-division') === acadState.division ? 'true' : 'false');
    });
    var list = document.getElementById('acad-exercise-list');
    list.innerHTML = '';
    var items = acadState.exercises[acadState.division];
    items.forEach(function (ex) {
      var card = document.createElement('div');
      card.className = 'acad-ex-card';

      var info = document.createElement('div');
      info.className = 'acad-ex-info';
      var title = document.createElement('strong');
      title.textContent = ex.name;
      var sub = document.createElement('span');
      var prVal = acadState.prs[ex.name];
      sub.textContent = ex.prescription + (prVal ? ' · PR fictício: ' + prVal + ' kg' : '');
      info.appendChild(title);
      info.appendChild(sub);

      var form = document.createElement('form');
      form.className = 'acad-ex-form';
      form.innerHTML =
        '<label>Carga <input type="number" name="load" min="1" max="500" step="1" value="' + ex.defaultLoad + '" aria-label="Carga em kg para ' + ex.name + '" required> kg</label>' +
        '<label>Reps <input type="number" name="reps" min="1" max="100" step="1" value="' + ex.defaultReps + '" aria-label="Repetições para ' + ex.name + '" required></label>' +
        '<button type="submit" class="btn-acad-primary">Registrar série</button>';

      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var load = Number(form.elements.load.value);
        var reps = Number(form.elements.reps.value);
        var isNewPr = !acadState.prs[ex.name] || load > acadState.prs[ex.name];
        if (isNewPr) acadState.prs[ex.name] = load;
        acadState.sets.unshift({
          exercise: ex.name,
          division: acadState.division,
          load: load,
          reps: reps,
          isPr: isNewPr
        });
        updateWorkoutProgress();
        renderExercises();
        var msg = 'Série simulada registrada: ' + ex.name + ' — ' + load + ' kg × ' + reps + (isNewPr ? ' (novo recorde fictício!)' : '');
        document.getElementById('acad-workout-feedback').textContent = msg;
        announce(msg);
      });

      card.appendChild(info);
      card.appendChild(form);
      list.appendChild(card);
    });
    updateWorkoutProgress();
  }

  function updateWorkoutProgress() {
    var count = acadState.sets.length;
    var pct = Math.min(100, Math.round((count / 6) * 100));
    document.getElementById('acad-progress-label').textContent =
      count === 1 ? '1 série registrada nesta sessão (simulação)' : count + ' séries registradas nesta sessão (simulação)';
    document.getElementById('acad-progress-fill').style.width = pct + '%';
  }

  function renderProgress() {
    var prList = document.getElementById('acad-pr-list');
    prList.innerHTML = '';
    Object.keys(acadState.prs).forEach(function (name) {
      var li = document.createElement('li');
      li.innerHTML = '<span></span><strong></strong>';
      li.querySelector('span').textContent = name;
      li.querySelector('strong').textContent = acadState.prs[name] + ' kg';
      prList.appendChild(li);
    });

    var hist = document.getElementById('acad-history-list');
    hist.innerHTML = '';
    if (!acadState.sets.length) {
      var empty = document.createElement('li');
      empty.textContent = 'Nenhuma série registrada nesta visita ainda. Vá em "Aluno · Treino" para simular.';
      hist.appendChild(empty);
    } else {
      acadState.sets.forEach(function (s) {
        var li = document.createElement('li');
        var left = document.createElement('span');
        left.textContent = 'Treino ' + s.division + ' · ' + s.exercise + (s.isPr ? ' (PR)' : '');
        var right = document.createElement('strong');
        right.textContent = s.load + ' kg × ' + s.reps;
        li.appendChild(left);
        li.appendChild(right);
        hist.appendChild(li);
      });
    }

    // Inline SVG chart for fictional body weight
    var chart = document.getElementById('acad-chart');
    var pts = acadState.weights;
    var minW = Math.min.apply(null, pts.map(function (p) { return p.kg; })) - 0.5;
    var maxW = Math.max.apply(null, pts.map(function (p) { return p.kg; })) + 0.5;
    var w = 320, h = 92, pad = 16;
    var coords = pts.map(function (p, i) {
      var x = pts.length === 1 ? w / 2 : pad + (i / (pts.length - 1)) * (w - pad * 2);
      var y = h - pad - ((p.kg - minW) / (maxW - minW || 1)) * (h - pad * 2);
      return { x: x.toFixed(1), y: y.toFixed(1), label: p.kg + ' kg (' + p.date + ')' };
    });
    var poly = coords.map(function (c) { return c.x + ',' + c.y; }).join(' ');
    var circles = coords.map(function (c) {
      return '<circle cx="' + c.x + '" cy="' + c.y + '" r="3.5" fill="#6fc3f7"><title>' + c.label + '</title></circle>';
    }).join('');
    chart.innerHTML =
      '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="92" role="img" aria-label="Evolução de peso fictício">' +
      '<polyline fill="none" stroke="#6fc3f7" stroke-width="2" points="' + poly + '" />' +
      circles +
      '</svg>';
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
   * 4. Pilot 3 — Livro Vermelho (Fictional Character Sheet & Tactical Map)
   * ========================================================================= */
  function createInitialRpgState() {
    return {
      view: 'sheet',
      hp: 37,
      maxHp: 44,
      rollLog: ['Exemplo inicial: Percepção = 16 (d20: 12 + 4)'],
      selectedToken: 'lyra',
      round: 1,
      turnIndex: 0,
      tokens: [
        { id: 'lyra', label: 'LV', name: 'Lyra do Vale', side: 'ally', init: 21, x: 1, y: 2 },
        { id: 'doran', label: 'DF', name: 'Doran', side: 'ally', init: 16, x: 1, y: 3 },
        { id: 'mira', label: 'MA', name: 'Mira', side: 'ally', init: 14, x: 0, y: 2 },
        { id: 'sentinela', label: 'S1', name: 'Sentinela', side: 'enemy', init: 18, x: 4, y: 2 },
        { id: 'batedor', label: 'B1', name: 'Batedor', side: 'enemy', init: 11, x: 4, y: 3 }
      ]
    };
  }
  var rpgState = createInitialRpgState();
  var rpgNavBtns = Array.prototype.slice.call(document.querySelectorAll('[data-rpg-view]'));

  function renderRpgView(view) {
    rpgState.view = view;
    rpgNavBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-rpg-view') === view ? 'true' : 'false');
    });
    document.getElementById('rpg-view-sheet').hidden = view !== 'sheet';
    document.getElementById('rpg-view-map').hidden = view !== 'map';
    renderRpgSheet();
    renderRpgMap();
  }

  function renderRpgSheet() {
    document.getElementById('rpg-hp-value').textContent = rpgState.hp + ' / ' + rpgState.maxHp;
    var log = document.getElementById('rpg-roll-log');
    log.innerHTML = '';
    rpgState.rollLog.slice(0, 5).forEach(function (entry) {
      var li = document.createElement('li');
      li.textContent = entry;
      log.appendChild(li);
    });
  }

  function renderRpgMap() {
    var gridEl = document.getElementById('rpg-grid');
    gridEl.innerHTML = '';
    for (var y = 0; y < 5; y++) {
      for (var x = 0; x < 6; x++) {
        (function (cx, cy) {
          var tok = rpgState.tokens.find(function (t) { return t.x === cx && t.y === cy; });
          var cell = document.createElement('button');
          cell.type = 'button';
          cell.className = 'rpg-cell' + (tok && tok.id === rpgState.selectedToken ? ' is-selected' : '');
          cell.setAttribute('data-cell', cx + ',' + cy);
          cell.setAttribute('aria-label', tok ? tok.name + ' em (' + (cx + 1) + ',' + (cy + 1) + ')' : 'Célula livre (' + (cx + 1) + ',' + (cy + 1) + ')');
          if (tok) {
            var span = document.createElement('span');
            span.className = 'rpg-token is-' + tok.side;
            span.textContent = tok.label;
            cell.appendChild(span);
          }
          cell.addEventListener('click', function () {
            if (tok) {
              rpgState.selectedToken = tok.id;
              document.getElementById('rpg-map-hint').textContent = tok.name + ' selecionado(a). Clique em uma célula livre para mover.';
              renderRpgMap();
            } else {
              var sel = rpgState.tokens.find(function (t) { return t.id === rpgState.selectedToken; });
              if (!sel) return;
              var dist = Math.max(Math.abs(cx - sel.x), Math.abs(cy - sel.y)) * 1.5;
              sel.x = cx;
              sel.y = cy;
              var msg = sel.name + ' movido(a) para (' + (cx + 1) + ',' + (cy + 1) + ') — ' + dist.toFixed(1).replace('.', ',') + ' m.';
              document.getElementById('rpg-map-hint').textContent = msg;
              announce(msg);
              renderRpgMap();
            }
          });
          gridEl.appendChild(cell);
        })(x, y);
      }
    }

    var sorted = rpgState.tokens.slice().sort(function (a, b) { return b.init - a.init; });
    document.getElementById('rpg-round').textContent = 'Rodada ' + rpgState.round;
    var initList = document.getElementById('rpg-init-list');
    initList.innerHTML = '';
    sorted.forEach(function (t, i) {
      var li = document.createElement('li');
      if (i === rpgState.turnIndex % sorted.length) li.className = 'is-active';
      li.innerHTML = '<span></span><strong></strong>';
      li.querySelector('span').textContent = t.name;
      li.querySelector('strong').textContent = String(t.init);
      initList.appendChild(li);
    });
  }

  /* =========================================================================
   * 5. Pilot 4 — Pádua FloodSim (Synthetic Offline Scenarios + Disclaimers)
   * ========================================================================= */
  var FLOOD_AREAS = {
    '2.80': 210,
    '3.40': 418,
    '4.25': 717,
    '5.10': 1032,
    '5.80': 1290
  };
  function renderFloodSim() {
    var selA = document.getElementById('flood-scen-a').value;
    var selB = document.getElementById('flood-scen-b').value;
    var hr = Number(document.getElementById('flood-replay').value);
    var hrTxt = (hr < 10 ? '0' : '') + hr + ':00';
    var areaA = FLOOD_AREAS[selA];
    var areaB = FLOOD_AREAS[selB];
    var diff = areaB - areaA;
    var pct = areaA ? ((diff / areaA) * 100).toFixed(1) : '0.0';
    var factor = 0.55 + 0.45 * Math.sin(((hr - 4) / 20) * Math.PI);
    var repA = (Number(selA) * Math.max(0.45, factor)).toFixed(2).replace('.', ',');
    var repB = (Number(selB) * Math.max(0.45, factor)).toFixed(2).replace('.', ',');

    document.getElementById('flood-hour-label').textContent = hrTxt;
    document.getElementById('flood-replay-hr').textContent = hrTxt;
    document.getElementById('flood-cota-a').textContent = selA.replace('.', ',') + ' m';
    document.getElementById('flood-cota-b').textContent = selB.replace('.', ',') + ' m';
    document.getElementById('flood-area-a').textContent = areaA + ' ha';
    document.getElementById('flood-area-b').textContent = areaB + ' ha';
    document.getElementById('flood-rep-a').textContent = repA + ' m';
    document.getElementById('flood-rep-b').textContent = repB + ' m';
    document.getElementById('flood-delta').textContent =
      'Diferença sintética (B − A): ' + (diff >= 0 ? '+' : '') + diff + ' ha (' + (diff >= 0 ? '+' : '') + pct.replace('.', ',') + '%)';

    var scaleA = 0.35 + (areaA / 1400) * 0.6;
    var scaleB = 0.35 + (areaB / 1400) * 0.6;
    var svg = document.getElementById('flood-svg');
    svg.innerHTML =
      '<rect x="0" y="0" width="480" height="240" fill="#e6f0ed"/>' +
      '<path d="M0 110 C110 85 210 140 340 108 S450 90 480 120" fill="none" stroke="#1c5b52" stroke-width="5" opacity="0.45"/>' +
      '<ellipse cx="240" cy="118" rx="' + Math.round(170 * scaleB) + '" ry="' + Math.round(88 * scaleB) + '" fill="#0b5a8a" opacity="0.22" stroke="#0b5a8a" stroke-width="2"/>' +
      '<ellipse cx="240" cy="118" rx="' + Math.round(170 * scaleA) + '" ry="' + Math.round(88 * scaleA) + '" fill="#1c5b52" opacity="0.30" stroke="#1c5b52" stroke-width="2"/>' +
      '<text x="16" y="24" font-size="12" font-weight="700" fill="#10302b">Polígonos sintéticos — A (verde) vs. B (azul)</text>' +
      '<text x="16" y="226" font-size="11" fill="#355851">Replay offline: ' + hrTxt + ' · sem valor de previsão oficial</text>';

    var ptsA = [], ptsB = [];
    for (var i = 0; i <= 24; i += 2) {
      var x = 14 + (i / 24) * 292;
      var f = Math.max(0.45, 0.55 + 0.45 * Math.sin(((i - 4) / 20) * Math.PI));
      var yA = 76 - ((Number(selA) * f) / 6.0) * 60;
      var yB = 76 - ((Number(selB) * f) / 6.0) * 60;
      ptsA.push(x.toFixed(1) + ',' + yA.toFixed(1));
      ptsB.push(x.toFixed(1) + ',' + yB.toFixed(1));
    }
    var markerX = (14 + (hr / 24) * 292).toFixed(1);
    document.getElementById('flood-curve').innerHTML =
      '<svg viewBox="0 0 320 88" width="100%" height="88" role="img" aria-label="Curva hidrométrica sintética de 24 horas">' +
      '<line x1="' + markerX + '" y1="8" x2="' + markerX + '" y2="80" stroke="#809c96" stroke-dasharray="3 3"/>' +
      '<polyline fill="none" stroke="#1c5b52" stroke-width="2" points="' + ptsA.join(' ') + '"/>' +
      '<polyline fill="none" stroke="#0b5a8a" stroke-width="2" points="' + ptsB.join(' ') + '"/>' +
      '</svg>';
  }

  /* =========================================================================
   * 6. Pilot 5 — Taekwondo para Todos (Public Library & Hand Atlas)
   * ========================================================================= */
  var TKD_ITEMS = [
    { id: 'sonnal', name: 'Sonnal', hangul: '손날 · Borda externa da mão', cat: 'maos', desc: 'Superfície de contato formada pela borda externa da mão aberta, entre o punho e o dedo mínimo, com dedos unidos e estendidos.', ref: 'Biblioteca pública · categoria Mãos e punhos' },
    { id: 'sonnaldeung', name: 'Sonnaldeung', hangul: '손날등 · Borda interna da mão', cat: 'maos', desc: 'Superfície oposta ao Sonnal, situada na lateral do indicador com polegar recolhido junto à palma.', ref: 'Biblioteca pública · categoria Mãos e punhos' },
    { id: 'batangson', name: 'Batangson', hangul: '바탕손 · Base da palma', cat: 'maos', desc: 'Parte inferior da palma usada em defesas e empurrões frontais, mantendo o punho estendido para trás.', ref: 'Biblioteca pública · categoria Mãos e punhos' },
    { id: 'jumeok', name: 'Jumeok', hangul: '주먹 · Punho fechado', cat: 'maos', desc: 'Formação básica de punho com dedos firmemente dobrados e polegar posicionado sobre as falanges médias.', ref: 'Biblioteca pública · categoria Mãos e punhos' },
    { id: 'apchagi', name: 'Ap Chagi', hangul: '앞차기 · Chute frontal', cat: 'chutes', desc: 'Chute direto com elevação do joelho e extensão rápida usando a bola do pé (Ap Chuk) como ponto de impacto.', ref: 'Biblioteca pública · categoria Chutes' },
    { id: 'taegeuk1', name: 'Taegeuk Il Jang', hangul: '태극 1장 · Primeiro Poomsae', cat: 'poomsae', desc: 'Primeira forma da série Taegeuk, associada ao trigrama Keon (Céu) e aos fundamentos de base e defesa baixa.', ref: 'Biblioteca pública · Panorama dos oito Taegeuk' }
  ];
  var TKD_REGIONS = {
    faca: { title: 'Faca da mão (Sonnal)', hangul: '손날 · borda externa', body: 'Utilizada em bloqueios e golpes lineares ou circulares. Mantém os dedos firmes e alinhados ao antebraço.', ref: 'Referência: Ficha pública Sonnal' },
    palma: { title: 'Base da palma (Batangson)', hangul: '바탕손 · apoio palmar', body: 'Superfície acolchoada na base da mão, indicada para desvios frontais e defesas de controle de distância.', ref: 'Referência: Biblioteca pública Mãos e punhos' },
    dorso: { title: 'Borda interna (Sonnaldeung)', hangul: '손날등 · lateral radial', body: 'Borda voltada ao polegar; exige atenção ao recolhimento correto do polegar para evitar lesões.', ref: 'Referência: Biblioteca pública Mãos e punhos' },
    punho: { title: 'Punho fechado (Jumeok)', hangul: '주먹 · alinhamento frontal', body: 'Impacto concentrado nos dois primeiros nós dos dedos (Seondo), alinhados com os ossos do antebraço.', ref: 'Referência: Atlas da mão' }
  };
  var tkdState = { view: 'library', cat: 'all', query: '', selectedId: 'sonnal', region: 'faca' };

  function renderTkdLibrary() {
    var q = tkdState.query.trim().toLowerCase();
    var matches = TKD_ITEMS.filter(function (it) {
      var catOk = tkdState.cat === 'all' || it.cat === tkdState.cat;
      var qOk = !q || (it.name + ' ' + it.hangul + ' ' + it.desc).toLowerCase().indexOf(q) !== -1;
      return catOk && qOk;
    });
    if (matches.length && !matches.some(function (m) { return m.id === tkdState.selectedId; })) {
      tkdState.selectedId = matches[0].id;
    }
    var listEl = document.getElementById('tkd-list');
    listEl.innerHTML = '';
    if (!matches.length) {
      listEl.innerHTML = '<p style="font-size:14px;color:#4f5e58">Nenhum termo encontrado para esta busca.</p>';
      return;
    }
    matches.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tkd-item-btn';
      b.setAttribute('aria-pressed', it.id === tkdState.selectedId ? 'true' : 'false');
      b.innerHTML = '<strong></strong><span></span>';
      b.querySelector('strong').textContent = it.name;
      b.querySelector('span').textContent = it.hangul;
      b.addEventListener('click', function () {
        tkdState.selectedId = it.id;
        renderTkdLibrary();
      });
      listEl.appendChild(b);
    });
    var active = matches.find(function (m) { return m.id === tkdState.selectedId; }) || matches[0];
    document.getElementById('tkd-detail').innerHTML =
      '<h3>' + active.name + '</h3>' +
      '<p class="tkd-hangul">' + active.hangul + '</p>' +
      '<p>' + active.desc + '</p>' +
      '<p class="tkd-ref">' + active.ref + '</p>';
  }

  function renderTkdAtlas() {
    var btns = Array.prototype.slice.call(document.querySelectorAll('[data-hand-region]'));
    btns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-hand-region') === tkdState.region ? 'true' : 'false');
    });
    var r = TKD_REGIONS[tkdState.region];
    document.getElementById('tkd-atlas-detail').innerHTML =
      '<h3>' + r.title + '</h3>' +
      '<p class="tkd-hangul">' + r.hangul + '</p>' +
      '<p>' + r.body + '</p>' +
      '<p class="tkd-ref">' + r.ref + '</p>';
  }

  /* =========================================================================
   * 7. Pilot 6 — WinLab Configurator (Fictional LAB-HORIZONTE-01)
   * ========================================================================= */
  var WL_POLICIES = [
    { key: 'blockCmd', label: 'Bloquear Prompt de Comando para conta Aluno' },
    { key: 'blockRegedit', label: 'Bloquear Editor de Registro' },
    { key: 'restrictControlPanel', label: 'Restringir Painel de Controle' },
    { key: 'blockUsbExec', label: 'Bloquear executáveis em pendrives' },
    { key: 'createRestorePoint', label: 'Criar ponto de reversão antes de aplicar' },
    { key: 'enableAuditLog', label: 'Gerar log de auditoria local' }
  ];
  var WL_PRESETS = {
    iniciante: { name: 'Escola Horizonte — Iniciante', blockCmd: true, blockRegedit: true, restrictControlPanel: true, blockUsbExec: true, createRestorePoint: true, enableAuditLog: true },
    intermediario: { name: 'Escola Horizonte — Intermediário', blockCmd: true, blockRegedit: true, restrictControlPanel: false, blockUsbExec: true, createRestorePoint: true, enableAuditLog: true },
    base: { name: 'Laboratório Base', blockCmd: false, blockRegedit: true, restrictControlPanel: false, blockUsbExec: false, createRestorePoint: true, enableAuditLog: true },
    totem: { name: 'Totem Público', blockCmd: true, blockRegedit: true, restrictControlPanel: true, blockUsbExec: true, createRestorePoint: true, enableAuditLog: true }
  };
  var wlState = { preset: 'iniciante', policies: Object.assign({}, WL_PRESETS.iniciante) };

  function renderWinLab() {
    var pBtns = Array.prototype.slice.call(document.querySelectorAll('[data-wl-preset]'));
    pBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-wl-preset') === wlState.preset ? 'true' : 'false');
    });
    var listEl = document.getElementById('wl-policy-list');
    listEl.innerHTML = '';
    var activeCount = 0;
    WL_POLICIES.forEach(function (pol) {
      var checked = !!wlState.policies[pol.key];
      if (checked) activeCount += 1;
      var lbl = document.createElement('label');
      lbl.className = 'wl-policy-item';
      var cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.checked = checked;
      cb.setAttribute('data-wl-policy', pol.key);
      cb.addEventListener('change', function () {
        wlState.policies[pol.key] = cb.checked;
        renderWinLab();
      });
      var sp = document.createElement('span');
      sp.textContent = pol.label;
      lbl.appendChild(cb);
      lbl.appendChild(sp);
      listEl.appendChild(lbl);
    });
    document.getElementById('wl-active-count').textContent = activeCount + ' / ' + WL_POLICIES.length;
    var previewObj = {
      mode: 'AuditOnly (simulacao web)',
      station: 'LAB-HORIZONTE-01',
      institution: 'Escola Horizonte (ficticia)',
      profile: wlState.policies.name,
      accounts: { admin: 'LabAdmin', standard: 'Aluno' },
      policies: {
        blockCmd: !!wlState.policies.blockCmd,
        blockRegedit: !!wlState.policies.blockRegedit,
        restrictControlPanel: !!wlState.policies.restrictControlPanel,
        blockUsbExec: !!wlState.policies.blockUsbExec,
        createRestorePoint: !!wlState.policies.createRestorePoint,
        enableAuditLog: !!wlState.policies.enableAuditLog
      }
    };
    document.getElementById('wl-json-preview').textContent = JSON.stringify(previewObj, null, 2);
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
        acadState = createInitialAcadState();
        document.getElementById('acad-workout-feedback').textContent = '';
        renderAcadView('trainer');
      } else if (activeDemo === 'angel') {
        unmountAngelLive('');
        setViewport('desktop');
        renderAngelLocal('inicio');
      } else if (activeDemo === 'rpg') {
        rpgState = createInitialRpgState();
        renderRpgView('sheet');
      } else if (activeDemo === 'floodsim') {
        document.getElementById('flood-scen-a').value = '3.40';
        document.getElementById('flood-scen-b').value = '4.25';
        document.getElementById('flood-replay').value = '12';
        renderFloodSim();
      } else if (activeDemo === 'tkd') {
        tkdState = { view: 'library', cat: 'all', query: '', selectedId: 'sonnal', region: 'faca' };
        document.getElementById('tkd-search').value = '';
        document.querySelectorAll('[data-tkd-view]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-tkd-view') === 'library' ? 'true' : 'false'); });
        document.querySelectorAll('[data-tkd-cat]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-tkd-cat') === 'all' ? 'true' : 'false'); });
        document.getElementById('tkd-view-library').hidden = false;
        document.getElementById('tkd-view-atlas').hidden = true;
        renderTkdLibrary();
        renderTkdAtlas();
      } else if (activeDemo === 'winlab') {
        wlState = { preset: 'iniciante', policies: Object.assign({}, WL_PRESETS.iniciante) };
        renderWinLab();
      }
      announce(angelCopy().resetMsg);
    });

    acadNavBtns.forEach(function (btn) {
      btn.addEventListener('click', function () { renderAcadView(btn.getAttribute('data-acad-view')); });
    });
    acadFilterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        acadState.studentFilter = btn.getAttribute('data-student-filter');
        renderStudents();
      });
    });
    acadDivisionBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        acadState.division = btn.getAttribute('data-division');
        renderExercises();
      });
    });

    document.getElementById('acad-weight-form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      var input = document.getElementById('acad-weight-input');
      var kg = Number(input.value);
      if (!kg) return;
      acadState.weights.push({ date: 'Hoje', kg: kg });
      renderProgress();
      announce('Peso fictício registrado na simulação: ' + kg + ' kg.');
    });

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

    // Hydrate initial AcademiaApp state
    renderStudents();
    renderExercises();
    renderProgress();

    // Bind & hydrate Pilot 3 (Livro Vermelho)
    rpgNavBtns.forEach(function (b) {
      b.addEventListener('click', function () { renderRpgView(b.getAttribute('data-rpg-view')); });
    });
    document.getElementById('rpg-hp-dmg').addEventListener('click', function () {
      rpgState.hp = Math.max(0, rpgState.hp - 5);
      renderRpgSheet();
    });
    document.getElementById('rpg-hp-heal').addEventListener('click', function () {
      rpgState.hp = Math.min(rpgState.maxHp, rpgState.hp + 5);
      renderRpgSheet();
    });
    document.getElementById('rpg-hp-rest').addEventListener('click', function () {
      rpgState.hp = Math.min(rpgState.maxHp, rpgState.hp + 8);
      rpgState.rollLog.unshift('Descanso curto: recuperou até 8 PV fictícios');
      renderRpgSheet();
    });
    document.querySelectorAll('[data-rpg-roll]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var skill = btn.getAttribute('data-rpg-roll');
        var bonus = Number(btn.getAttribute('data-bonus'));
        var die = Math.floor(Math.random() * 20) + 1;
        var entry = skill + ' = ' + (die + bonus) + ' (d20: ' + die + ' + ' + bonus + ')';
        rpgState.rollLog.unshift(entry);
        renderRpgSheet();
        announce('Rolagem simulada: ' + entry);
      });
    });
    document.getElementById('rpg-next-turn').addEventListener('click', function () {
      rpgState.turnIndex += 1;
      if (rpgState.turnIndex % rpgState.tokens.length === 0) rpgState.round += 1;
      renderRpgMap();
    });
    renderRpgSheet();
    renderRpgMap();

    // Bind & hydrate Pilot 4 (Pádua FloodSim)
    document.getElementById('flood-scen-a').addEventListener('change', renderFloodSim);
    document.getElementById('flood-scen-b').addEventListener('change', renderFloodSim);
    document.getElementById('flood-replay').addEventListener('input', renderFloodSim);
    renderFloodSim();

    // Bind & hydrate Pilot 5 (Taekwondo para Todos)
    document.querySelectorAll('[data-tkd-view]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var v = btn.getAttribute('data-tkd-view');
        tkdState.view = v;
        document.querySelectorAll('[data-tkd-view]').forEach(function (b) {
          b.setAttribute('aria-pressed', b.getAttribute('data-tkd-view') === v ? 'true' : 'false');
        });
        document.getElementById('tkd-view-library').hidden = v !== 'library';
        document.getElementById('tkd-view-atlas').hidden = v !== 'atlas';
      });
    });
    document.getElementById('tkd-search').addEventListener('input', function (ev) {
      tkdState.query = ev.target.value;
      renderTkdLibrary();
    });
    document.querySelectorAll('[data-tkd-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        tkdState.cat = btn.getAttribute('data-tkd-cat');
        document.querySelectorAll('[data-tkd-cat]').forEach(function (b) {
          b.setAttribute('aria-pressed', b.getAttribute('data-tkd-cat') === tkdState.cat ? 'true' : 'false');
        });
        renderTkdLibrary();
      });
    });
    document.querySelectorAll('[data-hand-region]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        tkdState.region = btn.getAttribute('data-hand-region');
        renderTkdAtlas();
      });
    });
    renderTkdLibrary();
    renderTkdAtlas();

    // Bind & hydrate Pilot 6 (WinLab Configurator)
    document.querySelectorAll('[data-wl-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = btn.getAttribute('data-wl-preset');
        wlState.preset = p;
        wlState.policies = Object.assign({}, WL_PRESETS[p]);
        renderWinLab();
      });
    });
    renderWinLab();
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
