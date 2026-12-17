// Fixture bersama untuk semua test.
//
// 1. Pengaman data produksi: setiap request selain GET/HEAD (POST, PUT, PATCH,
//    DELETE) diblokir, kecuali login dan logout. Jadi walaupun validasi form
//    di aplikasi gagal, test tidak akan pernah menyimpan data ke SIBILL.
//    Request yang diblokir dicatat di `writeAttempts` supaya bisa diperiksa.
// 2. Popup "Pembaruan SIBILL Tersedia" dan panduan "Pasang Aplikasi" ditutup
//    otomatis kalau muncul menutupi halaman.
const base = require('@playwright/test');

const ALLOWED_WRITE_PATHS = ['/login', '/logout'];

const test = base.test.extend({
  writeAttempts: async ({}, use) => {
    await use([]);
  },

  page: async ({ page, writeAttempts }, use) => {
    await page.route('**/*', async (route) => {
      const request = route.request();
      const method = request.method();
      if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
        return route.continue();
      }
      const path = new URL(request.url()).pathname;
      if (ALLOWED_WRITE_PATHS.includes(path)) {
        return route.continue();
      }
      writeAttempts.push(`${method} ${path}`);
      return route.abort('blockedbyclient');
    });

    // Klik dibatasi 3 detik dan kegagalannya diabaikan, supaya popup yang sedang
    // beranimasi tidak membuat test menggantung.
    const tutupPopup = async (btn) => {
      await btn.click({ force: true, timeout: 3000 }).catch(() => {});
    };
    await page.addLocatorHandler(page.getByRole('button', { name: 'Nanti' }), tutupPopup, { noWaitAfter: true });
    await page.addLocatorHandler(page.getByRole('button', { name: 'Saya Mengerti' }), tutupPopup, { noWaitAfter: true });

    await use(page);
  },
});

module.exports = { test, expect: base.expect };
