# Test Coverage Gap Analysis: HOTEL PLANISPHERE Playwright Suite

This report compares the existing Playwright suite (as of 9 December 2026) with the behaviour seen during exploratory testing (`Exploratory-Testing-Report.md`). **No test code was changed.** Everything below is a recommendation.

Each finding falls into one of three categories:

- **Bugs** (BUG-xx): defects in the application. They are listed in the exploratory report.
- **Test-quality issues** (TQ-xx): problems in existing tests that make them weaker than their names suggest.
- **Coverage gaps** (GAP-xx): missing tests, grouped in section 4 by whether the new test would fail today (bug), needs a product decision (potential issue), or would pass today.

---

## 1. Current automation coverage

| Area | Files | Tests | Projects / browsers |
|---|---|---|---|
| Login (setup) | `tests/auth/auth.setup.js` | 2 (Normal, Premium) | `setup` |
| Normal membership reservation | `tests/normal_membership/normal_membershipdeals.spec.js` + `pages/normaldeals.js`, `pages/normalreservation.js` | 8 tests × 2 plans ("Plan with special offers", "With dinner") = 16 | Chromium, Firefox, WebKit |
| Premium membership reservation | `tests/premium_membership/premium_membershipdeals.spec.js` + `pages/premiumdeals.js`, `pages/premiumreservation.js` | 8 tests × 2 plans ("Plan with special offers", "Premium plan") = 16 | Chromium, Firefox, WebKit |
| Sign up | `tests/signup_memberships/signup_normal.spec.js`, `signup_premium.spec.js` | 5 + 5 = 10 | Chromium |
| Sample | `tests/example.spec.js` | 2 | Not run: no project's `testMatch` includes this file |

**Good things already in place:**
- A Page Object Model.
- Plan names driven by test data.
- Login reused through `storageState`.
- Limits read from the plan description instead of hard-coded.
- Error messages located inside each field's own `.form-group`.
- The weekend surcharge calculated in the test itself.
- A documented fix for a flaky sign-up test (`waitForLoadState('load')`).

## 2. Mapping: existing tests vs application behaviour

| # | Behaviour | Existing test(s) | Status |
|---|---|---|---|
| 1 | Defaults: check-in = tomorrow, stay = 1, guests = plan minimum, name filled in | `verify default values of required fields` (N, P) | ✅ Covered |
| 2 | Empty check-in, stay, guests and name show "Please fill out this field." | `Verify validations for required fields if leave empty` (N, P) | ✅ Covered |
| 3 | Guests above the maximum | `…guest count is greater than max value` (N, P) | ✅ Covered |
| 4 | Stay above the maximum | `…stay is greater than max value` (N, P) | ✅ Covered |
| 5 | Guests / stay below the minimum (0, negative; Premium plan minimum 2) | none | ❌ Not covered (GAP-05) |
| 6 | Decimal guests / stay ("Please enter a valid value.") | none | ❌ Not covered (GAP-05) |
| 7 | Email confirmation filled in from the member profile | `Verify if confirmation is by email…` (N, P) | ✅ Covered |
| 8 | Invalid phone format | `Verify validation must be shown if requested format is invalid` (N, P): only 12 digits | 🟡 Partial (GAP-08) |
| 9 | Valid phone (11 digits) accepted; invalid / empty email rejected | none | ❌ Not covered (GAP-08) |
| 10 | Check-in more than 3 months ahead rejected | `Verify reservation can only be made within 3 months` (N, P) | 🟡 **Asserts nothing** (TQ-01) |
| 11 | Check-in on the last allowed day (+90) accepted; today and past dates rejected | none | ❌ Not covered (GAP-03) |
| 12 | Dates that don't exist / invalid date formats | none | ❌ Not covered (GAP-01, BUG-01) |
| 13 | Name made only of spaces | none | ❌ Not covered (GAP-02, BUG-02) |
| 14 | Total for weekday and weekend stays | `Verify total bill calculation…` (N, P): max stay and max guests only, starting tomorrow | 🟡 Partial (TQ-03, GAP-06) |
| 15 | Additional plans (Breakfast per night; Early check-in and Sightseeing once) | none | ❌ Not covered (GAP-06) |
| 16 | Confirmation page shows the correct dates, guests, options, name, contact method and total | only checks that the "Confirm Reservation" text is visible | 🟡 Partial (TQ-04, GAP-07) |
| 17 | Reservation completes ("Thank you for reserving.") | same test as row 14 | ✅ Covered (email contact only) |
| 18 | Plans shown to each membership type (Normal 9 / Premium 10) | none | ❌ Not covered (GAP-04) |
| 19 | Direct URLs blocked: Premium plan as Normal, invalid `plan-id`, `confirm.html` without a form | none | ❌ Not covered (GAP-04) |
| 20 | Special request limited to 140 characters | none | ❌ Not covered (GAP-09) |
| 21 | Sign up: required fields | `check validation error must be shown for all required fields` ×2 | ✅ Covered (duplicated, TQ-06) |
| 22 | Sign up: password shorter than 8 characters | ×2 | ✅ Covered |
| 23 | Sign up: phone shorter or longer than 11 digits | ×2 each | ✅ Covered |
| 24 | Sign up: invalid email format, passwords not matching | none | ❌ Not covered (GAP-10; related to PI-07) |
| 25 | Sign up: success | `Test successful signup…` ×2: never clicks submit or checks anything | 🟡 **Asserts nothing** (TQ-05) |
| 26 | Date-picker popup covering the form | none | ⚪ Risk to stability (see GAP-11) |

