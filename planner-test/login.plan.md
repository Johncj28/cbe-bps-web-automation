# CBE Super App Branch Portal Login Audit

## Application Overview

Audit the current live authentication flow for the CBE Super App Branch Portal. The production app currently exposes a simplified identity-based sign-in flow: a User ID textbox, Continue action, and SSO entry point. It does not expose a traditional username/password screen, password toggle, or password-based login in the current build. This plan excludes the forgot-password route as requested, since it is not required for the active login regression scope.

## Test Scenarios

### 1. Sign-in DOM and accessibility audit

**Seed:** `tests/seed.spec.ts`

#### 1.1. Inspect sign-in page structure and resilient locators

**File:** `planner-test/login-signin-dom.spec.ts`

**Steps:**
  1. Navigate to the live sign-in page at https://qa-cbe-super-app-branch-portal.vercel.app/auth/signin?callbackUrl=%2F
    - expect: The page loads successfully and the title is 'Sign In - CBE Super App - Branch Portal'.
  2. Inspect the root DOM and accessibility tree for visible interactive elements
    - expect: All visible controls are identified: User ID textbox, Continue button, Sign in with SSO button, and the forgot-password link if present.
    - expect: Input and button roles, labels, placeholders, IDs, and URLs are mapped in a consistent way for test automation.
  3. Record accessible controls using user-facing selectors
    - expect: The plan captures resilient Playwright selectors such as getByRole, getByPlaceholder, getByLabel, and getByText rather than fragile CSS or XPath selectors.
    - expect: The form is documented as using a single userId field and a submit button, not a traditional password/login form.

#### 1.2. Map live UI states and alert regions

**File:** `planner-test/login-alert-map.spec.ts`

**Steps:**
  1. Inspect toast and alert containers, notification regions, and page-level banners
    - expect: A notifications region with aria-live behavior is identified in the page layout.
    - expect: Any validation message or status banner is mapped to a user-visible region suitable for UI assertions.
  2. Check for hidden or disabled states, focus rings, and keyboard access
    - expect: Interactive controls are visible, focusable, and keyboard-accessible in the current render.
    - expect: No password visibility toggle or PIN input is found in the live application build.

### 2. Client-side validation and boundary testing

**Seed:** `tests/seed.spec.ts`

#### 2.1. Blank submit behavior

**File:** `planner-test/login-validation-empty.spec.ts`

**Steps:**
  1. Leave the User ID field empty and click Continue
    - expect: The page displays an inline validation error: 'User ID is required'.
    - expect: The validation occurs on the client without a backend login request in the blank submission path.
  2. Assert field-level state after the failed submit
    - expect: The User ID field shows an error state and user-visible validation message.
    - expect: The page does not render a traditional password error or PIN length error because the current form is not password-based.

#### 2.2. Boundary and invalid input behavior

**File:** `planner-test/login-validation-boundaries.spec.ts`

**Steps:**
  1. Submit a short value such as 123
    - expect: The app transitions away from the sign-in page to an email verification step instead of rejecting the input as a login credential.
    - expect: The UI indicates a magic-link verification flow with messages such as 'Please check your inbox and click the link attached to it.'
  2. Submit a long value such as 1234567890
    - expect: The same verification flow is triggered consistently for overlength input, with no explicit max-length error displayed on the sign-in form.
    - expect: The page confirms that the product behavior is identity verification via email link rather than credential validation.
  3. Test whitespace-only or malformed values
    - expect: Whitespace-only or invalid formatting is asserted to be rejected by the page validation before any backend call is made.
    - expect: The app does not expose a password pattern check in this page variant.

#### 2.3. SSO and alternate sign-in path audit

**File:** `planner-test/login-sso.spec.ts`

**Steps:**
  1. Click the Sign in with SSO button
    - expect: The UI exposes an enterprise single-sign-on path rather than a local credential form.
    - expect: The button label remains stable and clearly user-facing for automation: 'Sign in with SSO'.
  2. Validate the alternate path behavior
    - expect: The app transitions to the enterprise identity flow without exposing username/password controls on the landing page.
    - expect: The test plan records the expected redirect target and user-visible transition states for SSO integration checks.

### 3. Network and API contract audit

**Seed:** `tests/seed.spec.ts`

#### 3.1. Capture page-load and auth-route traffic

**File:** `planner-test/login-network-page.spec.ts`

**Steps:**
  1. Capture network traffic while loading the base URL and sign-in route
    - expect: The base URL redirects with HTTP 307 and the sign-in page loads with HTTP 200.
    - expect: The page requests standard static assets and loads the app shell successfully.
  2. Inspect console output during load
    - expect: The console reports a 404 for /env-config.js and a MIME type block because the script is served as HTML instead of JavaScript.
    - expect: This startup issue is documented as a configuration issue, but it does not block rendering of the visible sign-in screen.

#### 3.2. Capture submission contracts and response flow

**File:** `planner-test/login-network-submit.spec.ts`

**Steps:**
  1. Intercept requests during empty, short, and long User ID submissions
    - expect: No direct login API call is visible for the empty-submit path.
    - expect: The observed flow is a client-side state transition into the email verification experience.
  2. Inspect the post-submit UI and response semantics
    - expect: The page displays the email verification screen with the text 'Check Your Email' and 'We’ve sent a magic link...'.
    - expect: The API contract is inferred as an identity-verification or magic-link request pattern that does not match a standard username/password login contract in this build.
  3. Record status codes and contract expectations
    - expect: The plan captures HTTP status codes from the live flow and records the absence of a credential submission endpoint for the current page.
    - expect: The expected contract is documented as 'User ID -> send magic link -> verify email -> continue session', not 'username/password -> JWT token'.
