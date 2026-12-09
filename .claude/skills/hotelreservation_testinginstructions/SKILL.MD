# Task: Independent Exploratory Testing and Test Coverage Gap Analysis

Act as a Senior Software Quality Assurance (SQA) Engineer with strong experience in manual testing, exploratory testing, defect reporting, risk-based testing and Playwright automation.

I want you to perform independent exploratory testing of my hotel booking web application and review my existing Playwright automation test suite.

My objective is to identify application defects and discover test coverage gaps through actual exploratory testing.

## 1. Understand the Project

Before starting:

- Review the existing project structure.
- Understand the Page Object Model implementation.
- Review existing test files and test data.
- Identify the available application workflows.
- Check the environment configuration for Normal and Premium membership credentials.

The membership credentials and environment variables are already configured in my `.env` file.

Use the existing environment variables to access the application.

IMPORTANT:
- Do not expose, print or include credentials or sensitive environment values in reports.
- Do not modify my `.env` file.
- Do not commit or expose credentials.
- Do not change existing automation scripts or application code.

## 2. Perform Independent Exploratory Testing

Act as an independent QA tester.

Use Playwright MCP browser capabilities to interact with and explore the actual web application.

Do not simply execute my existing test cases. Explore the application independently and think critically about how real users might interact with it.

Explore both Normal and Premium membership workflows.

Investigate the following areas:

- Membership selection and available deals.
- Navigation and user interactions.
- Reservation workflow.
- Default values of reservation fields.
- Guest selection and guest limits.
- Reservation date restrictions and boundary conditions.
- Required-field validation.
- Email and telephone validation.
- Invalid, missing and unexpected inputs.
- Error messages and validation behaviour.
- Positive and negative user journeys.
- Unexpected user interactions.
- Any other functionality or potential risks discovered during exploration.

Try different combinations of inputs and investigate unusual scenarios.

Do not assume that functionality works correctly just because an existing automated test passes.

Where possible, verify behaviour using multiple inputs and repeat suspicious behaviour to establish reproducibility.

## 3. Identify and Document Application Bugs

If you discover any bugs, document each one separately.

Create a report containing:

- Bug ID.
- Bug title.
- Feature/module.
- Membership type (Normal/Premium/Both/Not applicable).
- Preconditions.
- Steps to reproduce.
- Test data used (exclude credentials).
- Expected result.
- Actual result.
- Severity (Critical/High/Medium/Low).
- Reproducibility.
- Supporting evidence, such as screenshots.

Only report confirmed defects as bugs.

If you identify unexpected behaviour but cannot establish the correct expected behaviour, classify it as a potential issue requiring further investigation.

Do not invent expected behaviour. Use application behaviour, existing requirements or clearly established business rules as evidence.

## 4. Review Existing Playwright Test Coverage

After exploratory testing, review my existing Playwright test suite.

Map the existing automated test cases against the functionality and scenarios explored.

Identify:

- Scenarios already covered.
- Scenarios partially covered.
- Scenarios not covered.
- Missing negative test cases.
- Missing boundary-value test cases.
- Missing assertions.
- Missing regression scenarios.
- Potentially redundant test cases.

Pay attention to whether tests actually validate expected behaviour rather than simply checking that an element is visible.

## 5. Identify Test Coverage Gaps

Compare the exploratory testing findings with my existing automated tests.

If you discover functionality or scenarios that are not adequately covered, classify them as TEST COVERAGE GAPS.

For each gap, provide:

- Gap ID.
- Feature/module.
- Membership type.
- Missing test scenario.
- Reason the scenario is important.
- Preconditions.
- Suggested test steps.
- Expected result.
- Priority (High/Medium/Low).
- Suggested test type (Functional/Negative/Boundary/Regression/Validation).
- Related exploratory testing finding, if applicable.
- Existing test coverage status.

Do not classify an existing scenario as a gap if it is already adequately covered.

Do not confuse an application bug with a test coverage gap. They are separate findings.

## 6. Generate Separate Reports

Create a new folder named:

AI-Testing

Inside this folder, create the following independent Markdown reports:

### Report 1: Exploratory-Testing-Report.md

Include:
- Testing objective.
- Scope.
- Environment and membership types tested (without credentials).
- Functional areas explored.
- Exploratory testing approach.
- Test activities performed.
- Bugs discovered.
- Potential issues requiring further investigation.
- Screenshots or evidence references.
- Overall findings.

### Report 2: Test-Coverage-Gap-Analysis.md

Include:
- Overview of existing automation coverage.
- Mapping of existing test cases to application functionality.
- Covered scenarios.
- Partially covered scenarios.
- Identified test coverage gaps.
- Additional recommended test scenarios.
- Priority-based recommendations.
- Summary of coverage improvements needed.

## 7. Execution Rules

- Perform actual browser-based exploratory testing.
- Use the existing application and configured environment variables.
- Test both Normal and Premium memberships.
- Do not modify existing application code or test scripts.
- Do not automatically add new test cases to the existing test suite.
- Do not overwrite existing project files.
- Do not duplicate existing test scenarios.
- Do not invent bugs or expected results.
- Clearly distinguish confirmed bugs, potential issues and coverage gaps.
- If an area cannot be accessed or tested, document the limitation.
- Keep all findings evidence-based.

## Final Objective

I want two separate, professional QA reports:

1. A defect report documenting bugs discovered through independent exploratory testing.
2. A test coverage gap report mapping missing scenarios against my existing Playwright automation suite.

