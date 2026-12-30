(function () {
  'use strict';

  var app = document.getElementById('wb-app');
  if (!app) return;

  var data = {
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
          width: 844,
          height: 883,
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
          width: 1279,
          height: 975,
          phone: false,
          alt: 'Painel web do treinador no AcademiaApp exibindo alertas de alunos ausentes, resumo do catálogo e guia de acompanhamento; dados anonimizados',
          body: 'Centraliza alunos sem registro recente, atalhos para criar fichas e o acompanhamento dos treinos concluídos pelo aplicativo móvel.',
          tech: 'Detalhe técnico: painel em Next.js integrado às coleções do Firestore com atualização conforme os treinos registrados.'
        },
        {
          id: 'exercicios',
          title: 'Banco de exercícios',
          hint: 'Catálogo pesquisável por grupo',
          src: '/assets/academiaapp/treinador-exercicios.webp',
          width: 901,
          height: 800,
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
          width: 901,
          height: 307,
          phone: false,
          alt: 'Tabela de gestão de alunos com identificadores pessoais ocultados, exibindo plano, validade, matrícula e status de conta criada',
          body: 'Mostra validade do plano, situação da matrícula e confirmação de conta criada pelo próprio aluno no primeiro acesso.',
          tech: 'Detalhe técnico: dados pessoais ocultados nesta captura; o controle de acesso separa permissões de treinador e aluno via Security Rules.'
        },
        {
          id: 'acoes',
          title: 'Ações administrativas',
          hint: 'Atribuição, cargas e métricas',
          src: '/assets/academiaapp/treinador-acoes.webp',
          width: 901,
          height: 307,
          phone: false,
          alt: 'Faixa de ações rápidas da tabela de alunos com botões de atribuir ficha, ajustar cargas, métricas e avaliação',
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
          width: 650,
          height: 1204,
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
          width: 650,
          height: 1332,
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
          width: 650,
          height: 1332,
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
          width: 650,
          height: 1332,
          phone: true,
          alt: 'Tela de evolução física com campo de registro de peso, abas de físico, fotos e cargas, e histórico de medições',
          body: 'Permite registrar o peso do dia e alternar entre acompanhamento físico, fotos e evolução de cargas no mesmo lugar.',
          tech: 'Detalhe técnico: estado vazio tratado com orientação objetiva quando ainda não há registros cadastrados.'
        }
      ]
    }
  };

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

  // Synchronous, zero-timeout update so image, caption, attributes, and buttons can never drift out of sync.
  function renderScreen(screen, index, focusButton) {
    var group = data[currentRole];
    var total = group.screens.length;
    renderSeq += 1;

    canvas.classList.toggle('wb-canvas--phone', screen.phone);
    stage.setAttribute('data-role', currentRole);
    stage.setAttribute('data-screen-id', screen.id);
    stage.setAttribute('data-render-seq', String(renderSeq));

    image.setAttribute('data-screen-id', screen.id);
    if (image.getAttribute('src') !== screen.src) {
      image.setAttribute('src', screen.src);
    }
    image.width = screen.width;
    image.height = screen.height;
    image.alt = screen.alt;

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduceMotion) {
      image.classList.remove('is-swapping');
      void image.offsetWidth;
      image.classList.add('is-swapping');
    }

    stepEl.textContent = 'Tela ' + (index + 1) + ' de ' + total + ' · ' + group.shortLabel;
    titleEl.textContent = screen.title;
    bodyEl.textContent = screen.body;
    techEl.textContent = screen.tech;

    var buttons = screensContainer.querySelectorAll('.wb-screen-btn');
    for (var i = 0; i < buttons.length; i++) {
      var isCurrent = i === index;
      buttons[i].setAttribute('aria-pressed', isCurrent ? 'true' : 'false');
      if (isCurrent && focusButton) {
        buttons[i].focus();
      }
    }
  }

  function stepBy(delta) {
    var group = data[currentRole];
    var total = group.screens.length;
    currentIndex = (currentIndex + delta + total) % total;
    renderScreen(group.screens[currentIndex], currentIndex, false);
  }

  function bindScreenButtons() {
    var buttons = Array.prototype.slice.call(screensContainer.querySelectorAll('.wb-screen-btn'));
    var group = data[currentRole];
    buttons.forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        currentIndex = idx;
        renderScreen(group.screens[idx], idx, false);
      });
      btn.addEventListener('keydown', function (event) {
        var total = group.screens.length;
        var nextIdx = idx;
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
          nextIdx = (idx + 1) % total;
        } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
          nextIdx = (idx - 1 + total) % total;
        } else if (event.key === 'Home') {
          nextIdx = 0;
        } else if (event.key === 'End') {
          nextIdx = total - 1;
        } else {
          return;
        }
        event.preventDefault();
        currentIndex = nextIdx;
        renderScreen(group.screens[nextIdx], nextIdx, true);
      });
    });
  }

  function renderRole(role, focusTab, reuseExistingButtons) {
    var group = data[role];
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
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        nextIdx = (idx + 1) % tabs.length;
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        nextIdx = (idx - 1 + tabs.length) % tabs.length;
      } else if (event.key === 'Home') {
        nextIdx = 0;
      } else if (event.key === 'End') {
        nextIdx = tabs.length - 1;
      } else {
        return;
      }
      event.preventDefault();
      renderRole(tabs[nextIdx].getAttribute('data-role'), true, false);
    });
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', function () {
      stepBy(-1);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', function () {
      stepBy(1);
    });
  }
  bridgeBtn.addEventListener('click', function () {
    var target = bridgeBtn.getAttribute('data-target');
    if (target) renderRole(target, true, false);
  });

  // Hydrate pre-rendered trainer buttons without clearing DOM height (zero CLS).
  renderRole('treinador', false, true);
})();
