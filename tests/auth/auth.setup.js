import { test as setup, expect } from '@playwright/test';
import path from 'path';
import dotenv from 'dotenv';

const normal_authFile = path.join(__dirname, 'normal_user.json');
const premium_authFile = path.join(__dirname, 'premium_user.json');

setup('authenticate', async ({ page }) => {
  // Perform authentication steps. 
  await page.goto(process.env.base_URL);
  await page.getByRole('button', { name: 'Login' }).click();
  // wait until the login page script (login.js) is loaded, otherwise no session cookie is created
  await page.waitForLoadState('load');
  await page.getByRole('textbox', { name: 'Email' }).fill(process.env.NORMAL_USERNAME);
  await page.getByRole('textbox', { name: 'Password' }).fill(process.env.NORMAL_PASSWORD);
  await page.locator('#login-button').click();

  // make sure login really worked before saving the session
  await expect(page.getByRole('heading', { name: 'MyPage' })).toBeVisible();

  // End of authentication steps.

  await page.context().storageState({ path: normal_authFile });
});

setup('authenticatePremium', async ({ page }) => {
  // Perform authentication steps for premium user. 
  await page.goto(process.env.base_URL);
  await page.getByRole('button', { name: 'Login' }).click();
  // wait until the login page script (login.js) is loaded, otherwise no session cookie is created
  await page.waitForLoadState('load');
  await page.getByRole('textbox', { name: 'Email' }).fill(process.env.PREMIUM_USERNAME);
  await page.getByRole('textbox', { name: 'Password' }).fill(process.env.PREMIUM_PASSWORD);
  await page.locator('#login-button').click();

  // make sure login really worked before saving the session
  await expect(page.getByRole('heading', { name: 'MyPage' })).toBeVisible();

  // End of authentication steps.

  await page.context().storageState({ path: premium_authFile });
});