**Summary:** 26 behaviours → **9 covered, 5 partial, 11 not covered, 1 stability risk**.

> Login and logout tests (empty fields, wrong password, logout) are **out of scope on purpose**: the project owner chose not to automate them. Login is only used as setup.

---

## 3. Test-quality issues in existing tests

These tests run and pass, but they check less than their names suggest.

| ID | Location | Issue | Impact | Recommendation |
|---|---|---|---|---|
| **TQ-01** | `normalreservation.js` and `premiumreservation.js`, `verifyReservationWithin3Months()` | `).toBeVisible` is missing the `()`, so the assertion **never runs**. | The "3 months" tests always pass, even if the rule breaks. | Change it to `.toBeVisible()`. Also check that the form can't be submitted. |
| **TQ-02** | `auth.setup.js` | The check that login succeeded is commented out. | If login fails, an empty session is saved and the member tests fail later with confusing errors. | Check that the `Mypage` / `Logout` link is visible before saving `storageState`. |
| **TQ-03** | `calculatebill()` (N, P) | Uses the maximum stay and guests on purpose, so the stay crosses a weekend whenever the plan allows it, and works out the expected total for whatever day it runs. This is correct on any date. The limit: plans with a short maximum (e.g. 3 nights) may cover only weekdays on some run days, so the weekend branch isn't guaranteed on every run. | Low. The test stays valid; only *which* price rule it checks changes with the run date. Weekend-only stays and additional plans are not checked. | Optional: add fixed-date cases (e.g. a stay starting next Saturday and one starting next Monday) so both branches run every time. |
| **TQ-04** | `submitreservation()` | Only checks that the text "Confirm Reservation" is visible. | Wrong dates, totals or names on the confirmation page (like BUG-01 and BUG-02) would not be detected. | Check the `#total-bill`, dates, guests, name and contact method shown on the confirmation page. |
| **TQ-05** | `signup_normal.spec.js` / `signup_premium.spec.js`, `Test successful signup…` | Clicking Submit and the success check are commented out, so the test only fills in the form. Both use a fixed email, so it would fail on a second run anyway. | Shows as "passed" without testing anything. | Generate a unique email (e.g. with a timestamp), submit, and check that My Page opens. Or mark the test `test.fixme`. |
| **TQ-06** | Sign-up specs | Normal and Premium validation tests are identical: membership type doesn't change validation, and the Premium test is titled "normal user". | 4 duplicate tests, plus a misleading title. | Merge into one spec and parametrise only the success test by membership type. |
| **TQ-07** | Normal and Premium pages and specs | `normalreservation.js` and `premiumreservation.js` are about 95% identical, and so are the two deals page objects. | Double maintenance: TQ-01 exists in both files. | One `ReservationPage` (the expected default guests and user name passed in as parameters) and one `PlansPage`. |
| **TQ-08** | `beforeEach` in both member specs | Hard-coded URL `https://hotel-example-site.takeyaqa.dev/en-US/plans.html`. | Ignores `baseURL` / `.env.qa`, so switching environment won't work. | Use `page.goto('plans.html')` with `baseURL`, or `process.env.base_URL`. |
| **TQ-09** | `tests/example.spec.js` | Leftover sample targeting playwright.dev, never run. | Clutter in the project. | Delete it. |

