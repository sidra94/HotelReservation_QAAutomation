import { test, expect } from '@playwright/test'
export const premiumdeals = class premiumdeals {

    constructor(page) {
        this.page = page
        this.dealcards = this.page.locator('.card-body')
        this.cardtitle = this.page.locator('.card-title')
        this.reservebutton = this.page.getByRole('link', { name: 'Reserve room' })



    }


    async selectDeals(dealName) {
        const filtered_deal = await this.dealcards.filter({ has: this.cardtitle.filter({ hasText: dealName }) })
       // listening for new page event before clicking the link
        const [reservationPage] = await Promise.all([
            this.page.waitForEvent('popup'),
            filtered_deal.locator(this.reservebutton).click()
        ]);

        return reservationPage
        await filtered_deal.locator(this.reservebutton).click()


    }



}