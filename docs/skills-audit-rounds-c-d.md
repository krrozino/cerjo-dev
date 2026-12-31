# Auditoria de Segurança e Protocolo das Rodadas C e D

**Status:** auditoria estática somente leitura concluída nas revisões fixadas em `docs/agent-skills-lab.md`. **Nenhum script de `ui-ux-pro-max-skill` ou `taste-skill` foi executado e nenhuma instalação global foi realizada.**

## 1. Resumo Comparativo de Risco e Elegibilidade

| Skill | Revisão fixada | Licença | Superfície de código / hooks | Chamadas de rede / processo nos arquivos centrais | Compatibilidade Antigravity / Codex | Classificação |
| --- | --- | --- | --- | --- | --- | --- |
| **UI/UX Pro Max** (`nextlevelbuilder/ui-ux-pro-max-skill`) | `c5bf3c9af7498dd38ffc0cf74b3c244208d42ea6` (v2.15.0 / CLI v2.5.0) | MIT (sub-skill `ui-styling` inclui Apache-2.0) | 960 arquivos; CLI npm `uipro` (`chalk`, `commander`, `ora`, `prompts`) + scripts Python/CJS + CSVs locais. **Sem hook `Stop`.** | **Core (5 scripts `.py`):** `0` imports de rede, `0` `subprocess`/`eval`/`exec`. **Excluídos:** `fetch-background.py` (URLs Pexels), `shadcn_add.py` (`npx` via `subprocess`), `cli/src/utils/github.ts` (`fetch` para GitHub Releases + leitura de `UI_PRO_MAX_GITHUB_TOKEN`/`GITHUB_TOKEN`). | Alta (Python `3.14.7` local disponível; possui `.agents/plugins/marketplace.json` e `.claude-plugin/`). | **Aprovação condicional** (apenas subset offline sem CLI) |
| **Taste Skill** (`Leonxlnx/taste-skill`) | `033b4aa63209158a6a8dd90c8a20bc2e782efbca` (v2.6.0) | MIT (assets bundled possuem créditos próprios) | 4.114 arquivos; **195 scripts `.mjs` (4.551.969 B)**; **hook `Stop` executável** (`gate.mjs --hook claude`, timeout `600s`); `install.sh` cria symlinks/junctions globais. | `style.mjs`, `direct.mjs`, `gate.mjs`, `look.mjs`: `0` `fetch()`/`http.request`/`https.request`. `lib/serve.mjs` escuta apenas `127.0.0.1` (`GET`/`HEAD`). `lib/proc.mjs` e `lib/browser.mjs` iniciam `powershell`, `taskkill`, `ffmpeg` e Chrome headless via pipes (`--remote-debugging-pipe`). | Alta em Claude/Codex (`.codex-plugin/plugin.json`, `.claude-plugin/`, `.agents/plugins/marketplace.json`); parcial no Antigravity (hook `Stop` não validado aqui). | **Restrito / duas modalidades** (D1 só texto; D2 container isolado) |

---

## 2. Auditoria Detalhada — UI/UX Pro Max (`c5bf3c9`)

### Achados estáticos verificados
- **Core de busca local (`.claude/skills/ui-ux-pro-max/scripts/`):**
  - `search.py` (339 linhas): imports `argparse`, `json`, `os`, `sys`, `io`, `core`, `design_system`. Sem rede, sem `subprocess`.
  - `core.py` (1.349 linhas): imports `csv`, `difflib`, `re`, `pathlib`, `math`, `collections`, `itertools`. As 4 ocorrências do texto `requests` (linhas `1203`, `1247`, `1248`, `1251`) pertencem ao identificador `_stack_query_requests_legacy`. **Zero** chamadas de rede ou execução dinâmica.
  - `design_system.py` (2.293 linhas): imports stdlib (`csv`, `hashlib`, `json`, `os`, `re`, `sys`, `io`, `tempfile`, `unicodedata`, `datetime`, `pathlib`, `typing`). As 3 ocorrências do texto `requests` (linhas `399`, `400`, `464`) são a variável local `requests = [match for match in _THEME_QUERY_RE...]`. Lê `COLORTERM` (linha `977`). Pode escrever arquivos (`MASTER.md`, `tokens.json`, `tokens.css`) **apenas** quando chamado com `--persist` ou `--preview`.
  - `preview.py` (570 linhas): imports stdlib + `design_system`; emite `<link>` estático para Google Fonts no HTML gerado.
  - `reasoning_contract.py` (124 linhas): apenas `json` e `re`.