---

## 4. Test coverage gaps

Every gap below is a **missing test**: something the suite does not check today. A gap is about the test suite, not the website. The gaps are grouped by what the missing test would show **if it were written today**:

| Group | What the new test would show | Gaps |
|---|---|---|
| **A. Would fail today** | The website is broken here. These are the missing tests that let the bugs go unnoticed. | GAP-01 (BUG-01), GAP-02 (BUG-02) |
| **B. Needs a product decision first** | The expected result depends on a potential issue, so it must be agreed before the test is written. | GAP-03 (PI-03), GAP-06 (PI-02), GAP-08 (PI-05), GAP-10 (PI-06, PI-07), GAP-11 (PI-04) |
| **C. Would pass today** | The website works, but no test protects it from breaking later. | GAP-04, GAP-07, GAP-05, GAP-09 |

### A. Would fail today (linked to a confirmed bug)

#### GAP-01: Check-in date that doesn't exist / invalid date format
| Field | Detail |
|---|---|
| Feature | Reservation form, check-in date |
| Membership | Both |
| Why it matters | Related to **BUG-01**: the guest gets booked on a different date at a different price. |
| Preconditions | Reservation form open (plan 0) |
| Steps | 1. Type `13/45/2026` (then `02/30/2027`, `00/15/2027`) into check-in. 2. Click outside the field. 3. Click Confirm Reservation. |
| Expected | Error shown; the confirmation page does not open. Also: `abc` and `2026-12-15` show "Please enter a valid value." |
| Priority | **High** |
| Type | Negative / Validation |
| Related finding | BUG-01 |
| Current coverage | Not covered |

#### GAP-02: Name made only of spaces
| Field | Detail |
|---|---|
| Feature | Reservation form, Name |
| Membership | Both |
| Why it matters | Related to **BUG-02**: a booking can be completed with no name. |
| Steps | Type `"   "` in Name → set Confirmation to "None" → click Confirm Reservation. |
| Expected | "Please fill out this field." shown under Name; the confirmation page does not open. |
| Priority | **High** |
| Type | Negative / Validation |
| Related finding | BUG-02 |
| Current coverage | Not covered (only an empty name is tested) |

### B. Needs a product decision first (linked to a potential issue)

