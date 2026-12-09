# Exploratory Testing Report: HOTEL PLANISPHERE

| Item | Detail |
|---|---|
| Application | HOTEL PLANISPHERE (practice site for test automation) |
| Environment | QA (`base_URL` from `.env.qa`), public demo site, `en-US` locale |
| Browser | Chromium via Playwright MCP |
| Test date | 9 December 2026 (so the default check-in date is 10 Dec 2026) |
| Time zone | The site calculates "tomorrow" and the 3-month limit from the **browser's local clock**, so the default check-in date is always tomorrow in the tester's own time zone. |
| Tester | AI-assisted exploratory testing (Claude + Playwright MCP), with the project owner handling logins |
| User types covered | Normal member, Premium member |
| Credentials | Not shown in this report. The project owner logged in by hand in the test browser. |

---

## 1. Objective

The aim was to explore the reservation website independently, without following the existing automated tests step by step. The goal was to find:

- confirmed defects,
- behaviour that looks wrong but has no confirmed requirement (potential issues),
- information to feed the separate coverage gap analysis (`Test-Coverage-Gap-Analysis.md`).

## 2. Scope

**In scope**

- Plans page: which plans each user type can see, plan cards, and the "Reserve room" links
- Reservation form: default values, check-in date, stay length, guest count, additional plans, name, how to confirm (email or phone), special request
- Total bill calculation: weekday and weekend nights, additional plans
- Confirmation page and final submission ("Thank you for reserving.")
- Access control: Normal members opening the Premium-only plan; invalid plan IDs; opening the confirmation page directly
- Sign up page: field validation (no account was created)
- Login page: submitting with empty fields

**Out of scope / limitations**

- **Logging in with credentials:** I did not type any password. The project owner logged in as Normal, then Premium, in the test browser.
- **Creating accounts:** I did not complete any sign-up, so the success path of Sign up was not tested.
- **My Page:** I only checked the field labels. Changing profile details, the "Icon Setting" option and "Delete Account" were not used, because they change or delete the real test accounts.
- **Login and logout tests:** out of scope on purpose (the project owner chose not to automate them). Only empty-field submission was tried (A21).
- **Other browsers and languages:** only Chromium and the `en-US` pages were tested.

## 3. Approach

- **Session-based exploration.** I ran two sessions (Normal, Premium) and tried each page with different inputs.
- **Boundary value analysis:**
  - stay length and guest count at min-1, min, max and max+1;
  - check-in date at yesterday, today, tomorrow, +90 days and +91 days.
- **Equivalence partitioning and invalid input:**
  - dates that don't exist (`13/45/2026`, `02/30/2027`, `00/15/2027`) and other date formats (`2026-12-15`, `abc`);
  - decimals and negative numbers;
  - names made only of spaces;
  - badly formatted emails and phone numbers;
  - special requests longer than 140 characters.
- **Checking my own calculations.** For every total I worked out the expected amount by hand first, then compared it with the site.
- **Checking each result twice:**
  - Each suspected bug was repeated at least 3 times, with different data and as different user types.
  - I tried my steps in a fresh browser tab before blaming the site, so problems caused by the test tool were not reported as bugs.
- **Reading the page code.** I looked at input attributes (`min`, `max`, `pattern`, `required`) and the page's `reserve.js` script. This helped me tell where a rule is enforced (browser or page script) and avoid guessing the expected behaviour.

## 4. Activities and results

