import { test, expect } from '@playwright/test';
import { premium_membership_deals } from '../testdata/premium_membershipdeals.js';
import { premiumdeals} from '../pages/premiumdeals.js';
import { premiumreservation } from '../pages/premiumreservation.js';

test.beforeEach("navigate to reserve page", async ({ page }) => {

    await page.goto("https://hotel-example-site.takeyaqa.dev/en-US/plans.html");
    await expect(page.getByText('Plans')).toBeVisible();
}
)
//dynamically selection of deals for premium membership and performing validation on reservation page
for (const dealName of premium_membership_deals.premium_deals) {

    test(dealName.name + "verify default values of required fields", async ({ page }) => {

        const premiumDeals = new premiumdeals(page);
        const reservationPage = await premiumDeals.selectDeals(dealName.name);
        await expect(reservationPage.getByText(dealName.name)).toBeVisible();
        const reservation = new premiumreservation(reservationPage);
        await reservation.getDefaultValuesOfRequiredFields(dealName.guests);



    }
    )
    test(dealName.name + "Verify validations for required fields if leave empty", async ({ page }) => {
        const premiumDeals = new premiumdeals(page);
        const reservationPage = await premiumDeals.selectDeals(dealName.name);
        await expect(reservationPage.getByText(dealName.name)).toBeVisible();
        const reservation = new premiumreservation(reservationPage);
        await reservation.verifyValidationsForRequiredFields();

    })
    test(dealName.name + "Verify validation message must display if guest count is greater than max value", async ({ page }) => {

        const premiumDeals = new premiumdeals(page);
        const reservationPage = await premiumDeals.selectDeals(dealName.name);
        await expect(reservationPage.getByText(dealName.name)).toBeVisible();
        const reservation = new premiumreservation(reservationPage);
        await reservation.verifyValidationForGuestGreaterThanMax();
    })

    test(dealName.name + "Verify validation message must display if stay is greater than max value", async ({ page }) => {
        const premiumDeals = new premiumdeals(page);
        const reservationPage = await premiumDeals.selectDeals(dealName.name);
        await expect(reservationPage.getByText(dealName.name)).toBeVisible();
        const reservation = new premiumreservation(reservationPage);
        await reservation.verifyValidationForStayGreaterThanMax();
    })

    test(dealName.name + "Verify if confirmatioon is by email then email id must be pre-filled with logged-in user's email", async ({ page }) => {
        const premiumDeals = new premiumdeals(page);
        const reservationPage = await premiumDeals.selectDeals(dealName.name);
        await expect(reservationPage.getByText(dealName.name)).toBeVisible();
        const reservation = new premiumreservation(reservationPage);
        await reservation.confirmbyeamail();

    })
    test(dealName.name + "Verify validation must be shown if requested format is invalid", async ({ page }) => {

        const premiumDeals = new premiumdeals(page);
        const reservationPage = await premiumDeals.selectDeals(dealName.name);
        await expect(reservationPage.getByText(dealName.name)).toBeVisible();
        const reservation = new premiumreservation(reservationPage);
        await reservation.verifyValidationForInvalidPhoneFormat('123456789123');
    })
    test(dealName.name + "Verify reservation can only be made within 3 months", async ({ page }) => {
        
        const premiumDeals = new premiumdeals(page);
        const reservationPage = await premiumDeals.selectDeals(dealName.name);
        await expect(reservationPage.getByText(dealName.name)).toBeVisible();
        const reservation = new premiumreservation(reservationPage);
        await reservation.verifyReservationWithin3Months()

    })
    test(dealName.name + "Verify total bill calculation based on weekend and non-weekend days and call reservation submission",async({page})=>{
    const premiumDeals = new premiumdeals(page);
        const reservationPage = await premiumDeals.selectDeals(dealName.name);
        await expect(reservationPage.getByText(dealName.name)).toBeVisible();
        const reservation = new premiumreservation(reservationPage);
        await reservation.calculatebill()

    })

  



}