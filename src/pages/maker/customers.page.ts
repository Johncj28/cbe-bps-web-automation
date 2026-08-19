import { Page, Locator, expect } from '@playwright/test';
import { validCustomer } from '../../../data/customer.data';
import MakerLoginPage from '../common/maker.login.page';

export default class CustomerPage {
  readonly page: Page;

  // UI Locators
  readonly gridViewButton: Locator;
  readonly tableViewButton: Locator;
  readonly customersSidebarLink: Locator;
  readonly customerManageCard: Locator;
  readonly searchCustomerInput: Locator;
  readonly searchButton: Locator;
  readonly searchCustomerHeading: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly userProfileName: Locator;

  constructor(page: Page) {
    this.page = page;

    // View toggles & navigation
    this.gridViewButton = page.getByText(/Grid View/i);
    this.tableViewButton = page.getByText(/Table View/i);
    this.customersSidebarLink = page.getByText('Customers', { exact: true });
    this.customerManageCard = page.locator('div').filter({ hasText: /Manage customer/i }).last();

    // Search form controls
    this.searchCustomerHeading = page.getByRole('heading', { name: /Search Customer/i });
    this.searchCustomerInput = page.locator('input[placeholder*="Search by phone number"]');
    this.searchButton = page.locator('#search');
    this.continueButton = page.locator('#continue').or(page.getByRole('button', { name: 'Continue', exact: true }));
    this.cancelButton = page.locator('#Cancel').or(page.getByRole('button', { name: 'Cancel', exact: true }));
    this.userProfileName = page.getByText(/John Maker/i);
  }

  /**
   * Navigates to dashboard using cached session; auto-renews token if session is expired.
   */
  async goto() {
    const loginPage = new MakerLoginPage(this.page);
    await loginPage.ensureLoggedIn();
  }

  async selectGridView() {
    if (await this.gridViewButton.isVisible()) {
      await this.gridViewButton.click();
    }
  }

  async openCustomerManagement() {
    // If search form is already visible on dashboard, proceed directly
    if (await this.searchCustomerInput.isVisible()) {
      return;
    }

    // Otherwise navigate via sidebar or grid view
    if (await this.customersSidebarLink.isVisible()) {
      await this.customersSidebarLink.click();
    } else if (await this.gridViewButton.isVisible()) {
      await this.gridViewButton.click();
      if (await this.customerManageCard.isVisible()) {
        await this.customerManageCard.click();
      }
    }
  }

  async focusSearchCustomer() {
    await this.searchCustomerInput.click();
  }

  async searchCustomer(accountNumber: string = validCustomer.accountNumber) {
    await this.searchCustomerInput.waitFor({ state: 'visible', timeout: 15_000 });
    await this.searchCustomerInput.fill(accountNumber);
    await this.searchButton.click();
    // Wait for search result item to appear in DOM after backend response
    await this.page.getByText(validCustomer.fullName).or(this.page.getByText(validCustomer.phoneNumber)).first().waitFor({ state: 'visible', timeout: 30_000 });
  }

  async selectSearchResult(text: string = validCustomer.phoneNumber) {
    const resultItem = this.page.getByText(text).first();
    await resultItem.waitFor({ state: 'visible', timeout: 15_000 });
    await resultItem.click();
  }

  async clickContinue() {
    await this.continueButton.waitFor({ state: 'visible' });
    await this.continueButton.click();
    await expect(this.page.getByRole('list')).toContainText('Customer Detail');
  }

  async verifySearchResult(
    customerName: string = validCustomer.fullName,
    phoneOrAccount: string = validCustomer.phoneNumber
  ) {
    if (customerName) {
      await expect(this.page.getByText(customerName).first()).toBeVisible({ timeout: 30_000 });
    }
    if (phoneOrAccount) {
      await expect(this.page.getByText(phoneOrAccount).first()).toBeVisible({ timeout: 30_000 });
    }
  }
}
