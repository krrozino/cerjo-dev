---
name: cerjo-portfolio-qa
description: Review and verify the cerjo.dev portfolio after a redesign, Skill experiment, or frontend change. Use for explicit portfolio QA, before accepting a candidate, or when comparing browser screenshots and regression evidence.
---

# Cerjo portfolio QA

1. Read `docs/portfolio-redesign-brief.md` and `docs/agent-skills-lab.md`. Record the actual baseline and candidate commits, scope, and Skill versions. Do not execute third-party scripts without prior review and authorization.
2. Inspect the diff. Preserve production routes, existing case information, metadata, contact paths, and deployment configuration; flag unsupported claims, any private data, third-party asset copying, and newly introduced dependencies.
3. Use a local browser against the candidate and baseline in equivalent conditions. Take screenshots at 390, 768 and 1440px; inspect 320px and 200% zoom. Verify navigation, links, interaction, keyboard flow, focus, and reduced-motion. Verify essential content without JavaScript. Record untested cases explicitly.
4. Check console errors, requests, route rewrites, image alternatives, and accessible names. Compare transferred resources and repeat performance/accessibility checks under matching settings where tooling is available; never invent measurements.
5. Use the rubric from the experiment doc. Keep failures and limitations visible. Mark hard gate failures as blocked, even if design looks better.
6. Report evidence, scores (only if actually evaluated), observed regressions with reproduction steps, and a recommendation. Do not publish, merge, or perform production changes. Do not claim the QA passed based on an agent's report alone.
