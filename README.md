# Permakultur

Website statis tentang permakultur: artikel, pustaka tanaman, kegiatan, dan 12 prinsip permakultur.
Konten dikelola lewat **Contentful**, situs di-host gratis di **Cloudflare Pages**, dan setiap kali konten dipublikasikan, situs otomatis dibangun ulang.

```
Edit di Contentful ──(publish)──► webhook ──► Cloudflare Pages build ulang ──► situs terbaru tayang (±1–2 menit)
```

## Isi project

| Bagian | Keterangan |
|---|---|
| `app/` | Halaman: Beranda, Artikel (+ detail), Pustaka Tanaman, Kegiatan, Tentang, 404, `feed.xml` (RSS), `sitemap.xml` |
| `components/` | Komponen tampilan, termasuk ilustrasi hutan pangan interaktif dan kartu "tanam bulan ini" |
| `lib/content.ts` | Satu-satunya tempat pengambilan data dari Contentful (saat build) |
| `content/demo.json` | Konten demo: dipakai kalau Contentful belum disambungkan, sekaligus bahan `npm run seed` |
| `scripts/seed-contentful.mjs` | Membuat semua content type + mengisi konten demo ke Contentful dalam satu perintah |

**Teknologi:** Next.js 16 (static export), Tailwind CSS 4, TypeScript. Font: Fraunces (judul) dan Plus Jakarta Sans (teks), keduanya disajikan langsung dari situs sendiri.

**Warna (palet 05 · Wild Meadow):** Wild Green `#476B50` · Goldenrod `#D6A83F` · Bloom `#B86F83` · Lavender `#8B83A8` · Cloud `#F2EEDF`. Semua token ada di `app/globals.css`.

## 1. Jalankan di komputer sendiri

Butuh Node.js 20.9 atau lebih baru.

```bash
npm install && npm run dev
```

Buka http://localhost:3000. Tanpa `.env.local`, situs memakai konten demo (ada label "Mode demo" di pojok kiri bawah).

## 2. Siapkan Contentful (sekali saja)

1. Daftar di https://www.contentful.com dan buat **space** baru (kosong).
2. Ambil tiga nilai dari **Settings**:
   - **Space ID**: Settings → General settings.
   - **Content Delivery API token**: Settings → API keys → Add API key → salin *Content Delivery API - access token*.
   - **Management token**: Settings → CMA tokens → Create personal access token.
3. Isi Contentful otomatis dengan content type dan konten demo (satu baris):

```bash
CONTENTFUL_SPACE_ID=isi_space_id CONTENTFUL_MANAGEMENT_TOKEN=isi_cma_token npm run seed
```

Skrip ini membuat 10 content type, mengunggah gambar demo ke Media, dan mempublikasikan semua konten demo. Aman dijalankan ulang: entri yang sudah ada tidak ditimpa.

Semua konten demo bertanda **(demo)** di judulnya. Untuk space yang sudah di-seed sebelum penanda ini ada, jalankan sekali:

```bash
CONTENTFUL_SPACE_ID=isi_space_id CONTENTFUL_MANAGEMENT_TOKEN=isi_cma_token npm run mark-demo
```

Skrip ini menonaktifkan webhook sementara (supaya tidak memicu puluhan build), memberi tanda, lalu memicu satu build di akhir.

4. Coba di lokal: salin `.env.example` menjadi `.env.local`, isi `CONTENTFUL_SPACE_ID` dan `CONTENTFUL_ACCESS_TOKEN`, lalu `npm run dev`. Label "Mode demo" akan hilang.

### Content type yang dibuat

| Content type | Untuk apa |
|---|---|
| **Pengaturan Situs** (`siteSettings`) | Nama situs, slogan, teks beranda, halaman Tentang, kontak. Juga field *Beranda · …* untuk menyembunyikan bagian beranda atau mengganti judulnya. Cukup satu entri. |
| **Artikel** (`article`) | Isi dalam Markdown. Kategori: Desain, Tanah, Air, Tanaman, Komunitas. Centang *Tampilkan di beranda* untuk menampilkannya di bagian bacaan pilihan. |
| **Kegiatan** (`event`) | Otomatis berpindah ke "sudah lewat" setelah tanggalnya lewat, tanpa perlu build ulang. |
| **Tanaman** (`plant`) | Lapis hutan pangan + bulan tanam. Dipakai di pustaka tanaman, ilustrasi interaktif, dan kartu "tanam bulan ini". |
| **Prinsip Permakultur** (`principle`) | 12 prinsip di halaman Tentang. |
| **Halaman Tambahan** (`page`) | Halaman bebas buatan operator, misalnya Galeri, Donasi, atau Kontak. Alamatnya `/slug/`. Bisa diisi Markdown, blok, atau keduanya, dan bisa dimunculkan di menu header serta footer. |
| **Blok · Teks / Gambar / Galeri / Ajakan** | Penyusun halaman bebas (*page builder*). Dipasang lewat field *Blok* di Halaman; urutannya bisa diubah dengan menyeret. |

