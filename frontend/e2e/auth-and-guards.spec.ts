import { expect, test } from '@playwright/test';

test.describe('Auth pages and guard behavior', () => {
  test('1. login page renders core UI', async ({ page }) => {
    await page.goto('/login');

    await expect(page.getByText('ShopSphere')).toBeVisible();
    await expect(page.getByText('Welcome Back')).toBeVisible();
    await expect(page.getByLabel('Email Address')).toBeVisible();
    await expect(page.getByLabel('Password')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign In' })).toBeVisible();
  });

  test('2. login page includes register link', async ({ page }) => {
    await page.goto('/login');

    const registerLink = page.getByRole('link', { name: 'Create one' });
    await expect(registerLink).toBeVisible();
    await expect(registerLink).toHaveAttribute('href', '/register');
  });

  test('3. register page includes login link', async ({ page }) => {
    await page.goto('/register');

    const loginLink = page.getByRole('link', { name: 'Sign in' });
    await expect(loginLink).toBeVisible();
    await expect(loginLink).toHaveAttribute('href', '/login');
  });

  test('4. forgot-password page renders expected form', async ({ page }) => {
    await page.goto('/forgot-password');

    await expect(page.getByText('Forgot Password?')).toBeVisible();
    await expect(page.getByLabel('Email Address')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Send Reset Link' })).toBeVisible();
  });

  test('5. reset-password token page renders expected form', async ({ page }) => {
    await page.goto('/reset-password/test-token-123');

    await expect(page.getByText('Reset Password').first()).toBeVisible();
    await expect(page.getByLabel('New Password')).toBeVisible();
    await expect(page.getByLabel('Confirm Password')).toBeVisible();
  });

  test('6. unauthenticated user is redirected from home to login', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByText('Welcome Back')).toBeVisible();
  });

  test('7. unauthenticated user is redirected from cart to login', async ({ page }) => {
    await page.goto('/cart');

    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByText('Welcome Back')).toBeVisible();
  });

  test('8. register form shows mismatch validation error', async ({ page }) => {
    await page.goto('/register');

    await page.getByLabel('Full Name').fill('Playwright User');
    await page.getByLabel('Email Address').fill('playwright.user@example.com');
    await page.getByLabel(/^Password$/).fill('Password@123');
    await page.getByLabel(/^Confirm Password$/).fill('Different@123');
    await page.getByRole('button', { name: 'Create Account' }).click();

    await expect(page.getByText('Passwords do not match')).toBeVisible();
  });

  test('9. reset form shows mismatch validation error', async ({ page }) => {
    await page.goto('/reset-password/test-token-456');

    await page.getByLabel('New Password').fill('Password@123');
    await page.getByLabel('Confirm Password').fill('Different@123');
    await page.getByRole('button', { name: 'Reset Password' }).click();

    await expect(page.getByText('Passwords do not match')).toBeVisible();
  });

  test('10. login displays backend error message on failure', async ({ page }) => {
    await page.route('**/api/auth/login', async (route) => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ message: 'Invalid credentials' }),
      });
    });

    await page.goto('/login');
    await page.getByLabel('Email Address').fill('wrong@example.com');
    await page.getByLabel('Password').fill('WrongPassword@123');
    await page.getByRole('button', { name: 'Sign In' }).click();

    await expect(page.getByText(/invalid|failed|request failed/i)).toBeVisible();
  });
});
