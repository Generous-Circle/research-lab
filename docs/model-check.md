# Model check

Pre-deployment check shown as the last step of a completed run: **Consistency test**, **Human-AI alignment**, **Construct validity**, **Robustness**. One verdict (Safe to deploy / Needs review before deploying / Do not deploy), plain-language reasons, and a detail page per check. Demographic fairness is not covered.

- Code: `src/lab/modelCheck/` (`rules.ts` pass lines and verdict, `reasons.ts` wording, `ModelCheck.tsx` pages, `source.ts` data).
- Routes: `/research-lab/runs/:runId/check` and `/check/:metric` (consistency, alignment, validity, robustness, how-it-works).
- Completed benchmark runs use the authenticated `model_check` action on `fn_research_metrics`. It returns descriptive statistics against locked human scores and pairs variants with the original from the same repeat.
- One-repeat runs cannot measure consistency. The benchmark has no construct-validity fixtures or deployment verdict. The optional `VITE_MODEL_CHECK_MOCK=true` demo still shows its labelled example checks.
- Pass lines are set by the project team from the SoW; ICC and kappa bands (Koo and Li 2016, Landis and Koch 1977) should be verified against the sources.
- Open: the Lab's "no overall pass/fail" principle must be agreed with VettedAI; paired datasets must be confirmed to need no human ratings for the variant side.

## Static preview

`npm run build -- -c vite.preview.config.ts` is not wired as a script. Run `npx vite build -c vite.preview.config.ts` with `VITE_MODEL_CHECK_MOCK=true` to build `preview.html`: the real Lab UI with a fake backend (`src/preview/`), for demos only. It does not affect the real build.
