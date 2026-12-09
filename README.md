# Hotel Reservation – Playwright E2E Automation

End-to-end tests for the [HOTEL PLANISPHERE](https://hotel-example-site.takeyaqa.dev/en-US/) practice site, covering the **Normal** and **Premium** membership booking flows and sign-up. An extra **AI testing layer** (Claude + Playwright MCP) adds independent exploratory testing and a coverage gap analysis of this suite.

## Tech stack

Playwright Test · JavaScript · Page Object Model · `storageState` login · data-driven tests · dotenv · GitHub Actions

## Project structure

```
tests/
├─ auth/                 auth.setup.js – logs in once per membership and saves the session
├─ normal_membership/    deal tests for Normal members
├─ premium_membership/   deal tests for Premium members
├─ signup_memberships/   sign-up validation tests
├─ pages/                page objects (deals + reservation, per membership)
└─ testdata/             deal names, guest counts and sign-up data
AI-Testing/              AI exploratory testing reports + screenshot evidence
.claude/skills/          testing instructions used by the AI
playwright.config.js     projects per membership × browser
.env.qa                  base URL + demo member logins
```

## What is tested

**Membership deals** – 8 scenarios per deal, for Normal (*Plan with special offers*, *With dinner*) and Premium (*Plan with special offers*, *Premium plan*), in Chromium, Firefox and WebKit:

1. Default values of the required fields
2. Required-field messages when fields are empty
3. Guest count above the plan maximum
4. Stay length above the plan maximum
5. Email confirmation pre-filled with the member's email
6. Invalid phone format message
7. Reservation allowed only within 3 months
8. Total bill for weekday and weekend nights, then submit the booking

**Sign up** – required fields, password shorter than 8 characters, phone shorter / longer than 11 digits, successful sign-up.

## Getting started

```bash
npm ci
npx playwright install
```

Run all tests, or a single project:

```bash
npx playwright test
npx playwright test --project=normal_chromium
npx playwright show-report
```

The `setup` project runs first and saves a login session for each membership in `tests/auth/`, so the deal tests start already logged in.

> The site works out "tomorrow" and the 3-month limit from the browser's **local time zone**, so date-based expectations follow your own time zone.

## AI testing layer

Using a project skill (`.claude/skills/`) and Playwright MCP, Claude explored the live site as a Normal and a Premium member, without changing any test code. The results are in [`AI-Testing/`](AI-Testing):

- [**Exploratory-Testing-Report.md**](AI-Testing/Exploratory-Testing-Report.md) – 2 confirmed bugs and 7 potential issues, with steps and screenshots.
- [**Test-Coverage-Gap-Analysis.md**](AI-Testing/Test-Coverage-Gap-Analysis.md) – 11 missing tests, grouped by whether they would fail today, need a product decision, or would pass today.

## CI

GitHub Actions ([`.github/workflows/playwright.yml`](.github/workflows/playwright.yml)) runs the suite on every push and pull request to `main`/`master` and uploads the HTML report as an artifact.
