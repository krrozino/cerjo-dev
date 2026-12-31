(function () {
  'use strict';

  var root = document.documentElement;
  var currentLang = 'pt';
  var reduceMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var finePointerQuery = window.matchMedia ? window.matchMedia('(pointer: fine)') : null;
  var motionPaused = false;
  var metaDescEl = document.querySelector('meta[name="description"]');
  var ptMetaDesc = metaDescEl ? metaDescEl.getAttribute('content') : '';

  function setThemeAria() {
    if (!themeToggle) return;
    var isDark = root.getAttribute('data-theme') === 'dark';
    themeToggle.setAttribute('aria-pressed', isDark ? 'true' : 'false');
    if (currentLang === 'en') themeToggle.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    else themeToggle.setAttribute('aria-label', isDark ? 'Ativar tema claro' : 'Ativar tema escuro');
  }
  function setMotionAria() {
    if (!motionToggle) return;
    if (currentLang === 'en') motionToggle.setAttribute('aria-label', motionPaused ? 'Resume decorative animations' : 'Pause decorative animations');
    else motionToggle.setAttribute('aria-label', motionPaused ? 'Retomar animações decorativas' : 'Pausar animações decorativas');
  }
  function setNavAria(open) {
    if (!navToggle) return;
    if (currentLang === 'en') navToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    else navToggle.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
  }

  function isMotionAllowed() {
    return !motionPaused && !(reduceMotionQuery && reduceMotionQuery.matches);
  }

  /* =========================================================================
   * 1. Theme Toggle (Light / Dark) — persisted preference, zero FOUC
   * ========================================================================= */
  var themeToggle = document.getElementById('theme-toggle');
  var metaTheme = document.getElementById('meta-theme-color');

  function applyTheme(theme) {
    var next = theme === 'dark' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    if (metaTheme) metaTheme.setAttribute('content', next === 'dark' ? '#0a1117' : '#f1f4f6');
    setThemeAria();
    try { localStorage.setItem('cerjo-theme', next); } catch (e) {}
    if (typeof window.__cerjoRedrawFields === 'function') window.__cerjoRedrawFields();
  }

  if (themeToggle) {
    applyTheme(root.getAttribute('data-theme') || 'light');
    themeToggle.addEventListener('click', function () {
      var cur = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(cur === 'dark' ? 'light' : 'dark');
    });
  }

  /* =========================================================================
   * 2. Motion Pause Control
   * ========================================================================= */
  var motionToggle = document.getElementById('motion-toggle');
  if (motionToggle) {
    motionToggle.addEventListener('click', function () {
      motionPaused = !motionPaused;
      root.classList.toggle('motion-paused', motionPaused);
      motionToggle.setAttribute('aria-pressed', motionPaused ? 'true' : 'false');
      setMotionAria();
      if (motionPaused) {
        setKineticOffset(0, 0, 0);
      }
      if (typeof window.__cerjoRedrawFields === 'function') window.__cerjoRedrawFields();
    });
  }

  /* =========================================================================
   * 3. Mobile Navigation Drawer
   * ========================================================================= */
  var navToggle = document.getElementById('nav-toggle');
  var siteNav = document.getElementById('site-nav');

  function setNavOpen(open) {
    if (!navToggle || !siteNav) return;
    siteNav.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    setNavAria(open);
  }

  if (navToggle && siteNav) {
    navToggle.addEventListener('click', function () {
      setNavOpen(!siteNav.classList.contains('is-open'));
    });
    siteNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        setNavOpen(false);
      });
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && siteNav.classList.contains('is-open')) {
        setNavOpen(false);
        navToggle.focus();
      }
    });
  }

  /* =========================================================================
   * 4. Active Nav Indicator (ScrollSpy) + Scroll Progress Bar
   * ========================================================================= */
  var siteHeader = document.getElementById('site-header');
  var progressBar = document.getElementById('scroll-progress-bar');
  var navIndicator = document.getElementById('nav-indicator');
  var navLinks = siteNav ? Array.prototype.slice.call(siteNav.querySelectorAll('a[data-nav-section]')) : [];
  var sectionIds = navLinks.map(function (a) { return a.getAttribute('data-nav-section'); });
  var sections = sectionIds.map(function (id) { return document.getElementById(id); }).filter(Boolean);
  var activeSectionId = null;

  function moveNavIndicator(link) {
    if (!navIndicator || !siteNav) return;
    if (!link || window.innerWidth <= 860 || link.classList.contains('nav-cta')) {
      navIndicator.classList.remove('is-visible');
      return;
    }
    var left = link.offsetLeft;
    var width = link.offsetWidth;
    navIndicator.style.width = width + 'px';
    navIndicator.style.transform = 'translate3d(' + left + 'px, -50%, 0)';
    navIndicator.classList.add('is-visible');
  }

  function setActiveSection(id) {
    if (activeSectionId === id) return;
    activeSectionId = id;
    var activeLink = null;
    navLinks.forEach(function (a) {
      var match = a.getAttribute('data-nav-section') === id;
      if (match) {
        a.setAttribute('aria-current', 'location');
        activeLink = a;
      } else {
        a.removeAttribute('aria-current');
      }
    });
    moveNavIndicator(activeLink);
  }

  if (sections.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    }, { rootMargin: '-28% 0px -58% 0px', threshold: 0 });
    sections.forEach(function (s) { io.observe(s); });
  }

  function updateScrollUI() {
    var y = window.scrollY || 0;
    if (siteHeader) siteHeader.classList.toggle('is-scrolled', y > 16);
    if (progressBar) {
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var ratio = Math.min(1, Math.max(0, y / max));
      progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }
    if (y < 140) {
      setActiveSection(null);
    } else if (window.innerHeight + y >= document.documentElement.scrollHeight - 40) {
      setActiveSection('contato');
    }
  }
  window.addEventListener('scroll', updateScrollUI, { passive: true });
  window.addEventListener('resize', function () {
    var activeLink = siteNav ? siteNav.querySelector('a[aria-current="location"]') : null;
    moveNavIndicator(activeLink);
    updateScrollUI();
  }, { passive: true });
  updateScrollUI();

  /* =========================================================================
   * 5. Kinetic Typography (controlled split layers converging on focus/hover)
   * ========================================================================= */
  var ktAnchor = document.getElementById('kt-anchor');
  var heroSection = document.getElementById('inicio');

  function setKineticOffset(x, y, o) {
    if (!ktAnchor) return;
    ktAnchor.style.setProperty('--kt-x', x.toFixed(2) + 'px');
    ktAnchor.style.setProperty('--kt-y', y.toFixed(2) + 'px');
    ktAnchor.style.setProperty('--kt-o', o.toFixed(2));
  }

  if (ktAnchor && heroSection) {
    var convergeTargets = heroSection.querySelectorAll('#hero-title, [data-converge-target]');
    convergeTargets.forEach(function (el) {
      el.addEventListener('mouseenter', function () { setKineticOffset(0, 0, 0); });
      el.addEventListener('focus', function () { setKineticOffset(0, 0, 0); });
    });

    heroSection.addEventListener('pointermove', function (ev) {
      if (!isMotionAllowed() || (finePointerQuery && !finePointerQuery.matches)) return;
      var rect = ktAnchor.getBoundingClientRect();
      var cx = rect.left + rect.width / 2;
      var cy = rect.top + rect.height / 2;
      var dx = ev.clientX - cx;
      var dy = ev.clientY - cy;
      var dist = Math.hypot(dx, dy);
      if (dist < 110) {
        setKineticOffset(0, 0, 0);
        return;
      }
      var nx = Math.max(-1, Math.min(1, dx / 420));
      var ny = Math.max(-1, Math.min(1, dy / 260));
      var strength = Math.min(1, (dist - 110) / 360);
      setKineticOffset(nx * 4.5 * strength, ny * 2.2 * strength, 0.38 * strength);
    }, { passive: true });

    heroSection.addEventListener('pointerleave', function () {
      setKineticOffset(0, 0, 0);
    });
  }

  /* =========================================================================
   * 6. Blueprint Coordinate Field Canvas (zero continuous CPU idle loop!)
   * ========================================================================= */
  var activeFields = [];
  window.__cerjoRafCount = 0;

  function initBlueprintField(canvasId, sectionEl, isDarkStage) {
    var canvas = document.getElementById(canvasId);
    if (!canvas || !sectionEl || !canvas.getContext) return;
    if (finePointerQuery && !finePointerQuery.matches) return;

    var ctx = canvas.getContext('2d');
    var width = 0;
    var height = 0;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var spacing = 36;
    var targetX = -9999;
    var targetY = -9999;
    var curX = -9999;
    var curY = -9999;
    var active = false;
    var visible = true;
    var rafId = null;

    function resize() {
      var r = sectionEl.getBoundingClientRect();
      width = Math.max(1, Math.round(r.width));
      height = Math.max(1, Math.round(r.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      var dark = isDarkStage || root.getAttribute('data-theme') === 'dark';
      var baseDot = dark ? 'rgba(111, 195, 247, 0.14)' : 'rgba(18, 32, 43, 0.10)';
      var signalHex = dark ? '111, 195, 247' : '11, 90, 138';
      var riverHex = dark ? '92, 209, 190' : '23, 92, 83';
      var radius = 175;
      var radiusSq = radius * radius;

      var hasPointer = active && curX > -500 && curY > -500 && isMotionAllowed();
      if (hasPointer) {
        var g = ctx.createRadialGradient(curX, curY, 6, curX, curY, radius + 30);
        g.addColorStop(0, 'rgba(' + signalHex + ', ' + (dark ? '0.13' : '0.09') + ')');
        g.addColorStop(1, 'rgba(' + signalHex + ', 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      }

      for (var y = spacing / 2; y < height; y += spacing) {
        for (var x = spacing / 2; x < width; x += spacing) {
          var drawX = x;
          var drawY = y;
          var size = 1.25;
          var color = baseDot;
          var drawCross = false;

          if (hasPointer) {
            var dx = x - curX;
            var dy = y - curY;
            var dSq = dx * dx + dy * dy;
            if (dSq < radiusSq) {
              var dist = Math.sqrt(dSq) || 1;
              var t = 1 - dist / radius;
              var push = t * t * 9;
              drawX += (dx / dist) * push;
              drawY += (dy / dist) * push;
              size = 1.25 + t * 1.45;
              color = t > 0.58
                ? 'rgba(' + riverHex + ', ' + (0.28 + t * 0.42).toFixed(2) + ')'
                : 'rgba(' + signalHex + ', ' + (0.18 + t * 0.45).toFixed(2) + ')';
              drawCross = t > 0.62;
            }
          }

          if (drawCross) {
            ctx.strokeStyle = color;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(drawX - 4, drawY);
            ctx.lineTo(drawX + 4, drawY);
            ctx.moveTo(drawX, drawY - 4);
            ctx.lineTo(drawX, drawY + 4);
            ctx.stroke();
          } else {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(drawX, drawY, size, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }

    function step() {
      rafId = null;
      if (!visible || document.hidden || !isMotionAllowed()) return;
      window.__cerjoRafCount += 1;

      var dx = targetX - curX;
      var dy = targetY - curY;
      curX += dx * 0.28;
      curY += dy * 0.28;
      draw();

      // Stop completely once settled (zero idle CPU!)
      if (Math.abs(dx) > 0.2 || Math.abs(dy) > 0.2) {
        rafId = requestAnimationFrame(step);
      }
    }

    function schedule() {
      if (rafId !== null || !visible || document.hidden || !isMotionAllowed()) return;
      rafId = requestAnimationFrame(step);
    }

    sectionEl.addEventListener('pointermove', function (ev) {
      if (!isMotionAllowed()) return;
      var r = sectionEl.getBoundingClientRect();
      targetX = ev.clientX - r.left;
      targetY = ev.clientY - r.top;
      if (!active) {
        curX = targetX;
        curY = targetY;
        active = true;
      }
      schedule();
    }, { passive: true });

    sectionEl.addEventListener('pointerleave', function () {
      active = false;
      targetX = -9999;
      targetY = -9999;
      curX = -9999;
      curY = -9999;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      draw();
    });

    if ('IntersectionObserver' in window) {
      var fio = new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        if (!visible && rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }, { threshold: 0.02 });
      fio.observe(sectionEl);
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden && rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    });

    window.addEventListener('resize', resize, { passive: true });
    resize();
    activeFields.push({ draw: draw });
  }

  root.classList.add('has-canvas');
  initBlueprintField('hero-field', document.getElementById('inicio'), false);
  initBlueprintField('contact-field', document.getElementById('contato'), true);
  window.__cerjoRedrawFields = function () {
    activeFields.forEach(function (f) { f.draw(); });
  };

  /* =========================================================================
   * 7. Contextual Section Reveals (subtle, non-blocking)
   * ========================================================================= */
  var revealSections = Array.prototype.slice.call(document.querySelectorAll('.reveal-section'));
  if (revealSections.length && 'IntersectionObserver' in window && isMotionAllowed()) {
    revealSections.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top > window.innerHeight) el.classList.add('is-pending');
    });
    var rio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.remove('is-pending');
          rio.unobserve(e.target);
        }
      });
    }, { threshold: 0.06 });
    revealSections.forEach(function (el) { rio.observe(el); });
  }

  /* =========================================================================
   * 8. Classified Project Catalog Filters (5 Areas × 4 Stages = 15 Projects)
   * ========================================================================= */
  var areaBtns = Array.prototype.slice.call(document.querySelectorAll('[data-area-filter]'));
  var stageBtns = Array.prototype.slice.call(document.querySelectorAll('[data-stage-filter]'));
  var catalogCards = Array.prototype.slice.call(document.querySelectorAll('#catalog-grid .catalog-card'));
  var catalogCount = document.getElementById('catalog-count');
  var catalogEmpty = document.getElementById('catalog-empty');
  var catalogReset = document.getElementById('catalog-reset');
  var currentArea = 'all';
  var currentStage = 'all';

  var catalogGrid = document.getElementById('catalog-grid');
  var sortBtns = Array.prototype.slice.call(document.querySelectorAll('[data-sort-mode]'));
  var currentSort = 'area';

  function updateCatalog() {
    var sorted = catalogCards.slice().sort(function (a, b) {
      if (currentSort === 'desc') return (b.getAttribute('data-date') || '').localeCompare(a.getAttribute('data-date') || '');
      if (currentSort === 'asc') return (a.getAttribute('data-date') || '').localeCompare(b.getAttribute('data-date') || '');
      return Number(a.getAttribute('data-order') || 0) - Number(b.getAttribute('data-order') || 0);
    });
    if (catalogGrid) {
      sorted.forEach(function (card) { catalogGrid.appendChild(card); });
    }
    var shown = 0;
    catalogCards.forEach(function (card) {
      var areaOk = currentArea === 'all' || card.getAttribute('data-area') === currentArea;
      var stageOk = currentStage === 'all' || card.getAttribute('data-stage') === currentStage;
      var show = areaOk && stageOk;
      card.hidden = !show;
      if (show) shown += 1;
    });
    if (catalogCount) {
      catalogCount.textContent = currentLang === 'en'
        ? 'Showing ' + shown + ' of ' + catalogCards.length + ' projects'
        : 'Exibindo ' + shown + ' de ' + catalogCards.length + ' projetos';
    }
    if (catalogEmpty) catalogEmpty.hidden = shown > 0;
  }

  sortBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      currentSort = btn.getAttribute('data-sort-mode');
      sortBtns.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      updateCatalog();
    });
  });

  areaBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      currentArea = btn.getAttribute('data-area-filter');
      areaBtns.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      updateCatalog();
    });
  });

  stageBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      currentStage = btn.getAttribute('data-stage-filter');
      stageBtns.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      updateCatalog();
    });
  });

  if (catalogReset) {
    catalogReset.addEventListener('click', function () {
      currentArea = 'all';
      currentStage = 'all';
      areaBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-area-filter') === 'all' ? 'true' : 'false'); });
      stageBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-stage-filter') === 'all' ? 'true' : 'false'); });
      updateCatalog();
    });
  }

  /* =========================================================================
   * 9. Workbench Interactive Showcase (AcademiaApp — zero-timeout sync)
   * ========================================================================= */
  var app = document.getElementById('wb-app');
  var wbData = {
    treinador: {
      label: 'Fluxo do treinador',
      shortLabel: 'Painel',
      tabId: 'tab-treinador',
      bridgeText: 'O que o treinador monta na web fica disponível na ficha do aluno no aplicativo, respeitando regras de acesso no Firestore.',
      bridgeTarget: 'aluno',
      bridgeButton: 'Ver a visão do aluno',
      screens: [
        {
          id: 'fichas',
          title: 'Fichas padrão por divisão',
          hint: 'Montagem de rotinas A, B e C',
          src: '/assets/academiaapp/treinador-fichas.webp',
          width: 1280,
          height: 860,
          phone: false,
          alt: 'Editor de templates de treino do AcademiaApp com banco de exercícios e área de montagem por divisão',
          body: 'O treinador pesquisa movimentos no banco de exercícios e monta divisões (Treino A, B, C) por clique ou arraste, antes de vincular a ficha aos alunos.',
          tech: 'Detalhe técnico: separação entre catálogo de exercícios, templates reutilizáveis e prescrição individual com testes de domínio e regras de segurança (Security Rules).'
        },
        {
          id: 'painel',
          title: 'Painel geral',
          hint: 'Alertas de ausência e atividade',
          src: '/assets/academiaapp/treinador-painel.webp',
          width: 1280,
          height: 960,
          phone: false,
          alt: 'Painel web do treinador no AcademiaApp (demo autêntica Academia Horizonte) exibindo resumo de 12 alunos, 12 exercícios, 6 templates e treinos recentes fictícios',
          body: 'Centraliza alunos sem registro recente, atalhos para criar fichas e o acompanhamento dos treinos concluídos pelo aplicativo móvel.',
          tech: 'Detalhe técnico: painel em Next.js integrado às coleções do Firestore com atualização conforme os treinos registrados.'
        },
        {
          id: 'exercicios',
          title: 'Banco de exercícios',
          hint: 'Catálogo pesquisável por grupo',
          src: '/assets/academiaapp/treinador-exercicios.webp',
          width: 1280,
          height: 860,
          phone: false,
          alt: 'Banco de exercícios do treinador com campo de busca, filtros por grupo muscular e cartões descritivos',
          body: 'Permite buscar movimentos por nome ou grupo muscular e cadastrar exercícios personalizados com descrições próprias da metodologia da academia.',
          tech: 'Detalhe técnico: filtragem direta por categoria muscular e suporte a edição ou remoção de registros customizados.'
        },
        {
          id: 'alunos',
          title: 'Gestão de alunos',
          hint: 'Planos, matrícula e status no app',
          src: '/assets/academiaapp/treinador-alunos.webp',
          width: 1280,
          height: 800,
          phone: false,
          alt: 'Tabela de gestão de alunos com dados fictícios, exibindo plano, validade, matrícula e status de conta criada',
          body: 'Mostra validade do plano, situação da matrícula e confirmação de conta criada pelo próprio aluno no primeiro acesso.',
          tech: 'Detalhe técnico: dados 100% fictícios no build demonstrativo; em produção, o controle de acesso separa permissões de treinador e aluno via Security Rules.'
        },
        {
          id: 'acoes',
          title: 'Ações administrativas',
          hint: 'Atribuição, cargas e métricas',
          src: '/assets/academiaapp/treinador-acoes.webp',
          width: 1280,
          height: 800,
          phone: false,
          alt: 'Modal de atribuição de ficha aberto sobre a tabela de alunos no painel original do treinador (dados fictícios)',
          body: 'Reúne em linha os atalhos para vincular uma ficha pronta, ajustar cargas individuais e abrir o histórico de métricas e avaliações.',
          tech: 'Detalhe técnico: ações contextualizadas por aluno evitam telas intermediárias redundantes no uso diário da academia.'
        }
      ]
    },
    aluno: {
      label: 'Fluxo do aluno',
      shortLabel: 'App',
      tabId: 'tab-aluno',
      bridgeText: 'As cargas, medições e sessões registradas no celular alimentam o acompanhamento do treinador no painel web.',
      bridgeTarget: 'treinador',
      bridgeButton: 'Voltar para a visão do treinador',
      screens: [
        {
          id: 'plano',
          title: 'Plano de treino ativo',
          hint: 'Acesso rápido às divisões do dia',
          src: '/assets/academiaapp/aluno-plano-de-treino.webp',
          width: 430,
          height: 900,
          phone: true,
          alt: 'Tela inicial do aplicativo móvel do aluno com resumo das divisões e botão para acessar a ficha de treinos',
          body: 'Apresenta de forma direta o planejamento ativo, a quantidade de divisões (Treino A, B e C) e um único toque para iniciar a ficha.',
          tech: 'Detalhe técnico: aplicativo em React Native e Expo voltado ao registro contínuo de cargas e progressão durante o treino.'
        },
        {
          id: 'recordes',
          title: 'Mural de recordes pessoais',
          hint: 'Cargas máximas e repetições',
          src: '/assets/academiaapp/aluno-recordes.webp',
          width: 430,
          height: 900,
          phone: true,
          alt: 'Mural de recordes pessoais do aluno exibindo exercícios, cargas máximas, repetições e datas registradas',
          body: 'Consolida a maior carga levantada e o número de repetições por exercício, mostrando a data em que cada marca foi alcançada.',
          tech: 'Detalhe técnico: histórico derivado diretamente das séries registradas pelo próprio usuário, sem lançamento manual duplicado.'
        },
        {
          id: 'conquistas',
          title: 'Conquistas e marcos',
          hint: 'Progresso ligado ao uso real',
          src: '/assets/academiaapp/aluno-conquistas.webp',
          width: 430,
          height: 900,
          phone: true,
          alt: 'Tela de conquistas do aluno com medalhas desbloqueadas e metas de carga em andamento',
          body: 'Transforma marcos concretos de treino (como o primeiro registro de carga ou superar 50 kg) em indicadores claros de consistência.',
          tech: 'Detalhe técnico: regras de desbloqueio calculadas com base nos registros de treino e testadas em domínio isolado.'
        },
        {
          id: 'evolucao',
          title: 'Evolução física',
          hint: 'Peso e histórico de medições',
          src: '/assets/academiaapp/aluno-evolucao.webp',
          width: 430,
          height: 900,
          phone: true,
          alt: 'Tela de evolução física com campo de registro de peso, gráfico interativo react-native-gifted-charts e histórico de medições fictícias',
          body: 'Permite registrar o peso do dia e alternar entre acompanhamento físico, fotos e evolução de cargas no mesmo lugar.',
          tech: 'Detalhe técnico: gráfico real renderizado via react-native-gifted-charts a partir de avaliações fictícias em memória.'
        }
      ]
    }
  };

  var wbApi = null;

  if (app) {
    var tabs = Array.prototype.slice.call(app.querySelectorAll('[role="tab"]'));
    var sidebarLabel = document.getElementById('wb-sidebar-label');
    var screensContainer = document.getElementById('wb-screens');
    var bridgeText = document.getElementById('wb-bridge-text');
    var bridgeBtn = document.getElementById('wb-bridge-btn');
    var prevBtn = document.getElementById('wb-prev');
    var nextBtn = document.getElementById('wb-next');
    var stage = document.getElementById('wb-stage');
    var canvas = document.getElementById('wb-canvas');
    var image = document.getElementById('wb-image');
    var stepEl = document.getElementById('wb-step');
    var titleEl = document.getElementById('wb-caption-title');
    var bodyEl = document.getElementById('wb-caption-body');
    var techEl = document.getElementById('wb-caption-tech');

    var currentRole = 'treinador';
    var currentIndex = 0;
    var renderSeq = 0;

    function renderScreen(screen, index, focusButton) {
      var group = wbData[currentRole];
      var total = group.screens.length;
      renderSeq += 1;

      canvas.classList.toggle('wb-canvas--phone', screen.phone);
      stage.setAttribute('data-role', currentRole);
      stage.setAttribute('data-screen-id', screen.id);
      stage.setAttribute('data-render-seq', String(renderSeq));

      image.setAttribute('data-screen-id', screen.id);
      if (image.getAttribute('src') !== screen.src) image.setAttribute('src', screen.src);
      image.width = screen.width;
      image.height = screen.height;
      image.alt = screen.alt;

      if (isMotionAllowed()) {
        image.classList.remove('is-swapping');
        void image.offsetWidth;
        image.classList.add('is-swapping');
      }

      stepEl.textContent = (currentLang === 'en' ? 'Screen ' : 'Tela ') + (index + 1) + (currentLang === 'en' ? ' of ' : ' de ') + total + ' · ' + group.shortLabel;
      titleEl.textContent = screen.title;
      bodyEl.textContent = screen.body;
      techEl.textContent = screen.tech;

      var buttons = screensContainer.querySelectorAll('.wb-screen-btn');
      for (var i = 0; i < buttons.length; i++) {
        var isCurrent = i === index;
        buttons[i].setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
        if (isCurrent && focusButton) buttons[i].focus();
      }
    }

    function stepBy(delta) {
      var group = wbData[currentRole];
      var total = group.screens.length;
      currentIndex = (currentIndex + delta + total) % total;
      renderScreen(group.screens[currentIndex], currentIndex, false);
    }

    function bindScreenButtons() {
      var buttons = Array.prototype.slice.call(screensContainer.querySelectorAll('.wb-screen-btn'));
      var group = wbData[currentRole];
      buttons.forEach(function (btn, idx) {
        btn.addEventListener('click', function () {
          currentIndex = idx;
          renderScreen(group.screens[idx], idx, false);
        });
        btn.addEventListener('keydown', function (event) {
          var total = group.screens.length;
          var nextIdx = idx;
          if (event.key === 'ArrowDown' || event.key === 'ArrowRight') nextIdx = (idx + 1) % total;
          else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') nextIdx = (idx - 1 + total) % total;
          else if (event.key === 'Home') nextIdx = 0;
          else if (event.key === 'End') nextIdx = total - 1;
          else return;
          event.preventDefault();
          currentIndex = nextIdx;
          renderScreen(group.screens[nextIdx], nextIdx, true);
        });
      });
    }

    function renderRole(role, focusTab, reuseExistingButtons) {
      var group = wbData[role];
      if (!group) return;
      currentRole = role;
      currentIndex = 0;

      tabs.forEach(function (tab) {
        var selected = tab.getAttribute('data-role') === role;
        tab.setAttribute('aria-selected', selected ? 'true' : 'false');
        tab.setAttribute('tabindex', selected ? '0' : '-1');
        if (selected && focusTab) tab.focus();
      });

      stage.setAttribute('aria-labelledby', group.tabId);
      sidebarLabel.textContent = group.label;
      bridgeText.textContent = group.bridgeText;
      bridgeBtn.textContent = group.bridgeButton;
      bridgeBtn.setAttribute('data-target', group.bridgeTarget);

      var existing = screensContainer.querySelectorAll('.wb-screen-btn');
      if (reuseExistingButtons && existing.length === group.screens.length) {
        bindScreenButtons();
      } else {
        screensContainer.innerHTML = '';
        group.screens.forEach(function (screen, idx) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'wb-screen-btn';
          btn.setAttribute('data-screen-index', String(idx));
          btn.setAttribute('aria-pressed', idx === 0 ? 'true' : 'false');
          var t = document.createElement('span');
          t.className = 'wb-screen-title';
          t.textContent = screen.title;
          var h = document.createElement('span');
          h.className = 'wb-screen-hint';
          h.textContent = screen.hint;
          btn.appendChild(t);
          btn.appendChild(h);
          screensContainer.appendChild(btn);
        });
        bindScreenButtons();
      }

      renderScreen(group.screens[0], 0, false);
    }

    tabs.forEach(function (tab, idx) {
      tab.addEventListener('click', function () {
        renderRole(tab.getAttribute('data-role'), false, false);
      });
      tab.addEventListener('keydown', function (event) {
        var nextIdx = idx;
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') nextIdx = (idx + 1) % tabs.length;
        else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (event.key === 'Home') nextIdx = 0;
        else if (event.key === 'End') nextIdx = tabs.length - 1;
        else return;
        event.preventDefault();
        renderRole(tabs[nextIdx].getAttribute('data-role'), true, false);
      });
    });

    if (prevBtn) prevBtn.addEventListener('click', function () { stepBy(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { stepBy(1); });
    bridgeBtn.addEventListener('click', function () {
      var target = bridgeBtn.getAttribute('data-target');
      if (target) renderRole(target, true, false);
    });

    renderRole('treinador', false, true);

    wbApi = {
      refreshLang: function () {
        var idx = currentIndex;
        renderRole(currentRole, false, false);
        if (idx > 0 && wbData[currentRole].screens[idx]) {
          currentIndex = idx;
          renderScreen(wbData[currentRole].screens[idx], idx, false);
        }
      }
    };
  }

  /* =========================================================================
   * 10. Client-side Language Switcher (PT-BR default / EN evaluation)
   * ========================================================================= */
  var I18N_EN = {
    'skip': 'Skip to content',
    'nav.projects': 'Projects',
    'nav.showcase': 'Showcase',
    'nav.about': 'About',
    'nav.experience': 'Experience',
    'nav.articles': 'Articles',
    'nav.contact': 'Contact',
    'hero.identity': 'Sérgio Izaque · Santo Antônio de Pádua — RJ',
    'hero.titleLead': 'Software built to solve',
    'hero.titleAnchor': 'real routines.',
    'hero.lead': 'I build web systems, mobile apps, and automation tools grounded in real problems — from daily gym operations to flood research along the Pomba River.',
    'hero.ctaProjects': 'Explore projects',
    'hero.ctaShowcase': 'Open Showcase',
    'hero.scopeEduLabel': 'Education',
    'hero.scopeEduVal': 'B.Ed. in Computing, UFF',
    'hero.scopeAreasLabel': 'Focus areas',
    'hero.scopeAreasVal': 'Commercial, research, automation, creative & education',
    'hero.deviceLabel': 'Trainer web dashboard',
    'hero.evidenceCaption': '<strong>AcademiaApp in evolution.</strong> Captures of the original interfaces (Next.js and React Native / Expo) running in an isolated demo build with 100% fictional data.',
    'wb.kicker': 'Featured interactive sample',
    'wb.title': 'AcademiaApp: two workflows connected by one product',
    'wb.intro': 'Trainers organize exercises, workout templates, and attendance on the web. On mobile, students run workouts, log loads, and track personal records. Switch views below to inspect real captures with zero external calls.',
    'wb.status': 'Active product in evolution',
    'wb.cta': 'Open case study',
    'wb.roleTrainer': 'Trainer view',
    'wb.roleTrainerSub': 'Next.js web dashboard',
    'wb.roleStudent': 'Student view',
    'wb.roleStudentSub': 'React Native & Expo app',
    'wb.bridgeLabel': 'How both sides connect',
    'wb.prev': 'Previous',
    'wb.next': 'Next',
    'wb.disclaimer': 'Captures from the authentic demo environment (static builds of the original web-trainer and mobile-student UIs) running on 100% fictional in-memory data — no real clients, no redaction blocks, no production services.',
    'proj.kicker': 'Portfolio architecture · 18 initiatives',
    'proj.title': 'Projects by audience and real maturity stage',
    'proj.desc': 'Every project appears once, classified by the audience it serves and its verifiable stage — never mixing production, experimental research, and future proposals.',
    'area.comercial.short': 'Commercial',
    'area.pesquisa.short': 'Research & innovation',
    'area.engenharia.short': 'Engineering & automation',
    'area.criativos.short': 'Creative & personal',
    'area.educacao.short': 'Education & knowledge',
    'area.all': 'All areas (18)',
    'area.comercial': 'Commercial (7)',
    'area.pesquisa': 'Research & innovation (2)',
    'area.engenharia': 'Engineering & automation (3)',
    'area.criativos': 'Creative & personal (3)',
    'area.educacao': 'Education & knowledge (3)',
    'stage.all': 'All stages',
    'stage.producao': 'In production (9)',
    'stage.experimental': 'Experimental (2)',
    'stage.desenvolvimento': 'In development (5)',
    'stage.futuro': 'Future proposals (2)',
    'sort.label': 'Order:',
    'sort.area': 'By area',
    'sort.newest': 'Newest first',
    'sort.oldest': 'Oldest first',
    'stage.badge.producao': 'In production',
    'stage.badge.experimental': 'Experimental',
    'stage.badge.desenvolvimento': 'In development',
    'stage.badge.conceitual': 'Proposal / concept',
    'stage.badge.futuro': 'Future proposal',
    'stage.badge.interno': 'Internal product · v1.0.1',
    'stage.badge.internoDev': 'Internal · v0.1.0',
    'card.academia.desc': 'Web/mobile platform for workout prescription and execution (trainer + student), with domain tests and Security Rules. Private repository.',
    'card.alquimia.desc': 'Production web/PWA app (Next.js and Firebase) with authenticated access, published schedule, and admin panel. No client or user data exposed.',
    'card.maes.desc': 'Client landing page bringing together initiative overview, digital materials, and social links in HTML, CSS, and JS.',
    'card.angel.desc': 'Presentation and professional education landing page (published preview; pricing hidden in Showcase captures).',
    'card.nutri.desc': 'Continuous nutrition follow-up with check-ins, journeys, records, and attention queue. In validation; private repository.',
    'card.elodo.desc': 'Multi-school martial arts platform in development (React, TypeScript, Vite, Tailwind 4, and local Supabase). Multi-tenant foundation and local auth implemented; RLS and production pending.',
    'card.vertice.desc': 'Concept interface study and landing page for a premium gym (React, TypeScript, and Vite).',
    'card.flood.desc': 'Academic visualization of official SGB flood extents (3.00–5.50 m) on the Pomba River. Experimental project in development; fictional simulation data, not an official forecast.',
    'card.motion.desc': 'Experimental Python research (MediaPipe Pose Landmarker and OpenCV) for offline sports movement analysis. Private repository.',
    'card.cc.desc': 'Private multi-provider observability hub, AI account tracking, hybrid CI, Windows agent, and fail-closed remote ops (Next.js, Drizzle/Vercel Blob). Evolved from DevBoard.',
    'card.winlab.desc': 'Local-first PowerShell package generator for shared Windows workstations with preflight, SHA-256 manifest, and rollback (MVP 0.9.4 RC pilot).',
    'card.media.desc': 'Internal tool in development for programmatic video research and local technical PoCs (FFmpeg, HyperFrames, Remotion). Not a consolidated commercial product.',
    'card.steel.desc': 'Local-first PWA in production (Next.js, IndexedDB v3, optional Firebase Spark sync) with schedule, finance, project workshop, habits, and AES-256-GCM encrypted backups.',
    'card.rpg.desc': 'Personal tabletop RPG platform (release 4.20+/4.21.1) with sheets, campaigns, and tactical map (React, Firebase, PixiJS). Private repository.',
    'card.injorn.desc': 'Public interactive fantasy universe experience built with Next.js and TypeScript, separating public and private game-master content.',
    'card.tkd.desc': 'Independent encyclopedia and static public library (v0.3.0) with searchable techniques, body atlas, and study cards.',
    'card.stagetrack.desc': 'Web system (Next.js, Supabase Auth, PostgreSQL/RLS) for mandatory academic internship logs and supervision.',
    'card.edugrid.desc': 'Collaborative academic initiative for school schedule optimization in Sprint 0 (architecture and constraint modeling).',
    'link.case': 'Case study',
    'link.demo': 'Demo',
    'link.site': 'Site',
    'link.previewSc': 'Showcase preview',
    'link.seeDemo': 'View demo',
    'link.synthDemo': 'Synthetic demo',
    'link.mockDemo': 'Mock demo',
    'link.openApp': 'Open app',
    'link.demoSc': 'Demo in Showcase',
    'note.privateRepo': 'Private repository',
    'note.internalPrivate': 'Internal use · private repo',
    'note.internalExp': 'Internal / local research',
    'note.archivedPreview': 'Archived preview · concept study',
    'proj.maes.desc': 'Landing page built to present a client initiative and gather digital products, materials, and social links in one fast, responsive address.',
    'proj.openCase': 'Open case study',
    'proj.flood.plate': 'Experimental geoinformation',
    'proj.flood.desc': 'Experimental academic platform to visualize official Pomba River flood extents and study monitoring and forecasting. Synthetic data only in Showcase; not an official forecast.',
    'proj.flood.cta': 'Explore research',
    'proj.winlab.plate': 'Editorial illustration · automation',
    'proj.winlab.desc': 'Local-first tool to prepare shared Windows workstations with usage policies, automated checks, and safe rollback mechanisms (MVP 0.9.4 RC pilot).',
    'proj.winlab.cta': 'Explore tool',
    'catalog.title': 'Complete classified index',
    'catalog.sub': 'Filter by audience/area or maturity stage. Each of the 18 initiatives has a single classification.',
    'catalog.empty': 'No project matches this combination of area and stage.',
    'catalog.reset': 'Show all 18 projects',
    'sc.kicker': 'Gallery and interactive demos',
    'sc.title': 'Explore Cerjo Showcase',
    'sc.desc': 'Browse 43 curated desktop, tablet, and mobile captures (content-hashed SHA-256 URLs) and six isolated interactive demos running on fictional data.',
    'sc.ctaDemos': 'Try demos',
    'sc.ctaGallery': 'Open gallery',
    'arch.title': 'Classification criteria and transparency',
    'arch.sub': 'How production products, prototypes, research, and future proposals are distinguished',
    'arch.prod.desc': 'Published projects used in real context, delivered to clients, implemented internal products, or active personal/public libraries.',
    'arch.prod.count': '9 initiatives',
    'arch.exp.desc': 'Academic research and proofs of concept with explicit methodological limits and no operational guarantee.',
    'arch.exp.count': '2 initiatives',
    'arch.dev.desc': 'Systems in validation, local multi-tenant foundation, internal research tooling, or pilot candidates.',
    'arch.dev.count': '5 initiatives',
    'arch.fut.desc': 'Concept studies or collaborative Sprint 0 initiatives not yet delivered as operational software.',
    'arch.fut.count': '2 initiatives',
    'arch.note': 'The former <strong>DevBoard</strong> evolved into the private internal product <strong>Cerjo Control Center</strong> (v1.0.1). Private repositories are listed without internal metrics or credentials. Other public contributions are on <a href="https://github.com/krrozino" target="_blank" rel="noopener noreferrer">GitHub</a>.',
    'exp.kicker': 'Experience & credibility',
    'exp.title': 'Professional experience',
    'exp.desc': 'Formal work in technology education and independent software development. Explore the full timeline, education, awards, and skills at /sobre.',
    'exp.mPeriod': 'Feb 2026 — present',
    'exp.cPeriod': 'Aug 2026 — present',
    'exp.t1.tag': 'Independent',
    'exp.t1.title': 'Software / Web Developer — cerjo.dev',
    'exp.t1.desc': 'Web and mobile applications, commercial solutions, requirements gathering, authentication, databases, integrations, automation, testing, version control, deployment, and maintenance.',
    'exp.tMicro.tag': 'Education',
    'exp.tMicro.title': 'Technology Educator & IT Intern — Microlins',
    'exp.tMicro.desc': 'First formal role in Santo Antônio de Pádua/RJ (started Feb 23, 2026): hands-on IT teaching, workshops, lab support, pedagogical routines, Excel/Google Sheets, and programming/AI support.',
    'bridge.kicker': 'Education & honors',
    'bridge.text': '<strong>UFF — INFES</strong> (B.Ed. in Computing, 2023 — in progress) · <strong>FAETEC</strong> (IT Technician, 2022–2023) · <strong>OBA</strong> (4 medals), <strong>MOBFOG</strong> (2 medals), <strong>ONLENT</strong> (1st place), and <strong>Youth Councilor</strong>.',
    'bridge.ctaAbout': 'Full trajectory (/sobre)',
    'bridge.ctaCv': 'Resume PT (PDF)',
    'bridge.ctaEn': 'Resume EN (PDF)',
    'edu.kicker': 'Academic background',
    'edu.title': 'Grounded in computing, education, and applied engineering',
    'edu.status': 'In progress',
    'edu.degree': 'Licenciatura in Computing (B.Ed.)',
    'edu.org': 'Fluminense Federal University (UFF)',
    'edu.desc': 'Training focused on computer science, teaching practices, and applied research — guiding both technical architecture and interface clarity.',
    'edu.aboutTitle': 'Engineering guided by everyday use',
    'edu.aboutP1': 'My interest in software started from concrete situations: a slow routine, an idea needing structure, or an academic question clarified by building a tool.',
    'edu.aboutP2': 'I give equal weight to the interface people see and the structure behind it: data modeling, access rules, automated tests, and maintainability.',
    'cap.web.title': 'Websites & landing pages',
    'cap.web.desc': 'Fast, responsive, low-maintenance pages for businesses and independent initiatives.',
    'cap.apps.title': 'Systems & mobile apps',
    'cap.apps.desc': 'Web and mobile applications managing routines, records, and role-based workflows.',
    'cap.auto.title': 'Automation & improvements',
    'cap.auto.desc': 'PowerShell scripts, validations, security rules, and tests that prevent operational drift.',
    'cap.stack.title': 'Core technologies',
    'art.kicker': 'Documentation & technical output',
    'art.title': 'Articles, case studies, and academic record',
    'art.desc': 'Only real, verifiable publications and documentation appear here — no invented blog posts or metrics.',
    'art.doi.desc': 'Academic release registered with methodology documentation, official SGB sources, and temporal validation protocol.',
    'art.method': 'Methodology',
    'art.validation': 'Validation',
    'art.cases.tag': 'Case studies',
    'art.cases.title': 'Technical documentation on cerjo.dev',
    'art.cases.desc': 'Four write-ups detailing context, architecture decisions, known limits, and next steps for each project.',
    'art.blog.tag': 'In preparation',
    'art.blog.title': 'Technical blog articles',
    'art.blog.desc': 'No standalone blog articles are published yet outside the case studies and Zenodo DOI above. New posts on web engineering, testing, and geoinformation will appear when published.',
    'contact.kicker': 'Contact',
    'contact.title': 'Have a project or opportunity? Reach out directly.',
    'contact.desc': 'If you want to talk about web/mobile development, automation, applied research, or any case study, I reply directly by email.',
    'contact.cta': 'Send an email',
    'footer.note': 'Independent portfolio of Sérgio Izaque'
  };

  var wbPt = JSON.parse(JSON.stringify(wbData));
  var wbEn = {
    treinador: {
      label: 'Trainer workflow',
      shortLabel: 'Dashboard',
      bridgeText: 'Workouts created by the trainer on the web appear directly on the student app, enforced by Firestore Security Rules.',
      bridgeButton: 'Switch to student view',
      screens: [
        { title: 'Workout split templates', hint: 'Building A, B, and C splits', alt: 'AcademiaApp workout template editor with exercise bank and split builder area', body: 'Trainers search movements in the exercise bank and build splits (Workout A, B, C) by click or drag before assigning them to students.', tech: 'Technical note: separation between exercise catalog, reusable templates, and individual prescriptions with domain tests and Security Rules.' },
        { title: 'Overview dashboard', hint: 'Absence alerts and activity', alt: 'AcademiaApp trainer web dashboard (authentic demo Academia Horizonte) showing 12 students, 12 exercises, 6 templates, and fictional recent logs', body: 'Centralizes students without recent check-ins, quick shortcuts to build templates, and recent workouts logged from the mobile app.', tech: 'Technical note: Next.js dashboard connected to an isolated in-memory Firestore adapter in demo mode.' },
        { title: 'Exercise catalog', hint: 'Searchable by muscle group', alt: 'Trainer exercise bank with search field, muscle group filters, and descriptive cards', body: 'Search movements by name or muscle group and register custom exercises tailored to the gym methodology.', tech: 'Technical note: direct filtering by muscle category with support for editing or removing custom entries.' },
        { title: 'Student management', hint: 'Plans, enrollment, and app status', alt: 'Student management table with fictional data showing plan, expiration, enrollment, and account activation status', body: 'Shows plan expiration, enrollment status, and confirmation of accounts activated by each student on first login.', tech: 'Technical note: 100% fictional data in the demo build; in production, access control separates trainer and student permissions via Security Rules.' },
        { title: 'Administrative actions', hint: 'Assignment, loads, and metrics', alt: 'Assign Workout modal open over the student table in the original trainer dashboard (fictional data)', body: 'Groups inline shortcuts to assign a ready-made template, adjust individual loads, and open metrics and assessment history.', tech: 'Technical note: contextual actions per student avoid redundant intermediate screens during daily gym operations.' }
      ]
    },
    aluno: {
      label: 'Student workflow',
      shortLabel: 'App',
      bridgeText: 'Loads, measurements, and workout sessions logged on mobile feed the trainer dashboard on the web.',
      bridgeButton: 'Back to trainer view',
      screens: [
        { title: 'Active workout plan', hint: 'Quick access to daily splits', alt: 'Student mobile app home screen showing workout split summary and button to open the routine', body: 'Directly presents the active plan, split count (Workout A, B, and C), and a single tap to open the routine.', tech: 'Technical note: React Native and Expo app designed for continuous load logging and progression during training.' },
        { title: 'Personal records board', hint: 'Max loads and repetitions', alt: 'Student personal records screen showing exercises, max loads, repetitions, and dates logged', body: 'Consolidates the highest load and rep count per exercise along with the date each mark was achieved.', tech: 'Technical note: history derived directly from sets logged by the user, with no duplicate manual entry.' },
        { title: 'Achievements & milestones', hint: 'Progress tied to real usage', alt: 'Student achievements screen with unlocked badges and load milestones in progress', body: 'Turns concrete training milestones (such as the first logged set or crossing 50 kg) into clear consistency markers.', tech: 'Technical note: unlock rules computed from workout records and tested in an isolated domain layer.' },
        { title: 'Physical evolution', hint: 'Weight and measurement history', alt: 'Physical progress screen with weight log input, interactive react-native-gifted-charts graph, and fictional measurement history', body: 'Allows logging daily weight and switching between body stats, photos, and load progression in one place.', tech: 'Technical note: real chart rendered with react-native-gifted-charts from fictional in-memory evaluations.' }
      ]
    }
  };

  var i18nNodes = Array.prototype.slice.call(document.querySelectorAll('[data-i18n]'));
  var ptSnapshot = {};
  i18nNodes.forEach(function (el) {
    ptSnapshot[el.getAttribute('data-i18n')] = el.innerHTML;
  });
  var ptTitle = document.title;
  var cardDates = Array.prototype.slice.call(document.querySelectorAll('.card-date'));
  cardDates.forEach(function (el) { el.setAttribute('data-pt-date', el.textContent); });
  var MONTH_MAP = [['jan/','Jan '],['fev/','Feb '],['mar/','Mar '],['abr/','Apr '],['mai/','May '],['jun/','Jun '],['jul/','Jul '],['ago/','Aug '],['set/','Sep '],['out/','Oct '],['nov/','Nov '],['dez/','Dec '],['(s/ GitHub)','(no GitHub)']];
  function translateDateLabel(ptStr, lang) {
    if (lang !== 'en') return ptStr;
    var out = ptStr;
    MONTH_MAP.forEach(function (pair) { out = out.replace(pair[0], pair[1]); });
    return out;
  }
  var heroImgTrainer = document.querySelector('img[src="/assets/academiaapp/treinador-painel.webp"]');
  var heroImgStudent = document.querySelector('img[src="/assets/academiaapp/aluno-plano-de-treino.webp"]');
  var maesHeroImg = document.querySelector('img[src*="maes-que-oram-hero"]');
  var ptAlts = {
    trainer: heroImgTrainer ? heroImgTrainer.getAttribute('alt') : '',
    student: heroImgStudent ? heroImgStudent.getAttribute('alt') : '',
    maes: maesHeroImg ? maesHeroImg.getAttribute('alt') : ''
  };
  var ARIA_PAIRS = [
    ['.brand', 'cerjo.dev — início', 'cerjo.dev — home'],
    ['#site-nav', 'Navegação principal', 'Primary navigation'],
    ['.header-prefs', 'Preferências de visualização', 'Display preferences'],
    ['.lang-switch', 'Idioma', 'Language'],
    ['#filter-areas', 'Filtrar projetos por área de atuação', 'Filter projects by area'],
    ['#filter-stages', 'Filtrar projetos por estágio', 'Filter projects by stage'],
    ['#catalog-sort', 'Ordenar projetos', 'Sort projects'],
    ['.timeline', 'Experiência profissional', 'Professional experience'],
    ['.contact-channels', 'Outros canais de contato', 'Other contact channels']
  ];
  var langBtns = Array.prototype.slice.call(document.querySelectorAll('[data-lang-btn]'));

  function applyLang(lang) {
    currentLang = lang === 'en' ? 'en' : 'pt';
    root.setAttribute('lang', currentLang === 'en' ? 'en' : 'pt-BR');
    document.title = currentLang === 'en'
      ? 'Sérgio Izaque — Software Engineering & Applied Research | cerjo.dev'
      : ptTitle;
    if (metaDescEl) {
      metaDescEl.setAttribute('content', currentLang === 'en'
        ? 'Portfolio of Sérgio Izaque: web and mobile development, applied research, automation, and tech education. 18 initiatives classified by area and maturity stage, with case studies and Cerjo Showcase.'
        : ptMetaDesc);
    }

    i18nNodes.forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      var nextVal = currentLang === 'en' ? (I18N_EN[key] || ptSnapshot[key]) : ptSnapshot[key];
      if (nextVal !== undefined) el.innerHTML = nextVal;
      if (el.id === 'kt-anchor') el.setAttribute('data-text', el.textContent);
    });

    cardDates.forEach(function (el) {
      el.textContent = translateDateLabel(el.getAttribute('data-pt-date') || '', currentLang);
    });

    ARIA_PAIRS.forEach(function (p) {
      var node = document.querySelector(p[0]);
      if (node) node.setAttribute('aria-label', currentLang === 'en' ? p[2] : p[1]);
    });
    setThemeAria();
    setMotionAria();
    setNavAria(siteNav ? siteNav.classList.contains('is-open') : false);

    if (heroImgTrainer) heroImgTrainer.setAttribute('alt', currentLang === 'en' ? 'Authentic demo capture of the AcademiaApp trainer web dashboard running on fictional data (Academia Horizonte)' : ptAlts.trainer);
    if (heroImgStudent) heroImgStudent.setAttribute('alt', currentLang === 'en' ? 'Authentic demo capture of the AcademiaApp student mobile app showing the active workout plan with fictional data' : ptAlts.student);
    if (maesHeroImg) maesHeroImg.setAttribute('alt', currentLang === 'en' ? 'Original artwork from the Mães que Oram landing page' : ptAlts.maes);

    // Update Workbench data strings for active language
    ['treinador', 'aluno'].forEach(function (role) {
      var src = currentLang === 'en' ? wbEn[role] : wbPt[role];
      wbData[role].label = src.label;
      wbData[role].shortLabel = src.shortLabel;
      wbData[role].bridgeText = src.bridgeText;
      wbData[role].bridgeButton = src.bridgeButton;
      src.screens.forEach(function (s, i) {
        wbData[role].screens[i].title = s.title;
        wbData[role].screens[i].hint = s.hint;
        wbData[role].screens[i].body = s.body;
        wbData[role].screens[i].tech = s.tech;
        if (s.alt) wbData[role].screens[i].alt = s.alt;
      });
    });
    if (wbApi) wbApi.refreshLang();

    langBtns.forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang-btn') === currentLang ? 'true' : 'false');
    });

    try { localStorage.setItem('cerjo-lang', currentLang); } catch (e) {}
    updateCatalog();
    var activeLink = siteNav ? siteNav.querySelector('a[aria-current="location"]') : null;
    moveNavIndicator(activeLink);
  }

  langBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      applyLang(b.getAttribute('data-lang-btn'));
    });
  });

  try {
    var savedLang = localStorage.getItem('cerjo-lang');
    if (savedLang === 'en') applyLang('en');
  } catch (e) {}
})();