- **Componentes excluídos da Rodada C (não copiar nem executar):**
  - `.claude/skills/design-system/scripts/fetch-background.py`: contém lista fixa de URLs `https://images.pexels.com/...` para slides; fora do escopo do portfólio.
  - `.claude/skills/ui-styling/scripts/shadcn_add.py`: invoca `subprocess.run` com `npx`; irrelevante e inseguro para stack HTML/CSS/JS nativo.
  - `cli/` (`ui-ux-pro-max-cli` v2.5.0): `cli/src/utils/github.ts` acessa `https://api.github.com` e lê `UI_PRO_MAX_GITHUB_TOKEN` / `GITHUB_TOKEN`; desnecessário porque a cópia pode ser feita por revisão fixada e auditada.

### Conflitos com o briefing do `cerjo.dev`
- Recomendações de GSAP (`--motion`), Tailwind, shadcn/ui e stacks React/Next.js devem ser **ignoradas** (o site é HTML/CSS/JS nativo, zero CDNs de script e zero dependências de produção).
- Paletas/fontes retornadas pelos CSVs devem ser validadas manualmente para contraste WCAG AA (`≥ 4,5:1`) e coerência com a marca.
- **Nunca** combinar `ui-ux-pro-max` com `frontend-design` ou `taste-skill` na mesma rodada experimental.

---

## 3. Auditoria Detalhada — Taste Skill (`033b4aa`)

### Achados estáticos verificados
- **Hook automático (`skills/taste-skill/SKILL.md` frontmatter):**
  - Registra hook `Stop` (`timeout: 600`) que executa `node "<skill>/scripts/gate.mjs" --hook claude`.
  - Em `gate.mjs`, linhas `11`, `186`, `256–262`, `1311–1315`, `1326`: suporta `--hook claude|codex|antigravity`, sai com `exit(0)` quando **não** existe `.taste-skill/build.json`, ignora referências de executáveis dentro de `build.json` e restringe o `root` servido à pasta do projeto.
  - Ainda assim, o mecanismo de hook automático **não** deve ser ativado em repositórios de trabalho fora de ambiente descartável.
- **Superfície de scripts e processos locais:**
  - `195` arquivos `.mjs` (`4.551.969` bytes em `skills/taste-skill/scripts/`), incluindo `consistency.mjs` (~1,13 MB), `gate.mjs` (~156 KB) e `inspect.mjs` (~96 KB) — inviável revisar linha a linha antes da rodada.
  - `lib/proc.mjs`: usa `spawn`/`spawnSync` com `powershell` (snapshot de processos), `taskkill`, `ffmpeg` (opcional) e o executável do navegador.
  - `lib/browser.mjs`: localiza Chrome/Edge/Chromium e conecta via `--remote-debugging-pipe` (sem porta TCP aberta).
  - `lib/serve.mjs`: servidor HTTP estático restrito a `127.0.0.1` e métodos `GET`/`HEAD`.
  - `lib/files.mjs`: escritas restritas a `cwd`, `os.tmpdir()` e `$TASTE_SKILL_TMP` usando `flag: 'wx'`.
  - `install.sh`: cria links simbólicos/junctions globais em `~/.claude/skills` e `~/.codex/skills` — **proibido** neste experimento.
- **Nota de telemetria (`SECURITY.md`):** o próprio repositório declara que os scripts locais não enviam telemetria, mas alerta que o CLI externo `vercel-labs/skills` envia telemetria anônima por padrão salvo se `DISABLE_TELEMETRY=1`.

