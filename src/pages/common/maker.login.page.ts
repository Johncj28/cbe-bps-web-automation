import { Page, Locator, expect } from "@playwright/test";
import { ENV } from "../../../config/environment";
import path from "path";

export const AUTH_STORAGE_PATH = path.resolve(__dirname, "../../../playwright/.auth/user.json");

export default class MakerLoginPage {
  readonly page: Page;
  readonly userIdInput: Locator;
  readonly continueButton: Locator;
  readonly signInWithSSO: Locator;
  readonly ssoDialog: Locator;
  readonly usernameInput: Locator;
  readonly ssoContinueButton: Locator;
  readonly ssoCancelButton: Locator;
  readonly validationMessage: Locator;
  readonly emailVerificationTitle: Locator;
  readonly emailVerificationCopy: Locator;
  readonly ssoButton: Locator;
  readonly searchCustomerHeading: Locator;

  constructor(page: Page) {
    this.page = page;

    // Login Form Locators
    this.userIdInput = page.getByRole("textbox", { name: "User ID", exact: true });
    this.continueButton = page.getByRole("button", { name: "Continue", exact: true });
    this.signInWithSSO = page.getByRole("button", { name: "Sign in with SSO", exact: true });
    this.ssoButton = this.signInWithSSO;

    // SSO Dialog Locators
    this.ssoDialog = page.getByRole("dialog");
    this.usernameInput = this.ssoDialog.locator("#userId").or(this.ssoDialog.getByPlaceholder("Enter Your user ID"));
    this.ssoContinueButton = this.ssoDialog.getByRole("button", { name: "Continue", exact: true });
    this.ssoCancelButton = this.ssoDialog.getByRole("button", { name: "Cancel", exact: true });

    // Validation & State Locators
    this.validationMessage = page.getByText(/User ID is required/i).or(page.locator("p.text-red-500, span.text-red-500, p.text-danger")).first();
    this.emailVerificationTitle = page.getByRole("heading", { name: /email/i }).first();
    this.emailVerificationCopy = page.locator("p").filter({ hasText: /email/i }).first();
    this.searchCustomerHeading = page.getByRole("heading", { name: "Search Customer" });
  }

  async goto() {
    await this.page.goto(ENV.BASE_URL || "/");
  }

  async enterUserId(userId: string) {
    await this.userIdInput.fill(userId);
  }

  async clickContinue() {
    await this.continueButton.click();
  }

  async loginWithUserId(userId: string) {
    await this.enterUserId(userId);
    await this.clickContinue();
  }

  async login(username: string = ENV.SSO_USERNAME || "") {
    await this.signInWithSSO.waitFor({ state: "visible", timeout: 15_000 });
    await this.signInWithSSO.click();
    await this.ssoDialog.waitFor({ state: "visible", timeout: 10_000 });
    await this.usernameInput.fill(username);
    await this.ssoContinueButton.click();
  }

  /**
   * Ensures active session: if already logged in and on dashboard, proceeds immediately;
   * if session expired/redirected to login, authenticates once and updates storageState.
   */
  async ensureLoggedIn() {
    await this.page.goto(ENV.BASE_URL || "/");
    
    // Check if dashboard is already rendered with valid session
    const isDashboard = await this.searchCustomerHeading.waitFor({ state: "visible", timeout: 8_000 }).then(() => true).catch(() => false);
    
    if (!isDashboard) {
      // Session expired or unauthenticated: re-authenticate and refresh saved session
      await this.login();
      await this.verifyLoginSuccess();
      await this.page.context().storageState({ path: AUTH_STORAGE_PATH }).catch(() => {});
    }
  }

  async verifyLoginSuccess() {
    await expect(this.searchCustomerHeading).toBeVisible({ timeout: 30_000 });
  }
}
