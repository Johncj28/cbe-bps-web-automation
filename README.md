# CBE BPS Web Automation Framework

[![Playwright](https://img.shields.io/badge/Playwright-v1.62+-2EAD33?style=for-the-badge&logo=playwright&logoColor=white)](https://playwright.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Allure Report](https://img.shields.io/badge/Allure%20Report-Integrated-697AC4?style=for-the-badge&logo=allure&logoColor=white)](https://allurereport.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)

An End-to-End (E2E) automated testing framework for the **Commercial Bank of Ethiopia - Business Portal / Bill Payment System (CBE BPS)** web application. Built with **Playwright**, **TypeScript**, and the **Page Object Model (POM)** pattern.

---

## 📌 Features

- **Page Object Model (POM)**: Clean separation of locators, test actions, and test assertions.
- **Global Authentication & Session Persistence**: Saves and reuses browser state (`storageState`) across test suites to bypass repetitive logins and speed up execution.
- **Auto-Healing / Session Auto-Renewal**: Pages can verify active session state and seamlessly re-authenticate if session tokens expire.
- **Maker-Checker Workflows**: Modular design accommodating role-based testing flows (Maker, Checker, Admin).
- **Allure & HTML Reporting**: Rich visual test execution reports with failure screenshots, traces, and step metrics.
- **Environment-Driven Configuration**: Managed securely via `.env` files and typed configuration modules.

---

## 🏗️ Project Structure

```text
CBE-BPS-Web-Automation/
├── .auth/                        # Persisted authentication state (user.json)
├── config/
│   └── environment.ts            # Typed environment variables
├── data/
│   └── customer.data.ts          # Test data fixtures
├── src/
│   ├── constants/                # Project-wide constants & endpoints
│   ├── pages/                    # Page Object Model classes
│   │   ├── common/               # Shared page objects (e.g., login)
│   │   ├── maker/                # Maker role page objects (e.g., customer management)
│   │   └── checker/              # Checker role page objects
│   └── utils/                    # Helper utilities
├── tests/
│   ├── auth.setup.ts             # Global authentication setup
│   ├── common/                   # Common test specs (login, SSO)
│   ├── maker/                    # Maker test specs (customer search, management)
│   └── checker/                  # Checker test specs
├── allure-results/               # Generated Allure raw test results
├── playwright-report/            # Default Playwright HTML test reports
├── .env                          # Local environment variables
├── package.json                  # Dependencies & execution scripts
├── playwright.config.ts          # Playwright test runner configuration
└── tsconfig.json                 # TypeScript compiler configuration
```

---

## ⚙️ Prerequisites

- **Node.js**: `v18+` or higher recommended
- **npm**: `v9+` or higher
- **Java JRE/JDK**: `v8+` (Required for viewing Allure reports locally)

---

## 🚀 Getting Started

### 1. Clone the Repository
```bash
git clone https://github.com/Johncj28/cbe-bps-web-automation.git
cd CBE-BPS-Web-Automation
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Install Playwright Browsers
```bash
npx playwright install --with-deps chromium
```

### 4. Configure Environment Variables
Create a `.env` file in the root directory:

```env
BASEURL=https://your-bps-environment-url.com
SSO_USERNAME=your_maker_user_id
```

---

## 🧪 Running Tests

### Standard NPM Scripts

| Command | Description |
| :--- | :--- |
| `npm run login` | Runs Maker login spec in headed mode |
| `npm run customer` | Runs Maker customer management specs in headed mode |
| `npm run allure` | Generates and opens the local Allure HTML Report |

### Custom Playwright Commands

```bash
# Run all tests (headless)
npx playwright test

# Run tests in headed browser mode
npx playwright test --headed

# Run a specific test file
npx playwright test tests/maker/customer.spec.ts --headed

# Run tests in debug mode with Playwright Inspector
npx playwright test --debug

# View Playwright's built-in HTML report
npx playwright show-report
```

---

## 📊 Test Reporting

This framework supports both **Playwright HTML Report** and **Allure Report**:

### Allure Report
```bash
# Serve interactive Allure report in default browser
npm run allure
```

### Playwright HTML Report
```bash
npx playwright show-report
```

---

## 🛡️ Best Practices & Guidelines

1. **Locators**: Prefer user-facing locators (`getByRole`, `getByText`, `getByPlaceholder`) over brittle CSS/XPath selectors.
2. **State Sharing**: Leverage `tests/auth.setup.ts` to log in once per test run and store session cookies in `playwright/.auth/user.json`.
3. **Data Segregation**: Store reusable test data in `data/` instead of hardcoding values inside spec files.
4. **Resilience**: Use web-first assertions (`expect(locator).toBeVisible()`) to benefit from Playwright's auto-waiting capabilities.

---

## 📄 License

This project is licensed under the **ISC License**.
