# amount-keypad Specification

## Purpose

Provides a shared calculator keypad for entering and calculating amounts in transaction, member detail, and settlement forms.

## Requirements

### Requirement: Activate the amount keypad

The system SHALL use a custom keypad for expense and income totals, payer detail, split detail, and actual settlement amounts. The keypad SHALL appear at the bottom of the current dialog and keep the active amount visible. Amount entry SHALL suppress the system keyboard on mobile.

#### Scenario: Start a new transaction
- **WHEN** a user opens a new expense or income
- **THEN** the amount keypad opens automatically

#### Scenario: Edit an existing amount
- **WHEN** a user activates a field in an edit form, member detail, or settlement
- **THEN** the keypad opens for that field and identifies the member when applicable


<!-- @trace
source: custom-amount-keypad
updated: 2026-12-31
code:
  - apps/web/src/components/settlement/SettlementConfirmModal.tsx
  - apps/web/src/components/TransactionModal/CategorySelector.tsx
  - apps/web/src/components/TransactionModal/IncomeForm.tsx
  - apps/web/src/components/TransactionModal/DetailBalanceNotice.tsx
  - apps/web/src/pages/login.tsx
  - apps/web/src/i18n/messages/zh-TW.json
  - apps/web/src/components/TransactionModal/PaidByDetailModal.tsx
  - apps/web/src/utils/genUuid.ts
  - apps/web/src/pages/index.tsx
  - apps/web/src/components/categorySettings/AddCategoryModal.tsx
  - apps/web/src/components/TransactionModal/formControlStyles.ts
  - apps/web/src/components/transaction/TransactionHero.tsx
  - apps/web-e2e/playwright.config.ts
  - apps/web/src/components/ui/button.tsx
  - apps/web/src/components/report/BookFilterSelector.tsx
  - apps/web/src/components/settlement/SettlementImageModal.tsx
  - apps/web/src/components/settlement/SettlementMarkdownModal.tsx
  - apps/web/src/components/ui/AppButton.tsx
  - apps/web/tailwind.config.js
  - AGENTS.md
  - apps/web/src/components/settlement/SettlementTransferModal.tsx
  - apps/web/src/components/categorySettings/CategorySettingsPage.tsx
  - apps/web/src/components/TransactionModal/SplitDetailModal.tsx
  - apps/web/src/components/accountBook/AccountBookMenu.tsx
  - apps/web/src/components/onboarding/OnboardingWelcomeModal.tsx
  - apps/web/src/components/AmountKeypad/calculation.ts
  - apps/web/src/components/layout/navbar.tsx
  - apps/web/src/pages/settings.tsx
  - apps/web/src/components/onboarding/TransactionTutorial.tsx
  - apps/web/src/components/accountBookSettings/UserSection.tsx
  - apps/web/src/components/onboarding/LanguageStep.tsx
  - apps/web/src/components/settlement/settlementModalStyles.ts
  - apps/web/src/components/TransactionModal/useAmountInputValue.ts
  - apps/web/src/components/settlement/UnsettledTransactionList.tsx
  - apps/web/src/components/onboarding/ProfileStep.tsx
  - apps/web/src/components/AmountKeypad/AmountKeypad.tsx
  - apps/web/src/i18n/messages/en-US.json
  - apps/web/src/components/settlement/SettlementRecordDetail.tsx
  - apps/web/src/components/TransactionModal/DetailAmountRow.tsx
  - apps/web/src/components/TransactionModal/ExpenseForm.tsx
  - apps/web/src/components/onboarding/OnboardingTutorial.tsx
  - apps/web/src/components/TransactionModal/TransactionModal.tsx
  - apps/web/src/pages/account-books/[id]/settlement/[recordId].tsx
tests:
  - apps/web-e2e/src/transactions.spec.ts
  - apps/web/src/components/AmountKeypad/AmountKeypad.test.tsx
  - apps/web/specs/useAmountInputValue.spec.ts
  - apps/web-e2e/src/account-book-menu-mobile.spec.ts
  - apps/web-e2e/src/category-icons.spec.ts
  - apps/web/specs/onboardingPresentation.spec.tsx
  - apps/web/specs/userStore.spec.ts
  - apps/web-e2e/src/transaction-modal-mobile.spec.ts
  - apps/web/specs/settlementPage.spec.tsx
  - apps/web/specs/settlementModals.spec.tsx
  - apps/web/specs/amountKeypadBrowserBuild.spec.ts
  - apps/web/src/components/AmountKeypad/AmountDetailDialogs.test.tsx
  - apps/web-e2e/src/onboarding.spec.ts
  - apps/web/specs/AppButton.spec.tsx
  - apps/web/specs/accountBookSettings.spec.tsx
  - apps/web/specs/transactionFormTags.spec.tsx
  - apps/web/src/components/AmountKeypad/calculation.test.ts
