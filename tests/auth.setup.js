// Login sekali dengan akun QA, lalu sesi (cookie) disimpan agar test fitur
// Pelanggan, Tagihan, dan Pembayaran tidak perlu login berulang kali.
const fs = require('fs');
const { test: setup, expect } = require('./fixtures');
const { login, requireEnv } = require('./helpers');
const AUTH_FILE = '.auth/qa.json'; // sama dengan storageState di playwright.config.js

setup('login akun QA dan simpan sesi', async ({ page }) => {
  const missing = requireEnv('QA_USERNAME', 'QA_PASSWORD');
  setup.skip(!!missing, missing);

  await login(page);
  await expect(page).toHaveURL(/\/dashboard/);

  fs.mkdirSync('.auth', { recursive: true });
  await page.context().storageState({ path: AUTH_FILE });
});
