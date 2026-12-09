import { test, expect } from '@playwright/test'
export const premiumreservation = class premiumreservation {


    constructor(page) {

        this.page = page;
        this.datefield = this.page.getByRole('textbox', { name: 'Check-in required' });
        this.stayfield = this.page.locator('#term');
        this.guestfield = this.page.locator('#head-count');
        this.username = this.page.locator('#username');
        this.form_validation = this.page.locator('.form-group')
        this.invalid_feedback = this.page.locator('.invalid-feedback')
        this.confirm_button = this.page.locator('#submit-button')
        this.plan_description = this.page.locator('#plan-desc')
        this.contact = this.page.locator('#contact')
        this.email = this.page.locator('#email')
        this.telephone = this.page.locator('#tel')
        this.total_bill = this.page.locator('#total-bill')
        this.submit_reservation_button=this.page.getByRole('button',{name:'Submit Reservation'})
        



    }



    async getDefaultValuesOfRequiredFields(guests) {

        const default_date = await this.datefield.inputValue() //to reterieve the default value of date field
        console.log("Default value of date field is: " + default_date)
        const today = new Date();

        const tomorrow_date = today.setDate(today.getDate() + 1) //get date gets the date of the month
        await expect(this.datefield).toHaveValue(
            today.toLocaleDateString('en-US', {
                month: '2-digit', day: '2-digit', year: 'numeric'
            })
        ); //setdate updates the original today object.

        //to verify the default value of stay field

        await expect(this.stayfield).toHaveValue('1');

        //to verify the default value of guest field
        await expect(this.guestfield).toHaveValue(guests);

        //to verify the default value of username field
        await expect(this.username).toHaveValue(process.env.PREMIUM_NAME);





    }

    async verifyValidationsForRequiredFields() {

        await this.datefield.clear() //to clear the date field
        await this.datefield.press('Tab'); //to move the focus to next field to trigger the validation message for date field

        await expect(
            this.form_validation
                .filter({ has: this.datefield })
                .locator(this.invalid_feedback)
                .getByText('Please fill out this field.')
        ).toBeVisible();

        await this.stayfield.fill('') //to clear the stay field
        await this.stayfield.press('Tab');
        await expect(
            this.form_validation
                .filter({ has: this.stayfield })
                .locator(this.invalid_feedback)
        ).toHaveText('Please fill out this field.');

        await this.guestfield.fill('') //to clear the guest field
        await this.guestfield.press('Tab');
        await expect(
            this.form_validation
                .filter({ has: this.guestfield })
                .locator(this.invalid_feedback)
        ).toHaveText('Please fill out this field.');

        await this.username.fill('') //to clear the username field
        await this.confirm_button.click(); //to click on confirm button to trigger the validation message for username field

        await expect(
            this.form_validation
                .filter({ has: this.username })
                .locator(this.invalid_feedback)
        ).toHaveText('Please fill out this field.'); //to verify the validation message for username field

    }

    async verifyValidationForGuestGreaterThanMax() {
        const descp = await this.plan_description.innerText() //to get the text of plan description
        const persons = descp.match(/(\d+)\s*-\s*(\d+)\s+persons/i);
        const minPersons = Number(persons[1]);//0 index determins matched text and 1 index determines first group(d+) of matched text and 2 index determines second group of matched text
        const maxPersons = Number(persons[2]);
        await this.guestfield.fill((maxPersons + 1).toString()); //to fill the guest field with value greater than max value
        await this.guestfield.press('Tab');
        await expect(
            this.form_validation
                .filter({ has: this.guestfield })
                .locator(this.invalid_feedback)
        ).toHaveText('Value must be less than or equal to ' + maxPersons + '.');

    }

    async verifyValidationForStayGreaterThanMax() {
        const descp = await this.plan_description.innerText() //to get the text of plan description
        const stay = descp.match(/Max\s+(\d+)\s+nights/i);
        const maxStay = Number(stay[1]);
        await this.stayfield.fill((maxStay + 1).toString()); //to fill the stay field with value greater than max value
        await this.stayfield.press('Tab');
        await expect(
            this.form_validation
                .filter({ has: this.stayfield })
                .locator(this.invalid_feedback)
        ).toHaveText('Value must be less than or equal to ' + maxStay + '.');

    }
    async confirmbyeamail() {
        await this.contact.selectOption('email'); //to select email option from contact dropdown
        await expect(this.email).toHaveValue(process.env.PREMIUM_USERNAME); //to verify the email field is pre-filled with logged-in user's email
    }

    async verifyValidationForInvalidPhoneFormat(phone) {
        await this.contact.selectOption('tel')
        await this.telephone.fill(phone)
        await this.confirm_button.click()
        await expect(
            this.form_validation
                .filter({ has: this.telephone })
                .locator(this.invalid_feedback)).toHaveText('Please match the requested format.')




    }
    async verifyReservationWithin3Months() {

        const default_date = await this.datefield.inputValue() //to reterieve the default value of date field
        console.log("Default value of date field is: " + default_date)
        const maxdate = new Date(default_date);
        maxdate.setDate(maxdate.getDate() + 89)
        console.log(maxdate)
        const disabled_date = new Date(maxdate)
        disabled_date.setDate(disabled_date.getDate() + 1)
        console.log(disabled_date)
        const formattedDate = disabled_date.toLocaleDateString('en-US', {
            month: '2-digit',
            day: '2-digit',
            year: 'numeric'

        });

        await this.datefield.fill(formattedDate)
        await this.datefield.press('Tab');
        await expect(
            this.form_validation
                .filter({ has: this.datefield })
                .locator(this.invalid_feedback)
                .getByText('Please enter a date within 3 months.')
        ).toBeVisible()



    }

    async calculatebill() {

        const descp = await this.plan_description.innerText() //to get the text of plan description
        const match_price = descp.match(/\$(\d+\.\d{2})\s*per night/i);
        const pernight_price = Number(match_price[1])
        const persons = descp.match(/(\d+)\s*-\s*(\d+)\s+persons/i);
        const maxPersons = Number(persons[2]); //determine max person
        const stay = descp.match(/Max\s+(\d+)\s+nights/i);
        const maxStay = Number(stay[1]); //determine max stay*/
        await this.stayfield.fill(String(maxStay));
        await this.guestfield.fill(String(maxPersons))
        await this.guestfield.press('Tab');


        let weekend = 0
        const default_date = await this.datefield.inputValue()
        const currentdate = new Date(default_date)


        for (let i = 0; i < maxStay; i++) {

            const day = currentdate.getDay() //0 is sunday and 6 is sat
            if (day == 0 || day == 6) {

                weekend++
            }
            currentdate.setDate(currentdate.getDate() + 1)
        }

        if (weekend > 0) {
            //apply 25% surge for weekend stays

            const weekday_nights = maxStay - weekend;

            const weekend_calculation =
                (weekday_nights * pernight_price * maxPersons) +
                (weekend * pernight_price * 1.25 * maxPersons);
            await expect(this.total_bill).toBeVisible();
            const actual_bill = await this.total_bill.innerText();

            const actual_price = Number(actual_bill.replace(/[$,]/g, '').trim());


            await expect(weekend_calculation).toBe(actual_price);
           
           



        }
        else {
            const weekday_calculation = maxPersons * maxStay * pernight_price
            const actual_bill = await this.total_bill.textContent();
            const actual_price = Number(actual_bill.replace(/[$,]/g, '').trim());

            await expect(weekday_calculation).toBe(actual_price)



        }

        await this.submitreservation()
    }

    async submitreservation() {

        await this.contact.selectOption('email');
        await this.confirm_button.click()
        await expect(this.page.getByText("Confirm Reservation")).toBeVisible()
        await this.submit_reservation_button.click()
        await expect(this.page.getByText('Thank you for reserving.')).toBeVisible()
        await this.page.getByText('Close').click();
        




    }
}