| # | Area | Activity | Result |
|---|---|---|---|
| A1 | Plans (Normal) | Listed the visible plans | 9 plans: adds "With dinner" (2) and "Economical" (3). Premium plan (1) hidden. ✅ |
| A2 | Plans (Premium) | Listed the visible plans | All 10 plans, including "Premium plan" (1). ✅ |
| A3 | Access control | Opened `reserve.html?plan-id=1` (Premium plan) as Normal | Redirected to Home. ✅ |
| A4 | Invalid plan IDs | Opened `plan-id=99`, `-1`, `abc` | Redirected to Home. ✅ |
| A5 | Direct URL | Opened `confirm.html` without filling the form | Redirected to Home. ✅ |
| A6 | Defaults | Checked default values for each plan and user type | Check-in = tomorrow, stay = 1, guests = plan minimum (1, or 2 for Premium plan / For honeymoon). Name and email filled in from the member profile. ✅ |
| A7 | Check-in date | Empty, yesterday, today, +90, +91, `abc`, ISO format | Empty: "Please fill out this field." Past/today: "Please enter a date after tomorrow." +91: "Please enter a date within 3 months." `abc` and ISO format: "Please enter a valid value." ✅ (but see PI-03) |
| A8 | Check-in date | Dates that don't exist | ❌ Accepted and changed to a different date (**BUG-01**) |
| A9 | Stay length | 0, -1, 1.5, max, max+1, 999999 | Correct min/max/step messages. ✅ |
| A10 | Guest count | 0, -1, 1.5, min-1 (Premium plan), max, max+1 | Correct messages, e.g. "Value must be greater than or equal to 2." on the Premium plan. ✅ |
| A11 | Name | Only spaces | ❌ Accepted; the confirmation page shows an empty name (**BUG-02**) |
| A12 | Contact by email | Empty, `abc`, `a@b`, valid | Empty and `abc` rejected. `a@b` accepted (standard browser email check; see PI-05). ✅ |
| A13 | Contact by phone | 10, 11, 12 digits, letters, with dashes, empty | Only exactly 11 digits accepted. ✅ |
| A14 | Special request | Typed 200 characters | Stops at 140 characters. ✅ |
| A15 | Total bill | Weekday, weekend, maximum stay, maximum guests, each additional plan | Totals match the hand calculations (examples below). ✅ |
| A16 | Additional plans | Each option alone, 1 night vs 2 nights | Breakfast is charged per guest **per night**; Early check-in and Sightseeing per guest **once** (PI-02) |
| A17 | Confirm and submit | Full booking with options, email and special request | All details shown correctly on the confirmation page. "Thank you for reserving." appears. ✅ |
| A18 | Room details | Checked the room-details frame for plans 0, 4, 5, 8 | Room type matches the plan card. Room capacity conflicts with guest limits (PI-01) |
| A19 | Date picker | Typed a date, then tried to tick an additional plan | The date-picker popup stays open and covers the checkboxes (PI-04) |
| A20 | Sign up | Invalid emails, name of spaces, future date of birth | Generic "non-empty" message for invalid emails (PI-07). Future date of birth accepted (PI-06) |
| A21 | Login | Submitted with empty fields | "Please fill out this field." under both fields. ✅ |

**Total bill calculations checked**

| Plan | Input | Expected (worked out by hand) | Shown |
|---|---|---|---|
| Plan with special offers ($70) | 1 guest, 9 nights from Thu 10 Dec (7 weekday + 2 weekend nights) | 7×70 + 2×87.50 = **$665.00** | $665.00 ✅ |
| Plan with special offers ($70) | 9 guests, 1 weekday night | 9×70 = **$630.00** | $630.00 ✅ |
| Plan with special offers ($70) | 2 guests, 2 weekday nights, Breakfast + Sightseeing | 280 + 40 + 20 = **$340.00** | $340.00 ✅ |
| With dinner ($85), Normal | 2 guests, 3 nights from Sat 12 Dec, Breakfast | (85×1.25×2×2) + (85×2) + (10×2×3) = **$655.00** | $655.00 ✅ |
| Premium plan ($100), Premium | 2 guests, 2 nights from Sat 12 Dec, Early check-in | 100×1.25×2×2 + 10×2 = **$520.00** | $520.00 ✅ |

---

## 5. Confirmed bugs

### BUG-01: Check-in date accepts dates that don't exist and silently changes them to a different date

| Field | Detail |
|---|---|
| Feature/module | Reservation form, check-in date |
| Membership type | Both (Normal, Premium) |
| Severity | **High**. The guest is booked on a date they never chose, and the price can change (a weekend surcharge was added). |
| Reproducibility | 100%: every try, with 3 different dates, as both Normal and Premium members |
| Preconditions | Reservation form open for any plan, e.g. `reserve.html?plan-id=0` |

**Steps to reproduce**
1. Open the reservation form for "Plan with special offers".
2. Clear **Check-in** and type `13/45/2026`.
3. Click outside the field.
4. Look at the error under the field and at the **Total**.
5. Enter any name, set **Confirmation** to "None" and click **Confirm Reservation**.

**Test data and results**

| Typed date | Error shown? | Total | Date on confirmation page |
|---|---|---|---|
| `13/45/2026` | None | $87.50 (weekend surcharge added) | **February 14, 2027** (a Sunday) |
| `02/30/2027` | None | $70.00 | **March 2, 2027** |
| `00/15/2027` | None | $70.00 | **December 15, 2026** |

**Expected result:** a date that doesn't exist on the calendar is rejected with an error message, the way the field already rejects `abc` ("Please enter a valid value.") and dates outside the allowed range. The booking cannot go ahead.

**Actual result:** the date is treated as valid. The page rolls it over to another date (month 13 becomes the next year; day 45 or Feb 30 spills into the next month). The total is recalculated for that new date, and the booking reaches the confirmation page.

**Evidence:** `evidence/BUG-01a-invalid-date-accepted-form.png`, `evidence/BUG-01b-invalid-date-confirm-page.png`

---

### BUG-02: Name made only of spaces passes the "required" check

| Field | Detail |
|---|---|
| Feature/module | Reservation form, Name (required) |
| Membership type | Both (Normal, Premium) |
| Severity | **Medium**. A booking can be submitted with no guest name. |
| Reproducibility | 100%: 2 out of 2 tries (Normal on plan 2, Premium on plan 1) |
| Preconditions | Reservation form open |

