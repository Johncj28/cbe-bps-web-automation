import { test, expect } from '@playwright/test';
import CustomerPage from '../../src/pages/maker/customers.page';
import { validCustomer } from '../../data/customer.data';

test.describe('Maker - Customer Management & Search', () => {
  let customerPage: CustomerPage;

  test.beforeEach(async ({ page }) => {
    customerPage = new CustomerPage(page);

    // Navigates directly using saved session, or auto-renews session if expired
    await customerPage.goto();
  });

  test('search customer by account number and view customer details', async (page) => {
    // Perform Customer actions directly without repetitive login code
    await customerPage.selectGridView();
    await customerPage.openCustomerManagement();
    await customerPage.searchCustomer(validCustomer.accountNumber);
    await customerPage.verifySearchResult(validCustomer.fullName, validCustomer.phoneNumber);
    await customerPage.selectSearchResult(validCustomer.phoneNumber);
    await customerPage.clickContinue();
  
  });
});
