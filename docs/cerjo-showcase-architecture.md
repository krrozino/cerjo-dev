# Arquitetura — Cerjo Showcase

**Status:** proposta arquitetural (não implementada nesta branch; execução prevista para a Missão 02).  
**Stack alvo:** HTML, CSS e JavaScript nativo (zero dependências de produção, zero backend, zero CDN de scripts).

## 1. Origem e Inventário do Acervo Visual

- **Link de referência no Google Drive:** `https://drive.google.com/file/d/1DZJANlXSlX8zdjPUVUC_Sma_dkc5B246/view` (OAuth do plugin `gdrive` não conectado nesta sessão; **paridade SHA-256 contra o ZIP do Drive pendente** antes da importação definitiva).
- **Acervo local espelho auditado (somente leitura):** `D:\programations\cerjo-dev-marketing` (`manifest.json`, `README.md`, `reports/relatorio.md`, coleta de `2026-12-16`).
- **Totais verificados no manifesto local:** **50 capturas PNG** em **6 projetos** (`33 desktop`, `12 mobile`, `5 tablet`).

| ID | Projeto | Slug | Desktop | Mobile | Tablet | Total | Revisão / ambiente da coleta |
| --- | --- | --- | ---: | ---: | ---: | ---: | --- |
| `01` | Make Me Angel | `make-me-angel` | 5 | 3 | 0 | 8 | `84f9136` — landing page local, preços ocultados |
| `02` | AcademiaApp | `academia-app` | 6 | 5 | 0 | 11 | `1.3.6 · f70dcab` — dados fictícios em memória |
| `03` | Livro Vermelho (SiteRPG) | `livro-vermelho` | 8 | 2 | 1 | 11 | `4.21.1 · 103c504` — campanha/personagens fictícios |
| `04` | Pádua FloodSim | `padua-floodsim` | 5 | 0 | 1 | 6 | `0.2.0-academic` (`#47` e `#74 · 4aa9cce`) — dados sintéticos offline |
| `05` | Taekwondo para Todos | `taekwondo-para-todos` | 4 | 2 | 2 | 8 | `0.3.0 · 4722b1a` — biblioteca pública estática |
| `06` | WinLab | `winlab` | 5 | 0 | 1 | 6 | `0.9.4 RC · 918fac8` — demo web sem ponte nativa |

Formatos de origem registrados no manifesto: desktop `1920 × 1080` (mais captura completa da Make Me Angel em `1920 × 7181`), mobile `390 × 844` CSS @ DPR 3 (`1170 × 2532 px`) e tablet `834 × 1194`.

> **Regra de curadoria:** nenhuma das 50 capturas deve ser publicada em massa. Os PNGs originais permanecem fora do repositório até revisão individual de privacidade, direitos de imagem e otimização para web.

## 2. Governança de Privacidade, Autorização e Avisos Científicos

Cada item promovido para o Showcase exigirá entrada explícita no manifesto público (`data/showcase-manifest.json`), derivado manualmente do acervo — **nunca** copiado integralmente:

```json
{
  "id": "04.01",
  "projectSlug": "padua-floodsim",
  "feature": "Painel Rio Agora",
  "device": "desktop",
  "sourceRevision": "0.2.0-academic · #74 · 4aa9cce",
  "sourceSha256": "393d1eb7c6cb9d718b0067e5e2f3a7a0842fa0e36a36fced689a2dcf9d9b75c9",
  "privacyReviewed": true,
  "approvedForPublic": false,
  "licenseNote": "Código e interface próprios; séries sintéticas.",
  "requiredDisclaimer": "Projeto experimental em desenvolvimento. Simulação com dados fictícios, sem valor de previsão oficial.",
  "assets": {
    "thumb": "/assets/showcase/padua-floodsim/rio-agora-desktop-640.webp",
    "medium": "/assets/showcase/padua-floodsim/rio-agora-desktop-1280.webp",
    "full": "/assets/showcase/padua-floodsim/rio-agora-desktop-1920.webp"
  },
  "width": 1920,
  "height": 1080,
  "alt": "Painel acadêmico experimental Rio Agora exibindo estação e série sintética em janela de 24 horas"
}
```

### Status de revisão por projeto

| Projeto | Requisito antes de publicar | Aviso obrigatório na UI |
| --- | --- | --- |
| **Make Me Angel** | Autorização de divulgação registrada para a landing (`84f9136`); manter preços ocultados ou confirmar se podem aparecer. Não incluir checkout nem links privados. Confirmar uso das fotos de retrato. | Indicar que a página é de cliente; se houver recorte de preços ocultados, explicar na legenda. |
| **AcademiaApp** | Somente capturas com dados fictícios em memória (`f70dcab`) ou anonimizadas já aprovadas (`/assets/academiaapp/`). Sem contas reais nem métricas públicas inventadas. | “Ambiente de demonstração com dados fictícios.” |
| **Livro Vermelho** | Repositório privado; confirmar quais telas podem ser exibidas publicamente e garantir ausência de foto pessoal, nomes reais ou chaves. | “Projeto pessoal privado · campanha e personagens fictícios.” |
| **Pádua FloodSim** | **Obrigatório** manter aviso científico visível no card, no modal ampliado (lightbox) e em qualquer preview interativo. | **“Projeto experimental em desenvolvimento. Simulação com dados fictícios, sem valor de previsão oficial.”** |
| **Taekwondo para Todos** | Confirmar escopo público e créditos de terceiros/referências visuais da biblioteca de mãos e punhos. | “Iniciativa independente com biblioteca pública navegável.” |
| **WinLab** | Somente compilação web de demonstração, sem ponte nativa com Windows, sem dados de máquinas reais ou nomes de usuários locais. | “Demonstração web estática, sem aplicação real de políticas no Windows.” |

