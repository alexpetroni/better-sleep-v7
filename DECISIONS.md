# Decisions

- [2026-03-17] Build the app as a focused form-plus-result product - We kept the first version intentionally narrow so the core intake and answer quality could be improved before adding extra features.
- [2026-03-17] Use SvelteKit, Svelte 5, and Tailwind CSS v4 - This matches the requested stack and keeps the app simple, modern, and easy to iterate on.
- [2026-03-17] Use `gneneral-form-comp` (`formcomp`) for the intake flow - The project requirement explicitly asked for this component, and it gives a config-driven multi-step form model that fits the current scope.
- [2026-03-17] Keep English as default and Romanian as the second built-in locale - This matches the requested rollout plan while leaving room to add more languages later.
- [2026-03-17] Store user-facing copy in locale JSON files - This keeps the UI and narrative copy editable without mixing large text blocks into component code.
- [2026-03-17] Use a deterministic rules engine instead of LLM-generated results - We chose explicit scoring and narrative assembly so the result is reviewable, reproducible, and tightly tied to the form answers.
- [2026-03-17] Avoid the competition's scoring structure and archetype-heavy framing - The goal is a more helpful sleep explanation, not a quiz-like label system.
- [2026-03-17] Allow mixed sleep patterns instead of forcing one simplistic category - Sleep complaints often overlap, so the result should support a primary pattern with a possible secondary thread.
- [2026-03-17] Generate a long-form staged response with four narrative sections - We aligned the result structure with the preferred competition answer style because it reads more human and more useful than cards and bullet-heavy summaries.
- [2026-03-17] Keep the app client-side for now - There is no backend, persistence, or external service dependency in the current product scope.
- [2026-03-17] Use external form state with `persist: false` - This keeps reset behavior predictable and avoids hidden persisted state during the current iteration phase.
- [2026-03-17] Regenerate completed results when locale changes - This preserves user answers while keeping the rendered result aligned with the selected language.
- [2026-03-17] Treat stable form IDs as part of the analysis contract - The rules engine depends on those IDs, so they should not be changed casually without coordinated updates.
- [2026-03-17] Favor a text-first result layout over card-heavy UI - The result is meant to be read carefully, so readability and tone take priority over dashboard-style presentation.