-->

---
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

<!-- @trace
source: custom-amount-keypad
updated: 2026-12-31
code:
  - apps/web/src/components/settlement/SettlementConfirmModal.tsx
  - apps/web/src/components/TransactionModal/CategorySelector.tsx
  - apps/web/src/components/TransactionModal/IncomeForm.tsx
  - apps/web/src/components/TransactionModal/DetailBalanceNotice.tsx
  - apps/web/src/pages/login.tsx
  - apps/web/src/i18n/messages/zh-TW.json
  - apps/web/src/components/TransactionModal/PaidByDetailModal.tsx
  - apps/web/src/utils/genUuid.ts
  - apps/web/src/pages/index.tsx
  - apps/web/src/components/categorySettings/AddCategoryModal.tsx
  - apps/web/src/components/TransactionModal/formControlStyles.ts
  - apps/web/src/components/transaction/TransactionHero.tsx
  - apps/web-e2e/playwright.config.ts
  - apps/web/src/components/ui/button.tsx
  - apps/web/src/components/report/BookFilterSelector.tsx
  - apps/web/src/components/settlement/SettlementImageModal.tsx
  - apps/web/src/components/settlement/SettlementMarkdownModal.tsx
  - apps/web/src/components/ui/AppButton.tsx
  - apps/web/tailwind.config.js
  - AGENTS.md
  - apps/web/src/components/settlement/SettlementTransferModal.tsx
  - apps/web/src/components/categorySettings/CategorySettingsPage.tsx
  - apps/web/src/components/TransactionModal/SplitDetailModal.tsx
  - apps/web/src/components/accountBook/AccountBookMenu.tsx
  - apps/web/src/components/onboarding/OnboardingWelcomeModal.tsx
  - apps/web/src/components/AmountKeypad/calculation.ts
  - apps/web/src/components/layout/navbar.tsx
  - apps/web/src/pages/settings.tsx
  - apps/web/src/components/onboarding/TransactionTutorial.tsx
  - apps/web/src/components/accountBookSettings/UserSection.tsx
  - apps/web/src/components/onboarding/LanguageStep.tsx
  - apps/web/src/components/settlement/settlementModalStyles.ts
  - apps/web/src/components/TransactionModal/useAmountInputValue.ts
  - apps/web/src/components/settlement/UnsettledTransactionList.tsx
  - apps/web/src/components/onboarding/ProfileStep.tsx
  - apps/web/src/components/AmountKeypad/AmountKeypad.tsx
  - apps/web/src/i18n/messages/en-US.json
  - apps/web/src/components/settlement/SettlementRecordDetail.tsx
  - apps/web/src/components/TransactionModal/DetailAmountRow.tsx
  - apps/web/src/components/TransactionModal/ExpenseForm.tsx
  - apps/web/src/components/onboarding/OnboardingTutorial.tsx
  - apps/web/src/components/TransactionModal/TransactionModal.tsx
  - apps/web/src/pages/account-books/[id]/settlement/[recordId].tsx
tests:
  - apps/web-e2e/src/transactions.spec.ts
  - apps/web/src/components/AmountKeypad/AmountKeypad.test.tsx
  - apps/web/specs/useAmountInputValue.spec.ts
  - apps/web-e2e/src/account-book-menu-mobile.spec.ts
  - apps/web-e2e/src/category-icons.spec.ts
  - apps/web/specs/onboardingPresentation.spec.tsx
  - apps/web/specs/userStore.spec.ts
  - apps/web-e2e/src/transaction-modal-mobile.spec.ts
  - apps/web/specs/settlementPage.spec.tsx
  - apps/web/specs/settlementModals.spec.tsx
  - apps/web/specs/amountKeypadBrowserBuild.spec.ts
  - apps/web/src/components/AmountKeypad/AmountDetailDialogs.test.tsx
  - apps/web-e2e/src/onboarding.spec.ts
  - apps/web/specs/AppButton.spec.tsx
  - apps/web/specs/accountBookSettings.spec.tsx
  - apps/web/specs/transactionFormTags.spec.tsx
  - apps/web/src/components/AmountKeypad/calculation.test.ts
-->