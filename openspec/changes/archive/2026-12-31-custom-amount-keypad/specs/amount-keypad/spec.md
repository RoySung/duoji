## Purpose

Provides a shared calculator keypad for entering and calculating amounts in transaction, member detail, and settlement forms.

## ADDED Requirements

### Requirement: Activate the amount keypad

The system SHALL use a custom keypad for expense and income totals, payer detail, split detail, and actual settlement amounts. The keypad SHALL appear at the bottom of the current dialog and keep the active amount visible. Amount entry SHALL suppress the system keyboard on mobile.

#### Scenario: Start a new transaction
- **WHEN** a user opens a new expense or income
- **THEN** the amount keypad opens automatically

#### Scenario: Edit an existing amount
- **WHEN** a user activates a field in an edit form, member detail, or settlement
- **THEN** the keypad opens for that field and identifies the member when applicable

### Requirement: Evaluate and confirm amount edits

The keypad SHALL provide digits, decimal point, delete, clear, four arithmetic operators, equals, cancel, and complete. Calculations SHALL evaluate multiplication and division before addition and subtraction and use left-to-right order within each precedence level. Calculation results SHALL be rounded to two decimal places on update. Direct input SHALL preserve its existing precision.

#### Scenario: Preview and confirm
- **WHEN** a user enters 100 + 50 × 2 and presses equals
- **THEN** the keypad displays 200 without changing the form
- **AND** pressing Complete applies 200 to the active field and closes the keypad

#### Scenario: Round on confirmation
- **WHEN** a user completes 100 ÷ 3
- **THEN** the field is set to 33.33

#### Scenario: Cancel or correct an edit
- **WHEN** a user cancels the keypad
- **THEN** the unconfirmed draft is discarded
- **WHEN** the user tries to complete an invalid expression or amount
- **THEN** the active field stays unchanged and the keypad offers feedback and allows correction

#### Scenario: Switch member amount fields
- **WHEN** a user enters a valid expression or amount in one payer or split detail field and activates another enabled member field
- **THEN** the system SHALL apply the value to the first member in the detail draft and open the keypad for the next member
- **WHEN** the expression or amount is invalid
- **THEN** the current member and editor SHALL remain active and the keypad SHALL offer feedback
