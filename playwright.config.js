// Konfigurasi Playwright untuk pengujian SIBILL.
// SIBILL berjalan di produksi, jadi test dijalankan satu per satu (workers: 1)
// tanpa retry supaya tidak membebani server.
const { defineConfig, devices } = require('@playwright/test');
require('dotenv').config();

const AUTH_FILE = '.auth/qa.json';

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  // Satu kali ulang untuk gangguan jaringan/halaman yang dimuat ulang sendiri.
  // Test yang lolos di percobaan kedua ditandai "flaky" di laporan, jadi tetap terlihat.
  retries: 1,
  timeout: 30_000,
  expect: { timeout: 10_000 },
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ],
  use: {
    baseURL: process.env.BASE_URL || 'https://sibil-pwd.linkbit.biz.id',
    locale: 'id-ID',
    timezoneId: 'Asia/Jakarta',
    // Screenshot diambil untuk setiap test sebagai bukti di laporan.
    screenshot: 'on',
    trace: 'retain-on-failure',
    // Memakai Google Chrome yang sudah terpasang di laptop, jadi tidak perlu unduh browser lagi.
    channel: 'chrome',
    // SIBILL adalah PWA; service worker-nya bisa memuat ulang halaman saat ada pembaruan.
    serviceWorkers: 'block',
    video: 'off',
  },
  projects: [
    // 1. Login sekali dengan akun QA, sesi disimpan ke .auth/qa.json
    { name: 'setup', testMatch: /auth\.setup\.js/ },

    // 2. Test fitur Login berjalan tanpa sesi tersimpan
    {
      name: 'login',
      testMatch: /login\.spec\.js/,
      use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    },

    // 3. Test fitur lain memakai sesi akun QA
    {
      name: 'fitur',
      testMatch: /(pelanggan|tagihan|pembayaran)\.spec\.js/,
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'], channel: 'chrome', storageState: AUTH_FILE },
    },
  ],
});

