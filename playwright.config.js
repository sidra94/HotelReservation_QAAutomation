// @ts-check
import { defineConfig, devices } from '@playwright/test';

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
 import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.resolve(__dirname, '.env.qa') });
/**
 * can use this code to load different env files based on the environment
 * const environment = process.env.ENVIRONMENT || 'qa';
 * dotenv.config({ path: path.resolve(__dirname, `env/.env.${environment}`) });*/

/**
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 1 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 2 :2,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
 /* Reporter to use */
reporter: [
  ['list'],
  ['html', { open: 'never' }]
],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    // baseURL: 'http://localhost:3000',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
    baseURL: process.env.base_URL,
  },

  /* Configure projects for major browsers */
  projects: [
     { name: 'setup', testMatch: /.*\.setup\.js/ },
    {
      name: 'normal_chromium',
      testMatch: '**/normal_membership/normal_membershipdeals.spec.js',
      use: { ...devices['Desktop Chrome'],
      storageState: 'tests/auth/normal_user.json'
       },
       dependencies: ['setup'],
    },

    {
      name: 'normal_firefox',
      testMatch: '**/normal_membership/normal_membershipdeals.spec.js',
      use: { ...devices['Desktop Firefox'] ,
      storageState: 'tests/auth/normal_user.json'
      },
      dependencies: ['setup'],
    },

    {
      name: 'normal_webkit',
      testMatch: '**/normal_membership/normal_membershipdeals.spec.js',
      use: { ...devices['Desktop Safari'],
        storageState: 'tests/auth/normal_user.json'
       },
       dependencies: ['setup'],
    },
   
    {
      name: 'premium_chromium',
      testMatch: '**/premium_membership/premium_membershipdeals.spec.js',
      use: { ...devices['Desktop Chrome'],
      storageState: 'tests/auth/premium_user.json'
       },
       dependencies: ['setup'],
    },

    {
      name: 'premium_firefox',
      testMatch: '**/premium_membership/premium_membershipdeals.spec.js',
      use: { ...devices['Desktop Firefox'] ,
      storageState: 'tests/auth/premium_user.json'
      },
      dependencies: ['setup'],
    },

    {
      name: 'premium_webkit',
      testMatch: '**/premium_membership/premium_membershipdeals.spec.js',
      use: { ...devices['Desktop Safari'],
        storageState: 'tests/auth/premium_user.json'
       },
       dependencies: ['setup'],
    },  
    {
      name: 'signup_normal',
   
      testMatch: '**/signup_memberships/signup_normal.spec.js',
      use: { ...devices['Desktop Chrome'],
      
       }
    },
      {
      name: 'signup_premium',
  
      testMatch: '**/signup_memberships/signup_premium.spec.js',
      use: { ...devices['Desktop Chrome'],
     
       }
    },



    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});

