# Architecture

## High-level components

- `src/routes/+page.svelte`
  - Main application screen
  - Owns locale state, form state, completion state, and result rendering
- `src/lib/form.ts`
  - Defines the multi-step form structure used by `formcomp`
  - Encodes steps, groups, questions, options, and conditional visibility
- `src/lib/analysis.ts`
  - Converts form responses into scored patterns, drivers, flags, and long-form narrative sections
- `src/lib/i18n/index.ts`
  - Lightweight translator utility for nested JSON dictionaries
- `src/lib/i18n/en.json` / `src/lib/i18n/ro.json`
  - All user-facing copy for the current locales

## How components interact

- `+page.svelte` builds a localized form config via `getFormConfig(createTranslator(locale))`
- `MultiStepForm` renders that config and returns structured responses on completion
- `+page.svelte` passes completed responses into `createSleepResult`
- `analysis.ts` reads the normalized response object, applies deterministic scoring, and returns a narrative result object
- `+page.svelte` renders the final report as prose sections

## Data flow

### Inputs
- User responses from the multi-step form
- Current locale (`en` or `ro`)

### Important models

- `FormConfig`
  - Produced by `src/lib/form.ts`
  - Describes steps, groups, questions, options, conditions, and layout hints

- Responses
  - Shape: `Record<string, Record<string, unknown>>`
  - First key is step ID
  - Second key is question ID

- `SleepResult`
  - Produced by `src/lib/analysis.ts`
  - Contains:
    - `headline`
    - `dek`
    - `sections`
      - `whereYouAre`
      - `feedingLoop`
      - `suggestions`
      - `honestVersion`
    - `metadata`
      - `primaryPattern`
      - `secondaryPattern`
      - `flags`

### Outputs
- A localized, long-form result page rendered on the client
- No server persistence
- No external API output

## External services and APIs

- No backend services
- No external APIs
- One external UI dependency:
  - `formcomp` from GitHub for config-driven form rendering

## Known constraints

- No database or persistence layer
- Form and result currently live on a single page
- Analysis is tightly coupled to stable form question IDs
- Translation is manual JSON-based i18n, not a full i18n framework
- No automated test suite is currently configured

## Performance concerns

- `analysis.ts` is synchronous and runs client-side; this is fine at current scope
- Narrative generation is deterministic string assembly, but the file is already fairly large and should be kept readable
- The result page is text-heavy, so readability matters more than animation or visual density
- Tailwind output includes styles used by `formcomp`, so CSS bundle size should be watched as the UI grows
