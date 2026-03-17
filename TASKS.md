# Today

- Review and approve repository documentation files:
  - `CLAUDE.md`
  - `ARCHITECTURE.md`
  - `TASKS.md`
  - `DECISIONS.md`
- Do one more focused pass on form clarity:
  - section titles
  - question prompts
  - scale explanations
  - Romanian phrasing consistency
- Review the long-form result in both English and Romanian with several realistic answer combinations
- Tighten result voice so it feels consistently human, empathetic, and easy to read
- Check for any remaining places where the UI still feels too card-like or too "app-ish" on the result page

# Next

- Improve the rules engine in `src/lib/analysis.ts` so pattern selection and secondary-pattern logic feel more clinically coherent
- Reduce coupling between form question IDs and analysis logic where practical
- Split large narrative-generation helpers into smaller, easier-to-review modules if the file grows further
- Add a lightweight content review process for translation parity between `en.json` and `ro.json`
- Add a test strategy for the analysis layer once a test runner is introduced
- Decide whether to keep the custom lightweight i18n helper or move to a fuller i18n solution later

# Backlog

- Add more languages
- Add saved sessions or export/shareable result support
- Add print-friendly report styling
- Add versioned content/rules so result changes are easier to track over time
- Add analytics only if product goals require it, and only with explicit consent decisions
- Add clinician-facing or expert-review mode if the product later needs deeper interpretation
- Add structured red-flag handling and more explicit medical follow-up routing if the scope expands
- Consider moving narrative fragments to separate content modules if copy volume increases significantly
