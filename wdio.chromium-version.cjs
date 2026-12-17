// Temporary pin for ChromiumDriver regression with Salesforce Lightning Web Components' synthetic
// shadow DOM. See https://issues.chromium.org/issues/586222946.
const chromiumVersion = '157';
const reviewBy = '2027-02-17';
const bugUrl = 'https://issues.chromium.org/issues/586222946';

if (new Date().toISOString().slice(0, 10) >= reviewBy) {
    throw new Error(
        `Review the Chromium ${chromiumVersion} pin: check ${bugUrl} `
        + `for a fixed release, then update the TestingBot configs or extend the review date (${reviewBy}).`
    );
}

module.exports = { chromiumVersion };