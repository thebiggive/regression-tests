import { inputSelectorValue } from '../support/action';
import { checkSelectorContent } from '../support/check';
import {generateRandomPassword} from "../support/util";

const registrationTextSelector = '.success-bar';

export default class RegistrationPage {
    static async populatePassword() {
        const newPassword = generateRandomPassword();
        try {
            await inputSelectorValue('#password', newPassword);
        } catch (_error) {
            await inputSelectorValue('#password-post-donation', newPassword);
        }
        return newPassword;
    }

    /**
     * Although this is RegistrationPage.ts the copy would be shown on another page the donor sees after registering,
     * being auto-logged in and redirected to another page, typically the "My Account" page.
     */
    static async checkCopySaysImRegistered() {
        await checkSelectorContent(registrationTextSelector, 'You are now registered');
    }
}