Slug halaman bebas tidak boleh sama dengan alamat bawaan (`artikel`, `tanaman`, `kegiatan`, `tentang`, `demo`); halaman seperti itu diabaikan saat build.

Foto bersifat opsional. Artikel dan kegiatan tanpa foto otomatis mendapat ilustrasi padang bunga yang unik untuk tiap judul.

## 3. Deploy gratis ke Cloudflare Pages

1. Unggah project ini ke repo GitHub (boleh privat).
2. Cloudflare dashboard → **Workers & Pages** → **Create** → tab **Pages** → **Connect to Git** → pilih repo.
3. Pengaturan build:
   - Framework preset: **Next.js (Static HTML Export)**
   - Build command: `npm run build`
   - Build output directory: `out`
4. **Environment variables** (Production):
   - `CONTENTFUL_SPACE_ID`
   - `CONTENTFUL_ACCESS_TOKEN` (token *Delivery*, bukan management token)
   - `NEXT_PUBLIC_SITE_URL` = alamat situs, mis. `https://permakultur.pages.dev`
5. **Save and Deploy.** Versi Node sudah dikunci lewat file `.node-version` (22).

## 4. Sambungkan Contentful → build ulang otomatis

1. Cloudflare: project Pages → **Settings** → **Builds** → **Deploy hooks** → **Add deploy hook** (nama: `contentful`, branch: `main`). Salin URL-nya.
2. Contentful: **Settings** → **Webhooks** → **Add Webhook**.
   - URL: tempel URL deploy hook, method **POST**.
   - Triggers: pilih *Select specific triggering events*, centang **Publish** dan **Unpublish** untuk **Entry** dan **Asset**.
3. Simpan. Coba ubah satu artikel lalu Publish; dalam 1–2 menit perubahannya tayang.

## Struktur situs (permintaan Pak Anam)

- **Beranda satu halaman:** Hero, Apa itu Permakultur, Permakultur di Indonesia (foto kebun Magelang), Profil guru (foto + video YouTube), artikel terbaru, ajakan Akademi.
- **Sub-halaman:** Etika (`/etika`), Artikel, Akademi (`/akademi`: program + jadwal), Kontak Kami (`/kontak`). Pustaka Tanaman tetap ada, ditautkan dari footer dan halaman Etika.
- **Mengisi foto dan video:** Contentful → Pengaturan Situs → isi *Foto guru*, *Foto kebun*, dan *Tautan video YouTube*. Selama kosong, beranda menampilkan kotak penanda. Kotak video hanya tampil bila tautan diisi.
- **Program Akademi:** Contentful → jenis konten *Program Akademi* (dibuat oleh `npm run seed`). Jadwal diambil dari jenis konten *Kegiatan*.
- Formulir Kontak tidak memakai server: pesan dikirim lewat WhatsApp atau aplikasi email pengunjung.

## Multibahasa (Indonesia & Inggris)

- Bahasa Indonesia di `/`, Inggris di `/en/`. Tombol **ID | EN** ada di header. Teks antarmuka ada di `lib/i18n.ts`.
- Isi konten diterjemahkan di Contentful lewat locale **English** (`en`). Kolom yang belum diterjemahkan otomatis memakai teks Indonesia, jadi tidak pernah kosong. Slug, tanggal, kategori, dan gambar sama untuk kedua bahasa.
- Menyiapkan Contentful yang sudah terisi: `git pull`, lalu `CONTENTFUL_SPACE_ID=xxx CONTENTFUL_MANAGEMENT_TOKEN=CFPAT-xxx npm run add-english`. Skrip ini membuat locale English, menandai kolom teks dapat diterjemahkan, dan mengisi terjemahan demo hanya di kolom Inggris yang masih kosong. Space baru cukup `npm run seed` (sudah termasuk langkah ini).
- Menerjemahkan konten sendiri: buka entri di Contentful, pilih **English** di panel Locales (kanan), isi teksnya, lalu Publish.
- Tanpa locale English di Contentful, versi `/en/` tetap jalan: antarmuka Inggris dengan isi Indonesia.

## Hal yang perlu diketahui

- **Ini situs statis.** Konten baru tayang setelah build selesai, bukan seketika. "Tanam bulan ini" dan status kegiatan dihitung di browser pengunjung, jadi tetap akurat walau tidak ada build baru.
- **Paket gratis Contentful** ditujukan untuk belajar dan proyek non-komersial. Kalau situs ini dipakai untuk usaha, cek ketentuan terbaru di halaman harga Contentful.
- **Kalau Contentful gagal diakses saat build**, build sengaja dibuat gagal, sehingga versi situs sebelumnya tetap tayang dan tidak pernah tampil kosong.
- Mengubah warna: edit blok `@theme` di `app/globals.css`. Mengubah konten demo: edit `content/demo.json`.
