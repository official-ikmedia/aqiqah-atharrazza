# Undangan Aqiqah Digital — Atharrazza Sayyid Ali

Web undangan tasyakuran aqiqah statis yang siap di-upload ke **GitHub Pages** maupun **Netlify**.

## Mengapa Tampilan GitHub Pages Sempat Kosong?

Jika GitHub Pages diatur ke `Deploy from a branch → main / (root)`, GitHub akan membuka file `index.html` mentah yang masih berisi kode TypeScript (`/src/main.tsx`), sehingga browser menampilkan halaman kosong.

Gunakan salah satu dari 2 cara berikut agar langsung tampil normal:

### Cara 1 (Paling Mudah): Pilih Folder `/docs` di GitHub Pages
Folder `docs/` sudah berisi hasil build siap pakai (`docs/index.html`).
1. Buka repository GitHub Anda → **Settings → Pages**.
2. Pada **Build and deployment → Source**, pilih **Deploy from a branch**.
3. Pada **Branch**, pilih **`main`** (atau `master`), lalu ubah folder dari `/ (root)` menjadi **`/docs`**, kemudian klik **Save**.
4. Tunggu 1–2 menit lalu refresh link GitHub Pages Anda.

### Cara 2: Otomatis via GitHub Actions
1. Pastikan seluruh folder proyek termasuk `.github/workflows/deploy.yml` ikut ter-upload ke repository.
2. Buka **Settings → Pages → Source**, pilih **GitHub Actions**.
3. Cek tab **Actions** hingga workflow selesai berwarna hijau.

## Dashboard Pengaturan Undangan (Terpisah dari Tamu)

Undangan yang dibagikan ke tamu (`/` atau `/?to=Nama+Tamu`) tidak menampilkan tombol pengaturan apa pun.
Untuk membuka dashboard sederhana (edit data, lihat daftar RSVP/ucapan, dan buat link tamu WhatsApp), tambahkan **`?dashboard=1`** atau **`#/dashboard`** di akhir alamat website Anda (contoh: `https://username.github.io/nama-repo/?dashboard=1`).

## Mengedit Data Undangan Secara Manual

Buka `src/data/defaultInvitation.ts` (atau unduh file config dari Dashboard) untuk mengubah nama anak, orang tua, waktu acara, alamat, Google Maps, nomor WhatsApp, dan rekening **Bank BRI / Bank Sulselbar / DANA**, lalu jalankan `npm run build` (yang otomatis memperbarui `dist/` dan `docs/`).
