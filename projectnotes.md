## Setting Up Environment Variables in Playwright

### 1. Install dotenv

First, install the `dotenv` package to load environment variables from `.env` files.

```bash
npm install dotenv
```

### 2. Configure environment variables in Playwright config

Since I currently have only one environment (QA), I can directly specify its file path:

```javascript
dotenv.config({
  path: path.resolve(__dirname, 'env/.env.qa')
});
```

However, if I have multiple environments (QA, Staging, Production), I can make the configuration dynamic:

```javascript
const environment = process.env.ENVIRONMENT || 'qa';

dotenv.config({
  path: path.resolve(__dirname, `env/.env.${environment}`)
});
```

**How does this work?**

- `process.env.ENVIRONMENT` reads the environment variable passed from the terminal.
- `|| 'qa'` sets QA as the default environment if no environment is specified.
- The selected environment name is used to determine which `.env` file to load.

For example, if the environment is `staging`, Playwright loads `env/.env.staging`.

### 3. Select the environment from the terminal

I can specify which environment I want to execute my tests against directly in the terminal.

For example, in Windows PowerShell:

```powershell
$env:ENVIRONMENT="qa"
npx playwright test
```

Or:

```powershell
$env:ENVIRONMENT="staging"
npx playwright test
```

**Understanding `$env:ENVIRONMENT="qa"`:**

- `$env:` is PowerShell syntax used to set or access an environment variable.
- `ENVIRONMENT` is the name of the variable.
- `"qa"` is the value assigned to that variable.

Node.js can then access this value using `process.env.ENVIRONMENT` in the Playwright configuration.

### 4. Overall execution flow

1. Set the desired environment in the terminal.
2. Playwright reads the environment variable.
3. The configuration identifies the corresponding `.env` file.
4. Dotenv loads the variables from that file.
5. Tests use the loaded values, such as `BASE_URL`, `USERNAME` and `PASSWORD`.

**Key benefit:** I don't need to modify my test scripts when switching environments. Only the environment selection in the terminal changes.


## Create setup file , it will have all login flow. It will save it user.json file which will be used in all test as already loggedin. Define setup project in config as dependcy and give path of user.json file so that this projects know which file to use

1- in config file,we will define project as dependency if any . like our normal and premium tests dependent on authentication so first that will run. Then we also define project name as test match if we want to run our tests as a separate project for premiuma and normal membership.

**Challenges**
1. While automating the login functionality, I encountered a strict mode violation when using Playwright's getByRole() locator. Initially, I expected it to uniquely identify the Login button. However, after investigating the error and inspecting the DOM and accessibility properties, I discovered that two elements had the same accessibility role and accessible name.
One was a navigation link explicitly assigned a button role, while the other was the actual form submission button. I resolved the issue by using a unique and stable ID selector.
This helped me better understand how Playwright's role-based locators work and the importance of selecting reliable and maintainable locators.(login button itself and link behind login button)

2.  Usually, we use locator chaining in Playwright when we want to narrow down our search to a specific element within another element.It is particularly useful in the following scenarios:
1. Multiple elements have the same role and name
For example, two Login buttons exist on the same page. 
2. Other exmaple that all fields have same validation msgs.

3. input date type default format is yyy/mm/dd , so i was using browser displaying format and i get error bcoz of this. so then i chnage my test data to be default format.

## Debugging a flaky Playwright signup test
1. Identified the issue

While automating the hotel website's signup functionality, I noticed that all tests passed individually but failed intermittently when executed together.

2. Investigated worker configuration

I executed the tests with different worker counts:
- 2 workers — Passed
- 3 workers — Passed
- 4 workers — Failed intermittently
This indicated a potential concurrency-related timing issue.

3. Analyzed the failure report

The error showed that Playwright could not locate the validation messages. However, after reviewing the page snapshot, I discovered that the application had unexpectedly navigated back to the Home page.

4. Eliminated possible causes

I isolated the signup projects to prevent other projects from interfering. I also navigated directly to the signup page instead of navigating through the Home page. However, the issue persisted.

5. Investigated the application behavior

After reviewing the application's source code, I discovered that the signup form used the novalidate attribute, which disables automatic browser validation during form submission. Therefore, the application relies on a JavaScript event handler to prevent invalid form submissions and display validation messages.

6. Identified the probable root cause

With four workers, increased resource consumption likely delayed JavaScript initialization. Playwright clicked the Submit button as soon as it became actionable, potentially before the validation event handler was initialized.

Consequently, the empty form was submitted, the application navigated to My Page, and the unauthenticated user was redirected to the Home page.

7. Implemented the solution

I added the following statement in the beforeEach hook after navigating to the signup page:
await page.waitForLoadState('load');
This ensured that the page's load event completed before the test interacted with the signup form.

8. Verified the solution

I executed all 10 signup tests three times using four workers. All 30 test executions passed successfully.

9. Key learning

Playwright's auto-waiting ensures that an element is ready for interaction, but it does not guarantee that the application's JavaScript event handlers are initialized.

This was a probable race condition between test execution and application initialization. The successful repeated executions strongly supported this explanation, although the exact root cause was not conclusively proven.


4. filter and locator diffeence like when we use filter ,it means we are extracting parent that has a spepcific element within that, when we use locator it means extract the child of that parent that we filtered.
5.  so upon clearing default values my validation was not showing in ui mode. so then i cheked in debug mode and when executing tetsing one by one, i was able to see. so sometime sit happens that in ui mode things run so fastly that changes are not noticeable. 
6. Also, get by text is like to find that text and we can use it with page or locator. like page.getbytext or .locator.getbytext().tobevisible.(this exmaple can find in chaining)
