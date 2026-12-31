## Context

Transaction totals currently redistribute member amounts on each input change. Member and settlement fields each manage updates inside their own dialog.

## Goals / Non-Goals

**Goals:** Give all five field types a shared calculator and stage edits until confirmation.

**Non-Goals:** API, persistence, currency-formatting rules, and changes to the submission process.

## Decisions

### Shared amount editing session

Use one keypad per dialog with a field-specific session. Keep keyboard focus and scrolling within the dialog and keep the original value until confirmation or a valid switch to another member in the same detail dialog.

The member switch behavior supersedes the original Shared amount editing session decision to discard the edit on every field switch.

### Decimal arithmetic

Use a restricted parser and exact decimal fractions for intermediate arithmetic. Round the committed arithmetic result to two places. Preserve direct entry precision.

## Implementation Contract

- Mount the keypad at the bottom of the owning dialog and reveal the active field or member row. Open automatically when creating an expense or income and on activation elsewhere.
- A field supplies its amount, commit callback, and any field-specific validation. A session presents the expression and calculated result. Complete evaluates a valid expression, commits the field, and closes the keypad. Cancel discards the active keypad edit. In payer and split details, switching to another enabled member field applies a valid edit to the detail draft and opens the keypad for the next member. An invalid edit keeps the current keypad open with feedback. Saving the detail dialog still requires balanced amounts. Transaction totals and actual settlement fields retain explicit confirmation. Keep desktop typing and paste and accessible controls.
- Follow standard operator precedence. Keep the expression editable and show inline feedback for invalid entries. Do not apply nonfinite or negative amounts. Require a positive actual transfer and keep the existing transaction submission and detail balance rules.
- Confirming an unchanged total preserves manual member allocations. The keypad can be used in the guided transaction tutorial.
- Check expression precedence, decimal precision, cancellation, activation, and field updates in unit and browser tests. Mobile coverage exercises the keypad and confirms the amount field stays usable.

## Risks / Trade-offs

- Tall keypads constrain the visible form on small screens. Keep the body scrollable and use the dialog's existing footer and viewport behavior.
- Arithmetic precision can affect detail totals. Use exact fraction evaluation for the calculator and keep the existing balance rules.
