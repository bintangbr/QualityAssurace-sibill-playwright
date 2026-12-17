# Automation Testing SIBILL dengan Playwright

Proyek ini berisi script automation testing untuk **SIBILL – LINKBIT Billing System versi 1.1.6**
(https://sibil-pwd.linkbit.biz.id). Proyek ini dibuat sebagai Proyek Akhir Mata Kuliah Quality Assurance,
Informatika 7B, Universitas PGRI Semarang.

Anggota kelompok:

- Bintang Bradhiena Surya (23670058): fitur Login
- Mashfa Kamal Faza (23670105): fitur Pelanggan
- Ahmad Najmudin Afifi (23670078): fitur Tagihan dan Pembayaran

Proyek Jira: https://bntng.atlassian.net/jira/software/projects/QAS/boards

## Isi proyek

```
sibill-qa-playwright/
├── playwright.config.js     konfigurasi (base URL, browser, screenshot, laporan)
├── .env.example             contoh isi file .env
└── tests/
    ├── fixtures.js          pengaman data produksi + penutup popup
    ├── helpers.js           fungsi bantu (login, kirim filter, cek validasi)
    ├── auth.setup.js        login sekali dan simpan sesi akun QA
    ├── login.spec.js        TC-01 s/d TC-04
    ├── pelanggan.spec.js    TC-06 s/d TC-10
    ├── tagihan.spec.js      TC-12 s/d TC-15
    └── pembayaran.spec.js   TC-16
```

Ada 14 test case otomatis. Empat lainnya, yaitu TC-05, TC-11, TC-17, dan TC-18, diuji manual. Alasannya
tertulis di laporan dan di Task Jira masing-masing.

| ID | Fitur | Skenario | File | Jira |
| --- | --- | --- | --- | --- |
| TC-01 | Login | Login valid | login.spec.js | QAS-5 |
| TC-02 | Login | Password salah | login.spec.js | QAS-6 |
| TC-03 | Login | Field kosong | login.spec.js | QAS-7 |
| TC-04 | Login | Akses dashboard setelah logout | login.spec.js | QAS-8 |
| TC-06 | Pelanggan | Cari kata kunci yang ada | pelanggan.spec.js | QAS-10 |
| TC-07 | Pelanggan | Cari kata kunci yang tidak ada | pelanggan.spec.js | QAS-11 |
| TC-08 | Pelanggan | Filter PPPoE online | pelanggan.spec.js | QAS-12 |
| TC-09 | Pelanggan | Simpan form kosong | pelanggan.spec.js | QAS-13 |
| TC-10 | Pelanggan | NIK tidak valid | pelanggan.spec.js | QAS-14 |
| TC-12 | Tagihan | Filter status Lunas | tagihan.spec.js | QAS-16 |
| TC-13 | Tagihan | Filter periode | tagihan.spec.js | QAS-17 |
| TC-14 | Tagihan | Rentang jatuh tempo terbalik | tagihan.spec.js | QAS-18 |
| TC-15 | Tagihan | Tanggal 0 dan 32 | tagihan.spec.js | QAS-19 |
| TC-16 | Pembayaran | Simpan form kosong | pembayaran.spec.js | QAS-20 |

## Yang perlu disiapkan

1. Node.js versi 18 atau lebih baru. Cek dengan `node -v`.
2. Akun khusus QA di SIBILL dengan hak akses terbatas. Jangan memakai akun superadmin.
3. Satu kata kunci yang pasti ada di data pelanggan, misalnya nama dusun, untuk TC-06.

## Cara menjalankan

```bash
# 1. Masuk ke folder proyek
cd sibill-qa-playwright

# 2. Pasang dependensi
#    Test memakai Google Chrome yang sudah terpasang di laptop (channel: 'chrome').
#    Kalau Chrome tidak ada, hapus baris channel di playwright.config.js
#    lalu jalankan: npx playwright install chromium
npm install

# 3. Buat file .env dari contoh, lalu isi username, password, dan kata kunci
cp .env.example .env        # di Windows: copy .env.example .env

# 4. Jalankan semua test
npx playwright test

# 5. Buka laporan HTML (berisi status dan screenshot tiap test)
npx playwright show-report
```

Perintah lain yang berguna:

```bash
npm run test:login          # hanya fitur Login
npm run test:pelanggan      # hanya fitur Pelanggan
npm run test:tagihan        # hanya fitur Tagihan
npm run test:pembayaran     # hanya fitur Pembayaran
npx playwright test --headed                 # melihat browser saat test berjalan
npx playwright test -g "TC-12"               # menjalankan satu test case
npx playwright --version                     # versi Playwright untuk dicatat di laporan
```

## Membaca hasil

- **passed** berarti semua assertion terpenuhi. Di laporan, statusnya ditulis Pass.
- **failed** berarti ada hasil yang berbeda dari harapan. Statusnya Fail. Buat Bug di Jira lalu tautkan ke Task
  test case-nya. Screenshot dan trace (`npx playwright show-trace <file trace.zip>`) ada di folder `test-results/`.
- **skipped** muncul jika isi `.env` belum lengkap. Statusnya Blocked.

Screenshot setiap test disimpan otomatis dan bisa dilihat di laporan HTML. Gambar itu bisa dipakai sebagai
bukti di laporan PDF. Catat tanggal eksekusi, versi aplikasi (1.1.6), dan browser (Google Chrome) setiap kali test
dijalankan. Simpan juga laporan eksekusi awal secara terpisah dari laporan retest, misalnya dengan menyalin
folder `playwright-report` menjadi `report-awal` sebelum menjalankan ulang.

## Keamanan data produksi

SIBILL yang diuji adalah sistem yang sedang dipakai pelanggan. Karena itu ada beberapa pengaman:

- `tests/fixtures.js` memblokir semua request POST, PUT, PATCH, dan DELETE, kecuali untuk login dan logout.
  Jadi test tidak akan pernah menyimpan, mengubah, atau menghapus data, walaupun validasi form di aplikasi
  ternyata gagal. TC-09 dan TC-16 memakai pengaman ini untuk memeriksa bahwa form kosong tidak terkirim.
- Test dijalankan satu per satu (`workers: 1`) dan tanpa pengulangan otomatis supaya tidak membebani server.
- Username dan password hanya disimpan di `.env`, dan file itu tidak ikut di-upload (sudah ada di `.gitignore`).
- TC-02 mencoba login dengan password salah satu kali. Jangan menjalankannya berulang-ulang dalam waktu dekat,
  karena akun QA bisa terkunci sementara.

## Catatan pemeliharaan

Selector di script memakai placeholder, nama field (`name="..."`), dan teks tombol yang terlihat di
SIBILL 1.1.6. Jika tampilan aplikasi berubah, perbarui selector di file test yang bersangkutan.
# QualityAssurace-sibill-playwright