**Steps to reproduce**
1. Open any reservation form.
2. Clear **Name** and type three spaces.
3. Set **Confirmation** to "None" and click **Confirm Reservation**.
4. On the confirmation page, click **Submit Reservation**.

**Expected result:** Name is marked *required* on the form, so a value made only of spaces should be rejected with "Please fill out this field.", the same message as an empty name.

**Actual result:** no error is shown. The confirmation page shows an empty **Name**, and the booking is completed with "Thank you for reserving."

**Evidence:** `evidence/BUG-02-blank-name-confirm-page.png`

---

## 6. Potential issues (need a requirement or product decision)

These are not reported as bugs, because I found no written rule that defines the correct behaviour.

| ID | Observation | Why it matters | Evidence / data | Suggested question for the product owner |
|---|---|---|---|---|
| PI-01 | Guest limits are higher than the room capacity shown for the plan. "Staying without meals" and "Business trip" use a **Single room (1 person)** but allow **1–2 guests**. "Plan with special offers" uses a **Standard Twin (2 persons)** but allows **1–9 guests**. | Could overbook a room | The room-details frame on the reservation page vs the plan description | Is "guests" per room, or can a booking cover several rooms? |
| PI-02 | Additional plans are labelled "$10.00 per guest", but **Breakfast is charged per guest per night**, while Early check-in and Sightseeing are charged once per guest. | The displayed price isn't clear | 2 guests: Breakfast $160 (1 night) → $320 (2 nights). Sightseeing $160 → $300. | Should the label say "Breakfast: per night"? |
| PI-03 | Choosing today or yesterday shows "Please enter a date **after** tomorrow", but **tomorrow itself is accepted** (and is the default). | The message contradicts the rule | Date tests in A7 | Should it read "tomorrow or later"? |
| PI-04 | After a date is typed, the jQuery-UI date-picker popup stays open and **covers the Additional plans checkboxes** until the user clicks somewhere else. | Usability problem, and a cause of flaky tests (Playwright: "ui-datepicker-div intercepts pointer events") | `evidence/OBS-datepicker-overlay-blocks-fields.png` | Should the popup close after a date is typed? |
| PI-05 | Contact email `a@b` (no dot in the domain) is accepted. | Confirmations may go to an address that can't receive mail | A12 | Is the browser's standard email check enough? |
| PI-06 | Sign up accepts a **date of birth in the future** (2030-01-01) without an error. A name of spaces also passes the first check (the form was not submitted). | Bad data in profiles | A20 | Should date of birth be limited to past dates? |
| PI-07 | On Sign up, an email that is filled in but invalid (`not-an-email`, `abc@`, `@example.com`, `a b@example.com`) shows **"Please enter a non-empty email address."** The browser itself gives the specific reason (e.g. "Please enter a part following '@'."). Happened 4 out of 4 times. | Message may confuse users; no data is affected | `evidence/PI-07-signup-invalid-email-message.png` | The site's validation seems to use one generic message for every email error, so this may be by design. Should invalid formats get their own message? |

> **Test-environment note (not a defect):** during the Premium session, the additional-plan checkboxes in one browser tab stopped responding to any click or key press. The same steps worked in a fresh tab with the same login, and the page script `reserve.js` has no code that blocks these checkboxes. I treated it as a problem with the test browser and did **not** report it as a bug.

## 7. Evidence

| File | Shows |
|---|---|
| `evidence/BUG-01a-invalid-date-accepted-form.png` | `13/45/2026` with no error and the total recalculated |
| `evidence/BUG-01b-invalid-date-confirm-page.png` | Confirmation page showing February 14, 2027 |
| `evidence/BUG-02-blank-name-confirm-page.png` | Confirmation page with an empty Name |
| `evidence/PI-07-signup-invalid-email-message.png` | Generic email message on Sign up (PI-07) |
| `evidence/OBS-datepicker-overlay-blocks-fields.png` | Date-picker popup covering the form (PI-04) |
| `evidence/OBS-normal-member-plans.png` | Plans visible to a Normal member |
| `evidence/OBS-premium-member-plans.png` | Plans visible to a Premium member |

## 8. Overall findings

- **Overall the reservation flow is solid.** The number limits (stay length, guest count), the 3-month booking window, the phone format, the special-request limit, access control for member plans, and the price calculation (weekend surcharge and additional plans) all behaved correctly for every input I tried.
- **The biggest risk is check-in date validation (BUG-01).** The field checks the format and the allowed range, but not whether the date actually exists. That leads to wrong booking dates and wrong prices without any warning.
- **Text inputs aren't trimmed (BUG-02, PI-06):** a value of only spaces counts as filled in.
- **The rules on screen don't always match the real behaviour (PI-01, PI-02, PI-03).** These need a product decision before they can be called bugs.
- **Problems found so far: 2 confirmed bugs (1 High, 1 Medium) and 7 potential issues.**