### Conflitos com o briefing do `cerjo.dev`
- `SKILL.md` exige *“pelo menos oito seções distintas”* em portfólios completos — conflita com a concisão editorial se forçar blocos artificiais ou repetitivos.
- `SKILL.md` orienta vincular `font.css`, copiar `OFL.txt`, usar `.ts-button` e consumir biblioteca/exemplares internos (`assets/`, `library/`) — risco de introduzir assets ou código de terceiros não licenciados para o `cerjo.dev` sem atribuição clara.
- `style.mjs` recomenda apenas fatos em inglês ou alemão no prompt de busca (`"Public English or German facts only"`), o que pode distorcer a direção para um site em **português**.

---

## 4. Protocolo Operacional — Rodada C (UI/UX Pro Max)

**Base para comparação justa (apples-to-apples):** criar worktree a partir de `08bb3af355db1db7af7c22223cd7af5165298d31` (mesmo ponto de partida dos Experimentos A e B).

1. **Preparação isolada (somente após aprovação explícita):**
   - `git -C D:\programations\cerjo-dev worktree add -b experiment/exp-c-ui-ux-pro-max D:\programations\cerjo-dev-exp-c 08bb3af355db1db7af7c22223cd7af5165298d31`
   - Copiar **apenas** `.claude/skills/ui-ux-pro-max/SKILL.md`, `references/`, `data/` e os 5 scripts Python auditados (`search.py`, `core.py`, `design_system.py`, `preview.py`, `reasoning_contract.py`) em `D:\programations\cerjo-dev-exp-c\.agents\skills\ui-ux-pro-max\`, junto ao `LICENSE` (MIT). **Não** copiar `cli/`, `fetch-background.py` nem `shadcn_add.py`.
2. **Restrições na execução:**
   - Executar `search.py` **somente leitura** (sem `--persist`, sem `--force`, sem `--preview`), usando Python local (`3.14.7`).
   - Não carregar `frontend-design`, `taste-skill` nem Skills globais de design.
   - Ignorar sugestões de Tailwind/shadcn/GSAP; entregar HTML/CSS/JS nativo.
3. **Validação:**
   - Rodar o mesmo `audit-site.mjs` (com `rapidSyncCheck`, `CLS`, `contrastSamples`, `zoom200`, `reducedMotion` e `noJs`).
   - Aplicar a rubrica `0–5` de `docs/agent-skills-lab.md` e checar veracidade factual contra `README.md` e `projetos/*.html`.

---

## 5. Protocolo Operacional — Rodada D (Taste Skill)

Escolha **uma** das duas modalidades abaixo após aprovação explícita:

- **Modalidade D1 — Teste parcial seguro (somente texto, recomendada primeiro):**
  - Worktree isolada a partir de `08bb3af`: `experiment/exp-d1-taste-text`.
  - Copiar apenas `SKILL.md` (com o bloco `hooks:` **removido**), `references/writing.md` e `LICENSE` (MIT).
  - Registrar explicitamente no relatório como **teste parcial (sem scripts / sem biblioteca / sem hook)**, conforme previsto em `docs/agent-skills-lab.md`.
- **Modalidade D2 — Teste completo em sandbox descartável (somente se D1 justificar):**
  - Executar em container/VM isolado, **sem** credenciais cloud/GitHub, **sem** acesso à rede externa (`--network none` após preparar o ambiente) e **sem** montar `main` ou outros repositórios.
  - Desabilitar `Stop` hook global; rodar `look.mjs` manualmente apenas sobre arquivos HTML locais confiáveis.
  - Conferir `LICENSE` e créditos de qualquer fonte ou asset antes de considerar reaproveitamento.

---

## 6. Regras de Não Mistura e Critérios de Parada

- **Uma Skill de design por braço:** nunca misturar `frontend-design`, `ui-ux-pro-max` e `taste-skill` em uma mesma rodada comparativa.
- **Mesmo modelo e mesmo harness:** manter mesmo modelo/esforço e mesmo script `audit-site.mjs` para que notas e bytes permaneçam comparáveis.
- **Re-auditar se mudar revisão:** qualquer atualização de commit upstream invalida esta auditoria e exige nova inspeção estática antes de uso.
- **Bloqueio automático:** qualquer falha em rotas, veracidade, privacidade, acessibilidade essencial, race condition na demo ou criação de dependência de produção bloqueia promoção independentemente da nota visual.
