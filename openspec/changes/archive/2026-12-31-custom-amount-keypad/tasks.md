## 1. Calculator and integration

- [x] 1.1 Evaluate and confirm amount edits with decimal arithmetic and a shared amount editing session. Verify arithmetic precedence, fractional rounding, and invalid expressions with focused unit tests.
- [x] 1.2 Activate the amount keypad in all five field types, stage amount changes, and preserve the owning form and guided flow. [after: 1.1] Verify TypeScript and mobile browser coverage of opening, evaluating, confirming, and cancelling.

- [x] 1.3 Evaluate and confirm amount edits during a Shared amount editing session when switching between members. Verify that valid edits survive, invalid edits keep focus on the current member, and cancelling discards the active edit in AmountDetailDialogs tests. [after: 1.1]

## Verification evidence

- TypeScript and the Web unit and integration suites passed, including calculation, member switching, original form submission, and settlement transfer confirmation.
- A regression test compiles the calculator using the Next.js client Babel configuration and checks direct decimal entry and arithmetic rounding. It reproduces the BigInt crash before the fix and passes afterward.
- Playwright discovered both touch projects. WebKit aborted during startup and Chromium could not register its macOS Mach port. Neither project reached the test body.
- The requester subsequently confirmed completing manual verification in a mobile browser.
