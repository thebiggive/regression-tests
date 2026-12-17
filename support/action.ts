import { checkIfElementExists } from './check';

const staleElementRetryAttempts = 5;
const staleElementRetryDelay = 500;

export async function retryIfStale<T>(description: string, operation: () => Promise<T>): Promise<T> {
    return retryStaleOperation(description, operation, 1);
}

async function retryStaleOperation<T>(
    description: string,
    operation: () => Promise<T>,
    attempt: number,
): Promise<T> {
    try {
        return await operation();
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        const isStaleElementError = /stale element|no longer attached to (?:the )?DOM/i.test(message);

        if (!isStaleElementError || attempt === staleElementRetryAttempts) {
            throw error;
        }

        console.log(
            `ACTION: Retrying ${description} after stale element error `
            + `(${attempt}/${staleElementRetryAttempts - 1})`
        );
        await new Promise((resolve) => setTimeout(resolve, staleElementRetryDelay));
        return retryStaleOperation(description, operation, attempt + 1);
    }
}

/**
 * Click on element
 *
 * @param selector to be clicked
 * @param options for example { button: 'right' }
 */
export async function clickSelector(selector: string, options = {}) {
    console.log(`ACTION: Click "${selector}"`);

    await retryIfStale(`click "${selector}"`, async () => {
        if (!(await checkIfElementExists(selector))) {
            throw new Error(`Expected element "${selector}" to exist`);
        }

        if (!(await $(selector).isClickable())) {
            await $(selector).scrollIntoView();
        }

        await $(selector).click(options);
    });
}

/**
 * Click an element that we have already tested for existence and clickability.
 *
 * @param originalSelector Text used to look it up, for info log.
 */
export async function clickElement(element: WebdriverIO.Element, originalSelector: string) {
    console.log(`ACTION: Click already-checked element from selector ${originalSelector}`);
    await element.click();
}

/**
 * Clicks the *first* radio button whose label is a match.
 *
 * @param text Copy to partially or fully match in Material radio's label
 */
export async function clickMaterialRadioWithLabel(text: string) {
    console.log(`ACTION: Click radio with label "${text}"`);

    const labels = $$('.mdc-label');

    const label: WebdriverIO.Element|false  = await labels.find(
        async (theLabel) => (await theLabel.getText()).includes(text)
    );
    if (!label) {
        throw new Error(`Expected radio with label "${text}" to exist`);
    }

    await label.waitForClickable();
    await label.click();
}

async function clickBigGiveButton(customButton: WebdriverIO.Element|null, selector: string) {
    if (!customButton) {
        throw new Error(`Expected <biggive-button> "${selector}" to exist`);
    }

    // .button class should be applied to exactly one child, which can be either a <button> or an <a> link
    // depending on whether the button does real navigation.

    /** @type {WebdriverIO.Element} */
    const innerButtonLink = await customButton.$('>>>.button');
    await innerButtonLink.waitForClickable();

    await clickElement(innerButtonLink, `${selector} >>>.button`);
}

export async function clickBigGiveButtonWithOuterSelector(selector: string) {
    console.log(`ACTION: Click Big Give button with selector "${selector}"`);
    const customButton = await $(selector);
    await clickBigGiveButton(customButton, selector);
}

/**
 * Clicks a custom `<biggive-button>` with the given text. Must be a static `label`.
 */
export async function clickBigGiveButtonWithText(text: string) {
    console.log(`ACTION: Click Big Give button '${text}'`);
    const selector = `biggive-button[label="${text}"]`;
    const customButton = await $(selector);
    console.log("found customer button", {customButton});
    await clickBigGiveButton(customButton, selector);
}

/**
 * Set value inside input
 *
 * @param selector to be filled
 * @param value to be inserted
 */
export async function inputSelectorValue(selector: string, value: string) {
    console.log(`ACTION: Input "${selector}" with "${value}"`);

    await retryIfStale(`input into "${selector}"`, async () => {
        if (!(await checkIfElementExists(selector))) {
            throw new Error(`Expected element "${selector}" to exist`);
        }

        await $(selector).setValue(value);
    });
}

/**
 * Select Option
 *
 * @param selector select input
 * @param value value
 */
export async function setSelectOption(selector: string, value: string) {
    console.log(`ACTION: Set select option "${selector}" value "${value}"`);

    await retryIfStale(`set select option on "${selector}"`, async () => {
        if (!(await checkIfElementExists(selector))) {
            throw new Error(`Expected element "${selector}" to exist`);
        }

        if (!(await $(selector).isClickable())) {
            await $(selector).scrollIntoView();
        }

        await $(selector).selectByAttribute('value', value);
    });
}

/**
 * Move focus into the embedded Stripe iframe input fields, run the callable, the move focus back to main form.
 *
 * @template T
 * @paramcallable Function to run inside stripe iframe
 * @return T
 */
export async function inStripeIframe<T>(callable: () => T) {
    await browser.switchToFrame(await $('iframe[title$="Secure payment input frame"]'));
    const returnVal = await callable();
    await browser.switchToParentFrame();

    return returnVal;
}
