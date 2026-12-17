// Fitur Pembayaran - PIC: Najmudin
// TC-16 (Jira QAS-20). TC-17 dan TC-18 mengubah data keuangan, jadi diuji manual.
// Request POST ke /payments selalu diblokir oleh fixtures.js, jadi test ini tidak
// pernah menyimpan pembayaran walaupun form ternyata lolos validasi.
const { test, expect } = require('./fixtures');

test.describe('Fitur Pembayaran', () => {
  test('TC-16 simpan pembayaran tanpa pelanggan dan nominal', async ({ page, writeAttempts }) => {
    await page.goto('/payments/create');
    const form = page.locator('form[action$="/payments"]');

    // Form kosong seharusnya dianggap tidak valid oleh browser.
    const formValid = await form.evaluate((f) => f.checkValidity());
    expect.soft(formValid, 'Form pembayaran kosong seharusnya tidak valid').toBe(false);

    // Bukti untuk laporan: kondisi form kosong tepat sebelum tombol Simpan diklik.
    // Screenshot otomatis di akhir test hanya menampilkan halaman "blocked" dari
    // pengaman fixtures.js kalau form ternyata terkirim.
    await test.info().attach('form-kosong-sebelum-simpan', {
      body: await page.screenshot({ fullPage: true }),
      contentType: 'image/png',
    });

    await page.getByRole('button', { name: 'Simpan Pembayaran' }).click();
    await page.waitForTimeout(1500);

    expect(writeAttempts, 'Form kosong tidak boleh terkirim ke server').toHaveLength(0);
  });
});
