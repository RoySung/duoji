<!-- SPECTRA:START v1.3.0 -->

# Spectra Instructions

This project uses Spectra for Spec-Driven Development(SDD). Specs live in `openspec/specs/`, change proposals in `openspec/changes/`.

## Use `$spectra-*` skills when:

- An explicitly requested Spectra decision needs structure → `$spectra-discuss`
- User explicitly requests a Spectra change proposal → `$spectra-propose`
- Continue tasks for an identified change → `$spectra-apply`
- Update requirements or plans for an identified change → `$spectra-ingest`
- Check implementation matches artifacts → `$spectra-verify`
- Review implementation quality and logic issues → `$spectra-review`
- Analyze artifact consistency before coding → `$spectra-analyze`
- Audit security sharp edges → `$spectra-audit`
- Check stale changes before resuming → `$spectra-drift`
- Debug a concrete bug systematically → `$spectra-debug`
- Implementation is done → `$spectra-archive`
- Commit only files related to a specific change → `$spectra-commit`

Explicit skill invocation takes precedence. Apply existing authorization within its unchanged scope.

## Workflow

discuss? → propose → apply ⇄ ingest → verify / review → archive

- `discuss` is optional — skip if requirements are clear
- Requirements change mid-work? Plan mode (`/plan`) → `ingest` → resume `apply`

## Parked Changes

Changes can be parked（暫存）— temporarily moved out of `openspec/changes/`. Parked changes won't appear in `spectra list` but can be found with `spectra list --parked`. To restore: `spectra unpark <name>`. The `$spectra-apply` and `$spectra-ingest` skills disclose parking and restore when the named operation is already explicitly requested; respect a known refusal, otherwise ask for missing authorization.

<!-- SPECTRA:END -->

# Browser testing in Codex on macOS

- Use the Codex in-app browser (`iab`) for local browser smoke tests. Start the app through the normal dev or preview command and exercise it in the in-app browser.
- For automated Playwright E2E, use the project's bundled browsers in macOS Terminal or CI. The Codex command sandbox can deny macOS browser startup services, including for bundled headless Chromium.
- Avoid launching a browser process from the Codex shell on macOS. In particular, do not use `channel: 'chrome'`, set an executable path to system Chrome, or fall back to invoking Chrome from `/Applications`. These launches have triggered macOS crash dialogs, including in headless mode.

# Others Notes

- `roadmap.md` and `phase-1.todo.md` are planning and record-keeping documents for ideation, prioritization, and historical notes.
- They are not canonical sources for approved requirements, official backlog state, or implementation truth.
- If either file conflicts with `openspec/`, `openspec/` wins.
- When a plan becomes approved work, capture it in `openspec/changes/`.
- **Spectra Workflow Preference**: Do not park changes after proposal (`spectra-propose`); keep changes active in `openspec/changes/` (run `spectra unpark` or avoid parking) unless explicitly requested by the user.

