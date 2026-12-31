## Why

Users need to enter and calculate amounts without switching between the form and a separate calculator. A shared keypad gives the same experience in transaction, member detail, and settlement forms.

## What Changes

- Provide a bottom keypad with decimals, editing controls, and four arithmetic operations for all five amount field types.
- Preview calculations and apply the result when the user confirms. In payer and split details, apply valid edits when moving to another member so users can edit several amounts in sequence. Preserve the original amount on cancellation.
- Open the keypad automatically on transaction creation and on demand in other contexts.

## Capabilities

### New Capabilities

- `amount-keypad` — Amount field activation, arithmetic, and confirmation.

### Modified Capabilities

## Impact

- Frontend transaction and settlement forms, localized labels, and mobile regression tests. No API or persistence changes.