## 3. Pipeline de Mídia e Orçamento de Performance

Os PNGs de origem (incluindo `1920 × 7181` e `1170 × 2532`) são pesados para entrega direta em web. O pipeline (executado **offline**, nunca no build de produção) seguirá:

1. **Verificação de integridade:** validar `sha256` contra o `manifest.json` de origem e, quando o Drive estiver autenticado, conferir o mesmo hash contra o ZIP `1DZJANlXSlX8zdjPUVUC_Sma_dkc5B246`.
2. **Transcodificação WebP (qualidade controlada):**
   - `thumb` (`640px` largura, ~15–35 KB) para grades e folhas.
   - `medium` (`1280px` largura, ~40–95 KB) para visualização principal e tablet.
   - `full` (`1920px` ou original recortado em seções para páginas muito longas) carregado **somente** quando o usuário acionar ampliação.
3. **Orçamento inicial da home:**
   - **Não** carregar imagens do Showcase na primeira dobra da home.
   - A home permanece enxuta (meta ≤ 400 KB totais com cache frio, CLS < 0,01), apontando para o Showcase em rota dedicada (`/showcase` ou `/projetos/showcase.html`) ou dentro dos estudos de caso (`/projetos/*`).
   - Imagens fora da dobra usam `loading="lazy" decoding="async"` e atributos `width`/`height` explícitos.

## 4. Arquitetura de Componentes (Vanilla HTML/CSS/JS)

Sem frameworks e sem bibliotecas de lightbox externas:

### 4.1 Galeria filtrável por projeto e dispositivo
- **Estrutura semântica:** `<section>` com `<fieldset>`/`role="tablist"` para filtro de **Projeto** e filtro de **Formato** (`Todos`, `Desktop`, `Tablet`, `Mobile`).
- **Estados vazios claros:** projetos sem captura de um formato (ex.: `AcademiaApp` sem tablet, `FloodSim` e `WinLab` sem mobile) desabilitam ou exibem aviso objetivo (`"Sem captura tablet nesta coleta"`), sem quebrar o grid nem simular mockups inexistentes.
- **Fallback `<noscript>`:** exibe uma seleção estática reduzida com `thumb` + legenda + aviso científico do FloodSim.

### 4.2 Visualização ampliada / Lightbox acessível (`<dialog>`)
- Usa elemento nativo `<dialog>` com `showModal()`, garantindo trap de foco nativo e fechamento via `Esc`.
- Controles: `Anterior`, `Próxima`, alternância **Ajustar à tela ↔ Tamanho real (`1:1`)** com rolagem interna para páginas longas (ex.: Make Me Angel `1920 × 7181`), botão `Fechar`.
- Restaura foco ao gatilho que abriu o modal ao fechar.
- Exibe sempre: **projeto**, **funcionalidade**, **dispositivo/resolução**, **ambiente/versão**, **privacidade/aviso obrigatório** (com destaque visual para `FloodSim`).

### 4.3 Previews interativos isolados
- Evolui o padrão síncrono (`renderSeq`, zero `setTimeout`, zero race condition) validado no **Experimento B.1** em `portfolio.js`.
- Cada preview interativo é definido por um estado em memória 100% determinístico:
  - **Estágio 1 (sem simulação externa):** tour guiado multi-tela (Desktop ↔ Tablet ↔ Mobile) por projeto, com `Anterior`/`Próxima`, teclado (`Arrow`/`Home`/`End`) e `aria-live="polite"`.
  - **Estágio 2 (simulações leves opcionais em JS puro):** pequenos widgets com dados sintéticos fixos em JSON local (ex.: montar ordem de exercícios fictícia, alternar cenários sintéticos do FloodSim com selo vermelho/verde de aviso experimental, inspecionar políticas estáticas do WinLab).
- **Isolamento obrigatório:** **zero** chamadas `fetch()` para APIs de produção, **zero** Firebase/Supabase/Auth real, **zero** cookies ou `localStorage` com dados pessoais, **zero** redirecionamento para fluxos de checkout ou painéis reais.

## 5. Integração Gradual com o Site Atual

- **Rota sugerida (Missão 02):** criar `/showcase.html` (com rewrite `/showcase` no `vercel.json` somente após aprovação) ou enriquecer gradualmente cada estudo de caso (`/projetos/academia`, `/projetos/padua-floodsim`, `/projetos/winlab`, `/projetos/maes-que-oram`), mantendo a home focada e rápida.
- **Preservação de rotas existentes:** todas as 4 rotas atuais de cases, SEO, OG, `sitemap.xml`, `robots.txt` e Vercel Analytics permanecem inalterados até homologação explícita.

## 6. Checklist para a Missão 02 (Implementação do Showcase)

1. Conectar Google Drive e validar hash SHA-256 do ZIP `1DZJANlXSlX8zdjPUVUC_Sma_dkc5B246` contra `D:\programations\cerjo-dev-marketing`.
2. Aprovar manualmente a lista de imagens (`approvedForPublic: true`) por projeto e confirmar créditos/autorizações.
3. Gerar derivados WebP (`640`/`1280`/`1920`) fora da pasta pública e conferir peso e legibilidade visual.
4. Implementar `showcase.js` síncrono (sem `setTimeout`) + `<dialog>` acessível + avisos obrigatórios do FloodSim.
5. Validar com `audit-site.mjs` (`1440`, `768`, `390`, `320`, `200%`, `rapidSyncCheck`, teclado, `prefers-reduced-motion` e `no-JS`).
6. Revisar manualmente cada captura e obter aprovação explícita antes de qualquer merge em `main`.
