# Model check

Model Check is linked from completed benchmark runs. It shows descriptive human–AI alignment, robustness, and consistency where repeats are available.

- The authenticated `model_check` action on `fn_research_metrics` compares original answers with their locked human scores and pairs variants with their originals within each repeat.
- One-repeat runs cannot measure consistency. The benchmark has no construct-validity fixtures or deployment verdict.
- The optional `VITE_MODEL_CHECK_MOCK=true` demo shows its own labelled examples and verdict rules.
- Real results use `/research-lab/runs/:runId/check`. Demo detail routes append the metric slug.

## Static preview

`npm run build -- -c vite.preview.config.ts` is not wired as a script. Run `npx vite build -c vite.preview.config.ts` with `VITE_MODEL_CHECK_MOCK=true` to build `preview.html`: the real Lab UI with a fake backend (`src/preview/`), for demos only. It does not affect the real build.
