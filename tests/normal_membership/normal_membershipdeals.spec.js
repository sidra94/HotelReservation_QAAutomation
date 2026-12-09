import { test, expect } from '@playwright/test';
import { normal_membership_deals } from '../testdata/normal_membershipdeals.js';
import { normaldeals } from '../pages/normaldeals.js';
import { normalreservation } from '../pages/normalreservation.js';



test.beforeEach("navigate to reserve page", async ({ page }) => {

    await page.goto("https://hotel-example-site.takeyaqa.dev/en-US/plans.html");
    await expect(page.getByText('Plans')).toBeVisible();
}
)
//dynamically selection of deals for normal membership and performing validation on reservation page
for (const dealName of normal_membership_deals.normal_deals.deal_names) {

    test(dealName + "verify default values of required fields", async ({ page }) => {

        const normalDeals = new normaldeals(page);
        const reservationPage = await normalDeals.selectDeals(dealName);
        await expect(reservationPage.getByText(dealName)).toBeVisible();
        const reservation = new normalreservation(reservationPage);
        await reservation.getDefaultValuesOfRequiredFields();



    }
    )
    test(dealName + "Verify validations for required fields if leave empty", async ({ page }) => {
        const normalDeals = new normaldeals(page);
        const reservationPage = await normalDeals.selectDeals(dealName);
        await expect(reservationPage.getByText(dealName)).toBeVisible();
        const reservation = new normalreservation(reservationPage);
        await reservation.verifyValidationsForRequiredFields();

    })
    test(dealName + "Verify validation message must display if guest count is greater than max value", async ({ page }) => {

        const normalDeals = new normaldeals(page);
        const reservationPage = await normalDeals.selectDeals(dealName);
        await expect(reservationPage.getByText(dealName)).toBeVisible();
        const reservation = new normalreservation(reservationPage);
        await reservation.verifyValidationForGuestGreaterThanMax();
    })

    test(dealName + "Verify validation message must display if stay is greater than max value", async ({ page }) => {
        const normalDeals = new normaldeals(page);
        const reservationPage = await normalDeals.selectDeals(dealName);
        await expect(reservationPage.getByText(dealName)).toBeVisible();
        const reservation = new normalreservation(reservationPage);
        await reservation.verifyValidationForStayGreaterThanMax();
    })

    test(dealName + "Verify if confirmatioon is by email then email id must be pre-filled with logged-in user's email", async ({ page }) => {
        const normalDeals = new normaldeals(page);
        const reservationPage = await normalDeals.selectDeals(dealName);
        await expect(reservationPage.getByText(dealName)).toBeVisible();
        const reservation = new normalreservation(reservationPage);
        await reservation.confirmbyeamail();

    })
    test(dealName + "Verify validation must be shown if requested format is invalid", async ({ page }) => {

        const normalDeals = new normaldeals(page);
        const reservationPage = await normalDeals.selectDeals(dealName);
        await expect(reservationPage.getByText(dealName)).toBeVisible();
        const reservation = new normalreservation(reservationPage);
        await reservation.verifyValidationForInvalidPhoneFormat('123456789123');
    })
    test(dealName + "Verify reservation can only be made within 3 months", async ({ page }) => {
        
        const normalDeals = new normaldeals(page);
        const reservationPage = await normalDeals.selectDeals(dealName);
        await expect(reservationPage.getByText(dealName)).toBeVisible();
        const reservation = new normalreservation(reservationPage);
        await reservation.verifyReservationWithin3Months()

    })
    test(dealName + "Verify total bill calculation based on weekend and non-weekend days and call reservation submission",async({page})=>{
    const normalDeals = new normaldeals(page);
        const reservationPage = await normalDeals.selectDeals(dealName);
        await expect(reservationPage.getByText(dealName)).toBeVisible();
        const reservation = new normalreservation(reservationPage);
        await reservation.calculatebill()

    })

  



}