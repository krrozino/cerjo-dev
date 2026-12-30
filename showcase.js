(function () {
  'use strict';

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
    demoExpandBtn.textContent = expand ? 'Recolher' : 'Expandir';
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
    demoBadge.textContent = DEMO_CATALOG[id].badge;
    demoTabs.forEach(function (t) {
      var sel = t.getAttribute('data-demo') === id;
      t.setAttribute('aria-selected', sel ? 'true' : 'false');
      t.setAttribute('tabindex', sel ? '0' : '-1');
      if (sel && focusTab) t.focus();
    });
    document.getElementById('demo-panel-academia').hidden = id !== 'academia';
    document.getElementById('demo-panel-angel').hidden = id !== 'angel';
    if (id === 'angel' && angelState.mode === 'local') {
      renderAngelLocal(angelState.section);
    }
    announce('Demonstração ativa: ' + (id === 'academia' ? 'AcademiaApp (dados fictícios).' : 'Make Me Angel (preview navegável).'));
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
  var angelState = { section: 'inicio', mode: 'local', embedTimer: null };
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
      desktop: { src: '/assets/showcase/make-me-angel/make-me-angel-01-01-full.webp', w: 1440, h: 810, alt: 'Make Me Angel — página inicial desktop com preços ocultados' },
      mobile: { src: '/assets/showcase/make-me-angel/make-me-angel-01-05-full.webp', w: 780, h: 1688, alt: 'Make Me Angel — página inicial mobile com preços ocultados' },
      caption: 'Seção inicial (revisão 84f9136 · preços ocultados · sem checkout). Troque o formato na barra acima para comparar desktop e mobile.'
    },
    metodo: {
      desktop: { src: '/assets/showcase/make-me-angel/make-me-angel-01-02-full.webp', w: 1440, h: 810, alt: 'Make Me Angel — método de atendimento em desktop' },
      mobile: { src: '/assets/showcase/make-me-angel/make-me-angel-01-05-full.webp', w: 780, h: 1688, alt: 'Make Me Angel — visualização mobile do início e estrutura' },
      caption: 'Método de atendimento apresentado em etapas claras. Captura aprovada sem dados privados de clientes.'
    },
    materiais: {
      desktop: { src: '/assets/showcase/make-me-angel/make-me-angel-01-06-full.webp', w: 780, h: 1688, alt: 'Make Me Angel — materiais do curso em captura mobile' },
      mobile: { src: '/assets/showcase/make-me-angel/make-me-angel-01-06-full.webp', w: 780, h: 1688, alt: 'Make Me Angel — materiais do curso em captura mobile' },
      caption: 'Apresentação dos materiais do curso (captura mobile aprovada).'
    },
    faq: {
      desktop: { src: '/assets/showcase/make-me-angel/make-me-angel-01-07-full.webp', w: 780, h: 1688, alt: 'Make Me Angel — dúvidas frequentes' },
      mobile: { src: '/assets/showcase/make-me-angel/make-me-angel-01-07-full.webp', w: 780, h: 1688, alt: 'Make Me Angel — dúvidas frequentes' },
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

  function unmountAngelLive(message) {
    if (angelState.embedTimer) {
      clearTimeout(angelState.embedTimer);
      angelState.embedTimer = null;
    }
    angelState.mode = 'local';
    angelIframeSlot.innerHTML = '';
    angelLiveWrap.hidden = true;
    angelLocalView.hidden = false;
    angelToggleLive.setAttribute('data-mode', 'local');
    angelToggleLive.textContent = 'Carregar preview ao vivo';
    if (message) announce(message);
  }

  function mountAngelLive() {
    angelState.mode = 'live';
    angelLocalView.hidden = true;
    angelLiveWrap.hidden = false;
    angelToggleLive.setAttribute('data-mode', 'live');
    angelToggleLive.textContent = 'Voltar ao preview local';
    angelLiveStatus.textContent = 'Carregando preview ao vivo externo (' + ANGEL_URL + ')…';

    var iframe = document.createElement('iframe');
    iframe.src = ANGEL_URL;
    iframe.title = 'Preview ao vivo da landing page Make Me Angel';
    iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin');
    iframe.setAttribute('loading', 'lazy');
    iframe.setAttribute('referrerpolicy', 'no-referrer');

    var loaded = false;
    iframe.addEventListener('load', function () {
      loaded = true;
      if (angelState.embedTimer) clearTimeout(angelState.embedTimer);
      angelLiveStatus.textContent = 'Preview ao vivo carregado (incorporação externa sob demanda). Se preferir, use "Voltar ao preview local".';
    });
    iframe.addEventListener('error', function () {
      unmountAngelLive('Não foi possível incorporar o preview externo. Retornado ao fallback local.');
    });

    angelIframeSlot.innerHTML = '';
    angelIframeSlot.appendChild(iframe);

    angelState.embedTimer = setTimeout(function () {
      if (!loaded) {
        unmountAngelLive('Tempo limite ao carregar o preview externo. Retornado ao preview local navegável.');
      }
    }, 8000);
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
      } else {
        unmountAngelLive('');
        setViewport('desktop');
        renderAngelLocal('inicio');
      }
      announce('Demonstração reiniciada para o estado inicial.');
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
      else unmountAngelLive('Preview local reativado.');
    });

    // Hydrate initial AcademiaApp state
    renderStudents();
    renderExercises();
    renderProgress();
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
    countEl.textContent = 'Exibindo ' + shown.length + ' de ' + filtered.length + ' capturas aprovadas';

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
      loadMoreBtn.textContent = 'Carregar mais capturas (' + remaining + ' restantes)';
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
    lbTech.textContent = 'Versão: ' + item.version + ' · Ambiente: ' + item.environment + ' · Privacidade: ' + item.privacyNote;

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
    lbZoom.textContent = 'Ampliar (1:1)';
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
      lbZoom.textContent = zoomed ? 'Ajustar à tela' : 'Ampliar (1:1)';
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

  fetch('/data/showcase-manifest.json')
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (manifest) {
      galleryState.manifest = manifest;
      renderGallery();
    })
    .catch(function (err) {
      countEl.textContent = 'Não foi possível carregar o manifesto da galeria (' + err.message + ').';
    });
})();
