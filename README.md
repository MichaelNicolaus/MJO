# MJO – Sistem Informasi F&B (versi web)

Prototipe front-end (HTML, CSS, JavaScript) dari desain Figma "MJO – Sistem Informasi F&B (UI/UX)".
Tanpa framework dan tanpa proses build. Buka `index.html` di browser.

## Halaman
| File | Layar di Figma |
|---|---|
| index.html | 01 Login |
| login-gagal.html | 01b Login gagal |
| home.html | 02 Home (Admin) |
| home-menu.html | 02b Menu profil |
| logout.html | 02c Konfirmasi logout |
| logout-sukses.html | 02d Setelah logout |
| stock.html | 03 Stock |
| stock-tambah.html | 03b Tambah stok |
| stock-hapus.html | 03c Konfirmasi hapus |
| story-stock.html | 04 Story Stock |
| revenue.html | 05 Revenue |
| download-report.html | 06 Download Report |
| profile.html | 07 Profile |

Di layar HP (lebar ≤ 700px), Login, Home, dan Stock memakai desain M1–M3.

## Publikasi di GitHub Pages
1. Buat repository baru (misalnya `mjo-web`), visibilitas Public.
2. **Add file → Upload files**, lalu seret SEMUA file di folder ini (semuanya sejajar, tanpa subfolder). Commit.
3. **Settings → Pages → Build and deployment**: Source "Deploy from a branch", branch `main`, folder `/ (root)`, Save.
4. Tunggu 1–2 menit. Alamatnya: `https://USERNAME.github.io/mjo-web/`

## Batasan
Ini hanya tampilan (front-end). Belum ada server atau database:
- Login hanya memeriksa kedua kolom terisi.
- Data tabel adalah contoh dari desain dan tidak tersimpan.

Font Plus Jakarta Sans disertakan dengan lisensi SIL OFL (`OFL-LICENSE.txt`).
