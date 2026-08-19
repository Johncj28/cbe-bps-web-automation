import { Page, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { ENV } from '../../config/environment';
import MakerLoginPage from '../pages/common/maker.login.page';

export const AUTH_STORAGE_PATH = path.resolve(__dirname, '../../playwright/.auth/user.json');

/**
 * Checks if a saved storage state file exists and has non-expired cookies.
 */
export function hasValidSavedSession(authFilePath: string = AUTH_STORAGE_PATH): boolean {
  try {
    if (!fs.existsSync(authFilePath)) {
      return false;
    }

    const fileContent = fs.readFileSync(authFilePath, 'utf-8');
    const data = JSON.parse(fileContent);

    if (!data.cookies || data.cookies.length === 0) {
      return false;
    }

    const sessionCookie = data.cookies.find((c: any) =>
      c.name.includes('session-token') || c.name.includes('next-auth')
    );

    if (!sessionCookie) {
      return false;
    }

    // If expires timestamp is present (and not session-only -1), check expiration
    if (sessionCookie.expires && sessionCookie.expires > 0) {
      const nowSeconds = Math.floor(Date.now() / 1000);
      if (sessionCookie.expires <= nowSeconds) {
        return false;
      }
    }

    return true;
  } catch {
    return false;
  }
}

/**
 * Performs login and updates the persisted storageState file.
 */
export async function authenticateAndSaveSession(page: Page, authFilePath: string = AUTH_STORAGE_PATH): Promise<void> {
  const loginPage = new MakerLoginPage(page);

  // Ensure directory exists
  const authDir = path.dirname(authFilePath);
  if (!fs.existsSync(authDir)) {
    fs.mkdirSync(authDir, { recursive: true });
  }

  await loginPage.goto();
  await loginPage.login();
  await loginPage.verifyLoginSuccess();

  // Save updated session (cookies, localStorage, token state)
  await page.context().storageState({ path: authFilePath });
}

/**
 * Verifies the current page session is alive; re-authenticates and updates storageState if expired.
 */
export async function ensureAuthenticatedSession(page: Page, authFilePath: string = AUTH_STORAGE_PATH): Promise<void> {
  await page.goto(ENV.BASE_URL || '/');

  const dashboardHeading = page.getByRole('heading', { name: 'Search Customer' }).or(page.getByText('John Maker', { exact: false }));
  const ssoButton = page.getByRole('button', { name: /Sign in with SSO/i });

  const activeState = await Promise.race([
    dashboardHeading.waitFor({ state: 'visible', timeout: 8_000 }).then(() => 'active').catch(() => null),
    ssoButton.waitFor({ state: 'visible', timeout: 8_000 }).then(() => 'expired').catch(() => null),
  ]);

  if (activeState === 'expired') {
    console.log('[Auth] Session expired or unauthenticated. Re-authenticating and updating token storage state...');
    await authenticateAndSaveSession(page, authFilePath);
  }
}