#### GAP-03: Edges of the check-in date window
| Field | Detail |
|---|---|
| Feature | Check-in date |
| Membership | Both |
| Why it matters | Only the date beyond the window is tested (and TQ-01 means even that check doesn't run). The edges where the rule changes are untested. |
| Steps (data-driven) | yesterday → "Please enter a date after tomorrow."; today → same message; tomorrow → valid; today+90 → valid with total shown; today+91 → "Please enter a date within 3 months." Calculate "today" in the browser's time zone (see note below). |
| Expected | As listed in each step. |
| Time-zone note | The site works out "tomorrow" and "+90 days" from the **browser's local clock** (`new Date()` in `reserve.js` and `validation.js`). Build expected dates the same way, or pin the browser with Playwright's `timezoneId` option, otherwise the edge tests can fail around midnight or when CI runs in another time zone. |
| Priority | **High** |
| Type | Boundary |
| Related finding | A7, PI-03 |
| Current coverage | Partial (and not actually checked, TQ-01) |

#### GAP-06: Total with additional plans and fixed dates
| Field | Detail |
|---|---|
| Feature | Total bill |
| Membership | Both |
| Why it matters | Money is calculated here. Additional plans are never tested, and on some run days short-stay plans only check the weekday price (TQ-03). |
| Steps (data-driven, fixed dates) | (a) 2 guests, 2 weekday nights, Breakfast → base + 2×2×$10. (b) same with Early check-in → base + 2×$10. (c) Sightseeing → base + 2×$10. (d) Saturday + Sunday only. (e) 1 weekday night, 1 guest. |
| Expected | E.g. plan 0, 2 guests, 2 weekday nights, Breakfast + Sightseeing = **$340.00**; Premium plan, Saturday start, 2 nights, 2 guests, Early check-in = **$520.00**. |
| Priority | **High** |
| Type | Functional / Regression |
| Related finding | A15, A16, PI-02 |
| Current coverage | Partial |

#### GAP-08: How to confirm (email / phone / none)
| Field | Detail |
|---|---|
| Feature | Contact method |
| Membership | Both |
| Why it matters | Only one invalid phone (12 digits) is tested. The valid paths and invalid emails are not tested. |
| Steps (data-driven) | Phone: 10 digits, letters, `123-4567-8901`, empty → error; 11 digits → accepted. Email: empty and `abc` → error; valid → accepted. "None" → email and phone fields disabled. Then complete a booking with phone contact. |
| Expected | Errors as listed; valid values reach the confirmation page. |
| Priority | Medium |
| Type | Validation / Negative |
| Related finding | A12, A13, PI-05 |
| Current coverage | Partial |

#### GAP-10: Sign up negative cases
| Field | Detail |
|---|---|
| Feature | Sign up |
| Membership | Not applicable |
| Why it matters | Would show the generic email message (PI-07) as soon as the product decides on it. Passwords that don't match is a basic sign-up rule. |
| Steps (data-driven) | Invalid emails (`not-an-email`, `abc@`, `@example.com`); confirm password different from password; future date of birth. |
| Expected | Email message: depends on the product decision (PI-07); an error for mismatched passwords; future date of birth: depends on the product decision (PI-06). |
| Priority | Medium |
| Type | Negative / Validation |
| Related finding | PI-07, PI-06 |
| Current coverage | Not covered |

#### GAP-11: Date-picker popup and form usability
| Field | Detail |
|---|---|
| Feature | Check-in date picker |
| Membership | Both |
| Why it matters | The open popup blocks clicks on the additional-plan checkboxes. Any future test that types a date and then ticks a plan will be flaky. |
| Steps | Type a date → tick Breakfast without clicking anywhere else. |
| Expected | Depends on the product decision (PI-04). For now, add a helper that closes the popup in the Page Object. |
| Priority | Low |
| Type | Regression / Stability |
| Related finding | PI-04 |
| Current coverage | Not covered |

### C. Would pass today (works now, no test protects it)

#### GAP-04: Plans visible to each user type and access control
| Field | Detail |
|---|---|
| Feature | Plans page, direct URLs |
| Membership | Normal / Premium |
| Why it matters | Business rule: Premium-only content must not reach Normal members. Nothing currently checks it. |
| Steps | 1. Check the list of plan titles shown to each membership type (Normal: 0, 2–9; Premium: all, including 1). 2. As Normal, open `reserve.html?plan-id=1`. 3. Open `plan-id=99`, `abc`, and `confirm.html` with no form. |
| Expected | Exact plan lists as above; each direct URL redirects to `index.html`. |
| Priority | **High** |
| Type | Functional / Regression (security) |
| Related finding | A1–A5 |
| Current coverage | Not covered |

#### GAP-07: Confirmation page details
| Field | Detail |
|---|---|
| Feature | Confirm Reservation page |
| Membership | Both |
| Why it matters | This is the last screen before booking. Bugs like BUG-01 and BUG-02 only show up here. |
| Steps | Fill the form with known data (dates, guests, options, name, email, special request) → click Confirm Reservation. |
| Expected | Total equals the form total; dates show "Month D, YYYY - Month D, YYYY. N night(s)"; guests, additional plans, name, "Email: …" and the special request all match what was entered. |
| Priority | **High** |
| Type | Functional / Regression |
| Related finding | A17 |
| Current coverage | Partial (TQ-04) |

#### GAP-05: Below-minimum and invalid numbers for guests and stay
| Field | Detail |
|---|---|
| Feature | Guests, Stay |
| Membership | Both (the Premium plan has minimum 2 guests) |
| Why it matters | Only the maximum is tested. The Premium plan's minimum of 2 is a membership-specific rule. |
| Steps (data-driven) | Guests and stay = 0, -1, 1.5; Premium plan guests = 1. |
| Expected | "Value must be greater than or equal to {min}." / "Please enter a valid value."; Total shows "-". |
| Priority | Medium |
| Type | Boundary / Negative |
| Related finding | A9, A10 |
| Current coverage | Not covered (maximum only) |

#### GAP-09: Special request limited to 140 characters
| Field | Detail |
|---|---|
| Feature | Special request |
| Membership | Both |
| Steps | Type 141+ characters; check the value length, then check the confirmation page. |
| Expected | Value stops at 140 characters; the confirmation page shows the 140-character text. |
| Priority | Low |
| Type | Boundary |
| Related finding | A14 |
| Current coverage | Not covered |

---

## 5. Priority recommendations

**Priority 1: fix false passes first (cheap, high value)**
1. TQ-01: add the missing `()` on `toBeVisible`.
2. TQ-02: check that login succeeded in `auth.setup.js`.
3. TQ-05: complete the successful sign-up tests or mark them `fixme`.

**Priority 2: high-risk gaps**

4. GAP-01, GAP-02: these tests will **fail until BUG-01 and BUG-02 are fixed**. Tag them (e.g. `@known-bug`) or use `test.fail()`.
5. GAP-03: edges of the check-in date window.
6. GAP-04: plan visibility and access control for each membership type.
7. GAP-06 + TQ-03: price tests with fixed dates and additional plans.
8. GAP-07 + TQ-04: check every detail on the confirmation page.

**Priority 3: wider coverage**

9. GAP-05, GAP-08, GAP-10.

**Priority 4: maintenance and polish**

10. TQ-06, TQ-07, TQ-08, TQ-09, GAP-09, GAP-11.

## 6. Coverage improvements needed

| Metric | Now | After the recommendations |
|---|---|---|
| Behaviours fully covered | 9 / 26 | 25 / 26 (PI-04 depends on a product decision) |
| Tests that run but check nothing | 2 kinds (3-month check, successful sign-up) | 0 |
| Negative / boundary cases | Maximum stay and guests, empty fields, 1 phone value | Minimum and maximum, decimals, date edges, dates that don't exist, spaces-only text, email/phone sets |
| Known bugs caught by a test | 0 / 2 | 2 / 2 |

**In short:** the suite covers "fill in the required fields" and "go over the maximum" well. It is weak where the risk is highest: **date correctness, money, what the confirmation page shows, and which membership can see which plans**. Two existing tests pass without checking anything. Fixing the test-quality issues and adding GAP-01 to GAP-07 would turn the suite from mostly happy-path checks into regression protection that would have caught both bugs found in this round.
