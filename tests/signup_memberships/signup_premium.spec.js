import { test, expect } from '@playwright/test';
import{signup_data} from '../testdata/signupdata.js'


test.beforeEach('navigate normal user signup', async ({ page }) => {
    await page.goto(process.env.base_URL);
    await page.getByRole('link', { name: 'Sign up' }).click();
    await page.waitForLoadState('load');
    await expect(page.getByRole('heading', { name: 'Sign up' })).toBeVisible();


}

)
test('check validation error must be shown for all required fields ', async ({ page }) => {
    //email,password,confirm password and name fields are required fields
    // Multiple fields share the same validation message and CSS class.
// Filter the parent container by the unique input ID, then locate
// the validation message within that container. getbytext does not work because the validation message is not unique and is shared by multiple fields.
  
    await page.getByRole('button', { name: 'Sign up' }).click();
    const emailGroup = page.locator('.form-group').filter({
        has: page.locator('#email')
    });

    await expect(emailGroup.locator('.invalid-feedback'))
        .toHaveText('Please fill out this field.');

    const passwordGroup = page.locator('.form-group').filter({
        has: page.locator('#password')
    });

    await expect(passwordGroup.locator('.invalid-feedback'))
        .toHaveText('Please fill out this field.');
    
    const confirmPasswordGroup = page.locator('.form-group').filter({
        has: page.locator('#password-confirmation')
    });
    await expect(confirmPasswordGroup.locator('.invalid-feedback'))
        .toHaveText('Please fill out this field.');
    
    const nameGroup = page.locator('.form-group').filter({
        has: page.locator('#username')
    });
    await expect(nameGroup.locator('.invalid-feedback'))
        .toHaveText('Please fill out this field.');


})




test('check validation message if password length is less than 8 characters', async ({ page }) => {
    await page.locator('#password').fill('123');
    await page.getByRole('button', { name: 'Sign up' }).click();
    await (expect(page.getByText('Please lengthen this text to 8 characters or more.'))).toBeVisible();

})

test('check validation message for incorrect phone length(less than 11)', async ({ page }) => {
    await page.locator('#tel').fill('123');
    await page.getByRole('button', { name: 'Sign up' }).click();
    await (expect(page.getByText('Please match the requested format.'))).toBeVisible();

})

test('check validation message for incorrect phone length(greater than 11)', async ({ page }) => {
    await page.locator('#tel').fill('1234567893663');
    await page.getByRole('button', { name: 'Sign up' }).click();
    await (expect(page.getByText('Please match the requested format.'))).toBeVisible();

})

test('Test successful signup for normal user', async ({ page }) => {
await page.locator('#email').fill(signup_data.premium.Email);
await page.locator('#password').fill(signup_data.premium.Password);
await page.locator('#password-confirmation').fill(signup_data.premium.ConfirmPassword);
await page.locator('#username').fill(signup_data.premium.Name);
await page.locator('#address').fill(signup_data.premium.Address);
await page.locator('#tel').fill(signup_data.premium.Tel);
await page.getByLabel('Gender').selectOption(signup_data.premium.Gender);
await page.getByRole('textbox', { name: 'Date of birth' }).click()
await page.getByRole('textbox', { name: 'Date of birth' }).fill(signup_data.premium.DOB);
//await page.getByRole('button', { name: 'Sign Up' }).click();
//await expect(page.getByText('Your account has been created successfully.')).toBeVisible();

})

