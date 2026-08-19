import { test as setup } from '@playwright/test';
import MakerLoginPage from '../src/pages/common/maker.login.page';
import path from 'path';

export const authFile = path.resolve(__dirname, '../playwright/.auth/user.json');

setup('global authentication - sign in once and persist session tokens', async ({ page }) => {
  const login = new MakerLoginPage(page);

  await login.goto();
  await login.login();
  await login.verifyLoginSuccess();

  // Save full authenticated state (NextAuth session token, CSRF cookie, localStorage)
  await page.context().storageState({ path: authFile });
});
