import { test, expect } from '@playwright/test';
import MakerLoginPage from '../../src/pages/common/maker.login.page';

test.describe('CBE Branch Portal login scenarios', () => {
  let login: MakerLoginPage;

  test.beforeEach(async ({ page }) => {
    login = new MakerLoginPage(page);
    await login.goto();
  });

  test('Login branch portal with SSO', async ({ page }) => {
    await login.login();
    await login.verifyLoginSuccess();
  });
  test('page loads and core controls are visible', async ({ page }) => {
    await expect(page).toHaveTitle(/Sign In - CBE Super App - Branch Portal/i);
    await expect(login.userIdInput).toBeVisible();
    await expect(login.userIdInput).toHaveAttribute('placeholder', /Enter Your user ID/i);
    await expect(login.continueButton).toBeVisible();
    await expect(login.ssoButton).toBeVisible();
  });

  test('empty User ID triggers required validation', async () => {
    await login.enterUserId('');
    await login.clickContinue();

    await expect(login.validationMessage).toContainText(/User ID is required/i);
  });

  test('valid User ID proceeds to email verification state', async () => {
    await login.enterUserId('123456789');
    await login.clickContinue();

    await expect(login.emailVerificationTitle).toBeVisible();
    await expect(login.emailVerificationCopy).toContainText(/Please check your inbox and click the link attached to it|We\'ve sent a magic link/i);
  });

  test('short User ID follows verification flow instead of password-style rejection', async () => {
    await login.enterUserId('123');
    await login.clickContinue();

    await expect(login.emailVerificationTitle).toBeVisible();
    await expect(login.emailVerificationCopy).toBeVisible();
  });

  test('long User ID remains stable without crashing the form', async () => {
    await login.enterUserId('1234567890');
    await login.clickContinue();

    await expect(login.emailVerificationTitle).toBeVisible();
    await expect(login.emailVerificationCopy).toBeVisible();
  });

  test('SSO entry point is visible as alternate positive flow', async () => {
    await expect(login.ssoButton).toBeVisible();
    await expect(login.ssoButton).toHaveText(/Sign in with SSO/i);
  });
});
