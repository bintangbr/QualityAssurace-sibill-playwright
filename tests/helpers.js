// Fungsi bantu yang dipakai beberapa test.
const { expect } = require('@playwright/test');

function requireEnv(...names) {
  const missing = names.filter((n) => !process.env[n]);
  return missing.length ? `Isi ${missing.join(', ')} di file .env` : null;
}

async function login(page, username = process.env.QA_USERNAME, password = process.env.QA_PASSWORD) {
  await page.goto('/login');
  await page.getByPlaceholder('Masukkan username').fill(username);
  await page.getByPlaceholder('Masukkan password').fill(password);
  await page.getByRole('button', { name: 'Masuk' }).click();
}

// Baris data pada tabel, tanpa baris "data kosong" yang biasanya berupa satu sel colspan.
function dataRows(page) {
  return page.locator('table tbody tr:not(:has(td[colspan]))');
}

// Teks setiap baris data yang benar-benar berisi. SIBILL menyisipkan beberapa
// baris kosong tersembunyi di tabel, jadi baris tanpa teks diabaikan.
async function rowTexts(page) {
  const texts = await dataRows(page).allInnerTexts();
  return texts.map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean);
}

// Mengirim form filter (method GET) yang memuat field tertentu, lalu menunggu halaman hasil.
// Halaman SIBILL punya input tersembunyi dengan nama yang sama di form lain,
// jadi yang dicari hanya form GET yang memuat field yang terlihat.
async function submitFilterForm(page, fieldSelector) {
  const form = page.locator('form[method="GET" i]', { has: page.locator(fieldSelector) }).first();
  const [response] = await Promise.all([
    page.waitForResponse((r) => r.request().resourceType() === 'document'),
    form.evaluate((f) => f.requestSubmit()),
  ]);
  await page.waitForLoadState('domcontentloaded');
  return response;
}

async function isValid(locator) {
  return locator.evaluate((el) => el.checkValidity());
}

async function expectNoServerError(page, response) {
  if (response) expect(response.status(), 'Server tidak boleh error (5xx)').toBeLessThan(500);
  await expect(page.locator('body')).not.toContainText(/Server Error|Whoops|SQLSTATE/i);
}

module.exports = { requireEnv, login, dataRows, rowTexts, submitFilterForm, isValid, expectNoServerError };
