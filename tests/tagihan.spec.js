// Fitur Tagihan - PIC: Najmudin
// TC-12 s/d TC-15 (Jira QAS-16 s/d QAS-19).
// Catatan: sejak pertengahan Desember 2026 filter status di halaman Tagihan berupa tab
// (Belum Bayar, Jatuh Tempo, Lunas), bukan dropdown lagi.
const { test, expect } = require('./fixtures');
const { rowTexts, submitFilterForm, isValid, expectNoServerError } = require('./helpers');

test.describe('Fitur Tagihan', () => {
  test('TC-12 filter tagihan dengan status Lunas', async ({ page }) => {
    // Periode dari .env (default November 2026), karena tagihan bulan berjalan bisa saja belum ada yang lunas.
    const period = process.env.BILL_PERIOD || '2026-11';
    await page.goto(`/bills?period=${period}`);
    await Promise.all([
      page.waitForURL(/status=paid/, { waitUntil: 'domcontentloaded' }),
      page.locator('a[href*="status=paid"]').first().click(),
    ]);

    await expectNoServerError(page);
    await expect(page.locator('table tbody tr').first()).toBeAttached();
    const rows = await rowTexts(page);
    if (rows.length === 0) {
      test.info().annotations.push({ type: 'catatan', description: `Tidak ada tagihan lunas pada periode ${period} di cabang akun QA` });
    }
    for (const text of rows) {
      expect(text, 'Hasil filter Lunas tidak boleh memuat tagihan belum bayar atau jatuh tempo')
        .not.toMatch(/Belum Bayar|Jatuh Tempo|Lewat tempo/i);
    }
  });

  test('TC-13 filter tagihan berdasarkan periode', async ({ page }) => {
    const period = process.env.BILL_PERIOD || '2026-11';
    const kode = period.replace('-', '');
    const namaBulan = new Date(`${period}-01T00:00:00`).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

    await page.goto('/bills');
    await page.locator('input[name="period"]:not([type="hidden"])').fill(period);
    const response = await submitFilterForm(page, 'input[name="period"]:not([type="hidden"])');

    await expectNoServerError(page, response);
    const rows = await rowTexts(page);
    expect(rows.length).toBeGreaterThan(0);
    for (const text of rows) {
      // Tagihan yang belum dibayar belum punya nomor invoice, jadi yang dicek periodenya.
      expect(text, `Tagihan harus berperiode ${namaBulan}`).toContain(namaBulan);
      const inv = text.match(/INV-\d+-(\d{6})-\d+/);
      if (inv) expect(inv[1], 'Nomor invoice harus sesuai periode').toBe(kode);
    }
  });

  test('TC-14 rentang jatuh tempo kustom dengan tanggal awal lebih besar', async ({ page }) => {
    await page.goto('/bills');
    await page.locator('select[name="due_range"]').selectOption('custom');
    await page.locator('input[name="due_start"]:not([type="hidden"])').fill('20');
    await page.locator('input[name="due_end"]:not([type="hidden"])').fill('5');
    const response = await submitFilterForm(page, 'select[name="due_range"]');

    await expectNoServerError(page, response);
    // Pesan kosong ditunggu dengan pemeriksaan yang otomatis diulang, karena halaman sempat dimuat ulang.
    await expect(page.getByText('Tidak ada tagihan.')).toBeVisible();
  });

  test('TC-15 tanggal jatuh tempo di luar rentang 1 sampai 31', async ({ page }) => {
    await page.goto('/bills');
    await page.locator('select[name="due_range"]').selectOption('custom');
    const start = page.locator('input[name="due_start"]:not([type="hidden"])');
    const end = page.locator('input[name="due_end"]:not([type="hidden"])');

    await start.fill('0');
    expect(await isValid(start), 'Tanggal 0 harus ditolak').toBe(false);

    await end.fill('32');
    expect(await isValid(end), 'Tanggal 32 harus ditolak').toBe(false);
  });
});
