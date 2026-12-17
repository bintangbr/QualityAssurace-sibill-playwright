// Fitur Login - PIC: Bintang
// TC-01 s/d TC-04 (Jira QAS-5 s/d QAS-8). TC-05 (SSO) diuji manual.
const { test, expect } = require('./fixtures');
const { login, requireEnv } = require('./helpers');

test.describe('Fitur Login', () => {
  test('TC-01 login dengan username dan password valid', async ({ page }) => {
    const missing = requireEnv('QA_USERNAME', 'QA_PASSWORD');
    test.skip(!!missing, missing);

    await login(page);

    await expect(page).toHaveURL(/\/dashboard/);
    await expect(page).toHaveTitle(/Dashboard/);
  });

  test('TC-02 login dengan password salah', async ({ page }) => {
    const missing = requireEnv('QA_USERNAME');
    test.skip(!!missing, missing);

    await login(page, process.env.QA_USERNAME, 'salah12345');

    await expect(page).toHaveURL(/\/login/);
    await expect(page).not.toHaveURL(/\/dashboard/);
  });

  test('TC-03 login dengan username dan password kosong', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: 'Masuk' }).click();

    const username = page.getByPlaceholder('Masukkan username');
    const valid = await username.evaluate((el) => el.checkValidity());
    expect(valid, 'Field username kosong harus dianggap tidak valid').toBe(false);
    await expect(page).toHaveURL(/\/login/);
  });

  test('TC-04 akses dashboard setelah logout', async ({ page }) => {
    const missing = requireEnv('QA_USERNAME', 'QA_PASSWORD');
    test.skip(!!missing, missing);

    await login(page);
    await expect(page).toHaveURL(/\/dashboard/);

    // Tautan Logout ada di menu; diklik lewat elemen agar handler aplikasi ikut berjalan.
    await Promise.all([
      page.waitForURL(/\/login/),
      page.locator('a[href$="/logout"]').first().evaluate((a) => a.click()),
    ]);

    await page.goto('/dashboard');
    await expect(page).toHaveURL(/\/login/);
  });
});
