// Fitur Pelanggan - PIC: Mashfa
// TC-06 s/d TC-10 (Jira QAS-10 s/d QAS-14). TC-11 (tambah pelanggan) diuji manual.
const { test, expect } = require('./fixtures');
const { rowTexts, submitFilterForm, isValid, requireEnv, expectNoServerError } = require('./helpers');

test.describe('Fitur Pelanggan', () => {
  test('TC-06 cari pelanggan dengan kata kunci yang ada', async ({ page }) => {
    const missing = requireEnv('SEARCH_KEYWORD');
    test.skip(!!missing, missing);
    const keyword = process.env.SEARCH_KEYWORD;

    await page.goto('/customers');
    await page.locator('input[name="search"]').fill(keyword);
    const response = await submitFilterForm(page, 'input[name="search"]');

    await expectNoServerError(page, response);
    await expect(page).toHaveURL(/search=/);
    const rows = await rowTexts(page);
    expect(rows.length, 'Minimal ada satu pelanggan yang cocok').toBeGreaterThan(0);
    for (const text of rows) {
      expect(text.toLowerCase()).toContain(keyword.toLowerCase());
    }
  });

  test('TC-07 cari pelanggan dengan kata kunci yang tidak ada', async ({ page }) => {
    await page.goto('/customers');
    await page.locator('input[name="search"]').fill('zzqa-tidak-ada-999');
    const response = await submitFilterForm(page, 'input[name="search"]');

    await expectNoServerError(page, response);
    expect(await rowTexts(page), 'Tidak boleh ada pelanggan yang tampil').toHaveLength(0);
    await expect(page.locator('body')).toContainText('Tidak ada data pelanggan');
  });

  test('TC-08 filter pelanggan dengan sesi PPPoE online', async ({ page }) => {
    await page.goto('/customers');
    await page.locator('select[name="session"]').selectOption({ label: 'PPPoE online' });
    await Promise.all([
      page.waitForURL(/session=online/, { waitUntil: 'domcontentloaded' }),
      page.locator('#customerSearchForm').getByRole('button', { name: 'Terapkan' }).click(),
    ]);

    await expectNoServerError(page);
    await expect(page.getByText(/pelanggan sesuai filter/)).toBeVisible();
    const rows = await rowTexts(page);
    if (rows.length === 0) {
      // Akun QA hanya melihat cabangnya sendiri; bisa saja tidak ada pelanggan yang sedang online.
      test.info().annotations.push({ type: 'catatan', description: 'Tidak ada pelanggan online di cabang akun QA saat test dijalankan' });
    }
    for (const text of rows) {
      expect(text, 'Tidak boleh ada pelanggan offline pada hasil filter').not.toMatch(/offline/i);
    }
  });

  test('TC-09 simpan pelanggan baru dengan field wajib kosong', async ({ page, writeAttempts }) => {
    await page.goto('/customers/create');
    await page.getByRole('button', { name: 'Simpan Pelanggan' }).click();

    expect(await isValid(page.locator('input[name="name"]'))).toBe(false);
    expect(await isValid(page.locator('input[name="phone"]'))).toBe(false);
    await expect(page).toHaveURL(/\/customers\/create/);
    expect(writeAttempts, 'Form kosong tidak boleh terkirim ke server').toHaveLength(0);
  });

  test('TC-10 NIK yang bukan 16 digit angka', async ({ page }) => {
    await page.goto('/customers/create');
    const nik = page.locator('input[name="nik"]');

    await nik.fill('12345abc');
    expect(await isValid(nik), 'NIK berisi huruf harus ditolak').toBe(false);

    await nik.fill('123456789012345');
    expect(await isValid(nik), 'NIK 15 digit harus ditolak').toBe(false);

    await nik.fill('3322011234567890');
    expect(await isValid(nik), 'NIK 16 digit angka harus diterima').toBe(true);
  });
});
