# Login Positive and Negative Scenario Plan

## Application Overview

Create a focused positive/negative login test scenario suite for the live CBE Super App Branch Portal sign-in flow. The app currently exposes a User ID flow with Continue and SSO entry, not a traditional username/password form. Forgot password is intentionally excluded from this scenario set as requested.

## Test Scenarios

### 1. Positive login scenarios

**Seed:** `tests/seed.spec.ts`

#### 1.1. Page loads and core controls are visible

**File:** `planner-test/login-positive-01.spec.ts`

**Steps:**
  1. Navigate to https://qa-cbe-super-app-branch-portal.vercel.app/auth/signin?callbackUrl=%2F
    - expect: The page title is 'Sign In - CBE Super App - Branch Portal'.
    - expect: The User ID textbox is visible and enabled.
  2. Inspect the primary login controls
    - expect: The Continue button is visible and enabled.
    - expect: The Sign in with SSO button is visible and enabled.

#### 1.2. Valid User ID proceeds to email verification state

**File:** `planner-test/login-positive-02.spec.ts`

**Steps:**
  1. Enter a valid-looking User ID value such as 123456789
    - expect: The input accepts the value without showing an error.
  2. Click Continue
    - expect: The page transitions from the sign-in screen to the email verification state.
    - expect: The text 'Check Your Email' appears.

#### 1.3. Whitespace-trimmed value is accepted

**File:** `planner-test/login-positive-03.spec.ts`

**Steps:**
  1. Enter a value with surrounding spaces such as ' 123456789 '
    - expect: The field accepts the value and the page proceeds to the next step without a required-field error.
    - expect: The app behavior remains consistent with the live sign-in flow.

#### 1.4. SSO entry is available as alternate positive flow

**File:** `planner-test/login-positive-04.spec.ts`

**Steps:**
  1. Locate and click Sign in with SSO
    - expect: The alternate enterprise identity path is exposed.
    - expect: The user is taken to the SSO workflow instead of a local username/password screen.

### 2. Negative login scenarios

**Seed:** `tests/seed.spec.ts`

#### 2.1. Empty User ID triggers required validation

**File:** `planner-test/login-negative-01.spec.ts`

**Steps:**
  1. Leave the User ID field empty and click Continue
    - expect: The inline validation message 'User ID is required' is displayed.
    - expect: The page remains on the sign-in screen and does not submit user credentials.

#### 2.2. Whitespace-only User ID is rejected

**File:** `planner-test/login-negative-02.spec.ts`

**Steps:**
  1. Enter spaces or tabs only into the User ID field and click Continue
    - expect: The application treats the input as empty or invalid and shows the required-field validation.
    - expect: No backend credential submission is triggered.

#### 2.3. Very short value still follows verification flow instead of credential rejection

**File:** `planner-test/login-negative-03.spec.ts`

**Steps:**
  1. Enter a short value such as 123 and click Continue
    - expect: The app does not show a standard login error; instead it moves to email verification.
    - expect: The message 'Please check your inbox and click the link attached to it' appears.

#### 2.4. Long value does not crash the form and follows same verification flow

**File:** `planner-test/login-negative-04.spec.ts`

**Steps:**
  1. Enter a long value such as 1234567890 and click Continue
    - expect: The form remains stable and does not throw a hard validation layout break.
    - expect: The app still proceeds to the email verification state instead of rejecting with a password-based error.

#### 2.5. Malformed value is not silently accepted

**File:** `planner-test/login-negative-05.spec.ts`

**Steps:**
  1. Enter a malformed or unexpected format such as !@#$ or special characters
    - expect: The system shows a validation problem or keeps the flow in the identity-verification path.
    - expect: The page should not accept the input without prompting for correction or verification.

#### 2.6. UI should retain control state when validation fails

**File:** `planner-test/login-negative-06.spec.ts`

**Steps:**
  1. Trigger a blank or invalid input and then inspect the page state
    - expect: The User ID field remains visible and focusable.
    - expect: The validation message is readable and the form does not disappear or crash.
