# better-sleep-v7

## Project summary

This project is a bilingual Svelte app that helps users make sense of their sleep problems through a structured intake form and a long-form narrative result.

The current product scope is intentionally narrow:
- one multi-step form
- one generated response
- English default, Romanian supported
- no accounts, backend, analytics, or extra features yet

The app is meant to feel more helpful and grounded than a quiz. It does not try to "diagnose" people. It collects a focused set of sleep signals, analyzes them with a deterministic rules engine, and returns a staged, human-readable explanation of what may be driving the sleep issue and what order to address it in.

## Tech stack

- Svelte 5
- SvelteKit 2
- Tailwind CSS v4
- TypeScript
- Vite

## Main dependencies

- `formcomp` (`github:alexpetroni/gneneral-form-comp`) for the multi-step form UI and state model
- `@sveltejs/kit` for app structure and routing
- `svelte` for component runtime
- `tailwindcss` and `@tailwindcss/vite` for styling
- `svelte-check` for type and Svelte diagnostics

## Folder structure

```text
src/
  app.css                Global styling, theme variables, Tailwind import, formcomp source import
  app.html               Base HTML shell
  lib/
    analysis.ts          Deterministic sleep analysis and narrative generation
    form.ts              Form configuration for the intake flow
    i18n/
      index.ts           Minimal translation helper and locale utilities
      en.json            English copy
      ro.json            Romanian copy
  routes/
    +layout.svelte       Root layout, imports global CSS
    +page.svelte         Main page: locale switcher, form flow, result rendering
.assets/
  competition-prompt/    Reference prompt from the competing app
  prompts/               Example answer style references
```

Other root files:
- `package.json` - scripts and dependencies
- `svelte.config.js` - SvelteKit config
- `vite.config.ts` - Vite + Tailwind plugin setup
- `tsconfig.json` - TypeScript config

## Coding conventions

### Style
- Use TypeScript everywhere practical.
- Follow existing Svelte 5 rune-style patterns.
- Keep code straightforward and explicit over clever abstractions.
- Prefer small helper functions when logic gets dense.
- Keep user-facing copy in i18n JSON files unless there is a strong reason not to.
- Default to ASCII in source files.

### Naming
- Use `camelCase` for variables and functions.
- Use clear, descriptive names over short names.
- Use `PascalCase` for component types when needed.
- Use stable IDs in form config; avoid renaming IDs casually because analysis depends on them.
- Translation keys should stay hierarchical and descriptive, for example:
  - `form.groups.schedule.label`
  - `results.patterns.rhythm.title`

### Error handling
- Fail safely for missing values.
- Prefer defensive helpers like `getString`, `getArray`, and `getNumber` when reading form responses.
- Avoid throwing unless the failure is truly exceptional.
- UI should degrade gracefully if optional derived values are missing.

### Logging
- Do not add casual console logging in production code.
- If temporary logging is needed during debugging, remove it before finishing.
- Keep diagnostics local and intentional.

## How to behave when editing this repo

- Read the current flow before changing it. Form config, analysis logic, and rendered result are tightly connected.
- Ask before doing big refactors, especially if they change:
  - form question IDs
  - analysis structure
  - translation key structure
  - result shape returned by `analysis.ts`
- Preserve bilingual support. Any new user-facing text should be added in both `en.json` and `ro.json`.
- Keep the product scope focused. Do not add unrelated features unless explicitly requested.
- Prefer improving clarity over adding complexity.
- When changing behavior, update both:
  - the logic
  - the copy that explains that logic
- Always run checks after code edits:
  - `npm run check`
  - `npm run build` for meaningful UI or analysis changes
- Add tests if a test setup is introduced later. Right now there is no test harness in the repo, so do not invent one silently.
- Avoid large visual redesigns without checking alignment with the existing direction.
- Do not replace the rules-based analysis with LLM-generated output unless explicitly requested.
