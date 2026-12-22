#!/usr/bin/env node
/**
 * Isi Contentful otomatis: membuat semua content type + memasukkan konten demo.
 * ─────────────────────────────────────────────────────────────────────────────
 * Pemakaian (sekali saja, dari folder project):
 *
 *   CONTENTFUL_SPACE_ID=xxx CONTENTFUL_MANAGEMENT_TOKEN=CFPAT-xxx npm run seed
 *
 * Aman dijalankan berulang: content type yang sudah ada akan diperbarui,
 * entri yang sudah ada (ID sama) dilewati sehingga editan kamu tidak tertimpa.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import { readFileSync } from "node:fs";
import contentfulManagement from "contentful-management";
import { LOCALIZED, addEnglish } from "./add-english.mjs";
const { createClient } = contentfulManagement;

const SPACE = process.env.CONTENTFUL_SPACE_ID;
const TOKEN = process.env.CONTENTFUL_MANAGEMENT_TOKEN;
const ENV = process.env.CONTENTFUL_ENVIRONMENT || "master";
if (!SPACE || !TOKEN) {
  console.error("✗ Isi CONTENTFUL_SPACE_ID dan CONTENTFUL_MANAGEMENT_TOKEN dulu.");
  process.exit(1);
}

const demo = JSON.parse(readFileSync(new URL("../content/demo.json", import.meta.url), "utf8"));
const CATEGORIES = ["Desain", "Tanah", "Air", "Tanaman", "Komunitas"];
const LAYERS = ["Kanopi", "Sub-kanopi", "Semak", "Herba", "Penutup tanah", "Umbi", "Rambat"];
const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

// ── Definisi field ─────────────────────────────────────────────────────────
const f = (id, name, type, extra = {}) => ({ id, name, type, localized: false, required: false, ...extra });
const req = { required: true };
const image = (id, name, extra = {}) => f(id, name, "Link", { linkType: "Asset", validations: [{ linkMimetypeGroup: ["image"] }], ...extra });
const oneOf = (values) => ({ validations: [{ in: values }] });

const CONTENT_TYPES = [
  {
    id: "siteSettings", name: "Pengaturan Situs", displayField: "siteName",
    description: "Cukup satu entri. Judul dan teks beranda, profil guru, foto, video, dan kontak.",
    fields: [
      f("siteName", "Nama situs", "Symbol", req),
      f("tagline", "Slogan", "Symbol"),
      f("heroTitle", "Judul besar beranda", "Symbol", { help: "Dua kata terakhir otomatis dicetak miring dengan stabilo kuning." }),
      f("heroSubtitle", "Teks pembuka beranda", "Text"),
      image("heroImage", "Foto beranda", { help: "Opsional." }),
      f("aboutTitle", "Judul Apa itu Permakultur (beranda)", "Symbol"),
      f("aboutBody", "Isi Apa itu Permakultur (beranda)", "Text", { help: "Markdown. Dua paragraf tampil berdampingan di kotak hijau beranda." }),
      f("indonesiaTitle", "Judul Permakultur di Indonesia", "Symbol"),
      f("indonesiaBody", "Isi Permakultur di Indonesia", "Text"),
      image("gardenPhoto", "Foto kebun (beranda)", { help: "Foto kebun di Magelang. Tampil di bagian Permakultur di Indonesia." }),
      f("gardenCaption", "Keterangan foto kebun", "Symbol"),
      f("profileName", "Nama guru (profil)", "Symbol"),
      f("profileRole", "Jabatan guru (profil)", "Symbol"),
      f("profileBody", "Profil singkat guru", "Text"),
      image("profilePhoto", "Foto guru (profil)"),
      f("videoUrl", "Tautan video YouTube", "Symbol", { help: "Tempel tautan YouTube biasa (youtu.be atau youtube.com/watch). Kosong = kotak video disembunyikan." }),
      f("videoTitle", "Judul video", "Symbol"),
      f("email", "Email", "Symbol"),
      f("whatsapp", "Nomor WhatsApp", "Symbol", { help: "Tulis dengan kode negara, tanpa + atau spasi. Contoh: 6281234567890." }),
      f("instagram", "Username Instagram", "Symbol", { help: "Tanpa @. Contoh: permakultur.id" }),
      f("address", "Alamat", "Symbol"),
      // Pengaturan bagian beranda. Kosong = memakai judul bawaan.
      f("homeShowEthics", "Beranda · Tampilkan tiga etika", "Boolean", { default: true }),
      f("homeShowFeatured", "Beranda · Tampilkan bacaan pilihan", "Boolean", { default: true }),
      f("homeFeaturedEyebrow", "Beranda · Label kecil bacaan pilihan", "Symbol"),
      f("homeFeaturedTitle", "Beranda · Judul bacaan pilihan", "Symbol"),
      f("homeShowFoodForest", "Beranda · Tampilkan hutan pangan interaktif", "Boolean", { default: true }),
      f("homeFoodForestEyebrow", "Beranda · Label kecil hutan pangan", "Symbol"),
      f("homeFoodForestTitle", "Beranda · Judul hutan pangan", "Symbol"),
      f("homeShowThisMonth", "Beranda · Tampilkan tanam bulan ini", "Boolean", { default: true }),
      f("homeShowEvents", "Beranda · Tampilkan kegiatan", "Boolean", { default: true }),
      f("homeEventsEyebrow", "Beranda · Label kecil kegiatan", "Symbol"),
      f("homeEventsTitle", "Beranda · Judul kegiatan", "Symbol"),
      f("homeShowAbout", "Beranda · Tampilkan kotak Tentang", "Boolean", { default: true }),
    ],
  },
  {
    id: "article", name: "Artikel", displayField: "title",
    fields: [
      f("title", "Judul", "Symbol", req),
      f("slug", "Slug", "Symbol", { help: "Alamat halaman. Hanya huruf kecil, angka, dan tanda -. Jangan diubah setelah tayang.", required: true, validations: [{ unique: true }, { regexp: { pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$" } }] }),
      f("category", "Kategori", "Symbol", { required: true, ...oneOf(CATEGORIES) }),
      f("excerpt", "Ringkasan", "Text", { required: true, help: "1–2 kalimat. Tampil di kartu artikel dan saat tautan dibagikan." }),
      f("body", "Isi", "Text", { required: true, help: "Markdown: ## subjudul, **tebal**, - daftar. Lihat panduan operator." }),
      image("coverImage", "Foto sampul", { help: "Opsional, kosong = ilustrasi otomatis." }),
      f("publishDate", "Tanggal terbit", "Date", req),
      f("author", "Penulis", "Symbol"),
      f("featured", "Tampilkan di beranda", "Boolean", { help: "Beranda menampilkan 3 artikel; yang ditandai didahulukan." }),
    ],
  },
  {
    id: "event", name: "Kegiatan", displayField: "title",
    fields: [
      f("title", "Judul", "Symbol", req),
      f("slug", "Slug", "Symbol", { required: true, validations: [{ unique: true }] }),
      f("date", "Tanggal & jam", "Date", { required: true, help: "Pastikan zona waktu UTC+07:00 (WIB)." }),
      f("location", "Lokasi", "Symbol", req),
      f("summary", "Deskripsi singkat", "Text", req),
      f("registrationUrl", "Tautan pendaftaran", "Symbol", { help: "Opsional. Diawali https://. Jika diisi, muncul tombol Daftar." }),
      image("coverImage", "Foto", { help: "Saat ini belum ditampilkan di website." }),
    ],
  },
  {
    id: "plant", name: "Tanaman", displayField: "name",
    fields: [
      f("name", "Nama", "Symbol", req),
      f("latinName", "Nama latin", "Symbol"),
      f("layer", "Lapis hutan pangan", "Symbol", { required: true, ...oneOf(LAYERS) }),
      f("functions", "Fungsi di kebun", "Array", { items: { type: "Symbol" } }),
      f("plantingMonths", "Bulan tanam", "Array", { help: "Centang bulan yang cocok untuk mulai menanam.", items: { type: "Symbol", ...oneOf(MONTHS) } }),
      f("description", "Deskripsi", "Text"),
      image("image", "Foto", { help: "Opsional." }),
    ],
  },
  // ── Blok penyusun halaman bebas ──
  {
    id: "blockText", name: "Blok · Teks", displayField: "heading",
    description: "Subjudul (opsional) dan teks Markdown.",
    fields: [f("heading", "Subjudul", "Symbol"), f("body", "Isi (Markdown)", "Text", req)],
  },
  {
    id: "blockImage", name: "Blok · Gambar", displayField: "caption",
    description: "Satu gambar lebar dengan keterangan.",
    fields: [image("image", "Gambar"), f("caption", "Keterangan", "Symbol", { help: "Opsional. Tampil di bawah gambar." })].map((x) => (x.id === "image" ? { ...x, required: true } : x)),
  },
  {
    id: "blockGallery", name: "Blok · Galeri", displayField: "heading",
    description: "Kumpulan foto dalam kotak-kotak persegi. Foto bisa diklik untuk dibuka penuh.",
    fields: [
      f("heading", "Subjudul", "Symbol", { help: "Opsional." }),
      f("images", "Foto-foto", "Array", { required: true, items: { type: "Link", linkType: "Asset", validations: [{ linkMimetypeGroup: ["image"] }] } }),
    ],
  },
  {
    id: "blockCallout", name: "Blok · Ajakan", displayField: "heading",
    description: "Kotak hijau besar dengan judul, teks singkat, dan tombol.",
    fields: [
      f("heading", "Judul", "Symbol", req),
      f("body", "Teks singkat", "Text", { help: "Opsional." }),
      f("buttonLabel", "Tulisan tombol", "Symbol", { help: "Opsional." }),
      f("buttonUrl", "Tautan tombol", "Symbol", { help: "Diawali https:// untuk situs lain, atau / untuk halaman di website ini. Tombol tampil jika tulisan dan tautan diisi." }),
    ],
  },
  {
    id: "page", name: "Halaman Tambahan", displayField: "title",
    description: "Halaman bebas, misalnya Galeri, Donasi, atau Kontak. Bisa diisi teks saja, blok saja, atau keduanya.",
    fields: [
      f("title", "Judul", "Symbol", req),
      f("slug", "Slug", "Symbol", { help: "Alamat halaman. Hanya huruf kecil, angka, dan tanda -. Jangan diubah setelah tayang.", required: true, validations: [{ unique: true }, { regexp: { pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$" } }] }),
      f("intro", "Pengantar", "Text", { help: "Opsional." }),
      image("coverImage", "Foto sampul", { help: "Opsional." }),
      f("body", "Isi", "Text", { help: "Markdown, opsional." }),
      f("blocks", "Blok", "Array", { help: "Opsional. Setiap blok harus di-Publish juga. Seret untuk mengubah urutan.", items: { type: "Link", linkType: "Entry", validations: [{ linkContentType: ["blockText", "blockImage", "blockGallery", "blockCallout"] }] } }),
      f("showInMenu", "Tampilkan di menu", "Boolean", { default: false }),
      f("menuOrder", "Urutan di menu", "Integer", { help: "Angka kecil tampil lebih dulu, misalnya 10, 20, 30." }),
    ],
  },
  {
    id: "program", name: "Program Akademi", displayField: "title",
    description: "Kursus dan pelatihan yang tampil di halaman Akademi.",
    fields: [
      f("title", "Nama program", "Symbol", req),
      f("slug", "Slug", "Symbol", { help: "Huruf kecil, angka, dan tanda -.", required: true, validations: [{ unique: true }, { regexp: { pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$" } }] }),
      f("duration", "Durasi", "Symbol", { help: "Contoh: 72 jam pelajaran, 1 hari." }),
      f("summary", "Ringkasan", "Text", req),
      f("body", "Rincian (opsional)", "Text", { help: "Markdown. Tampil di bawah ringkasan." }),
      f("registrationUrl", "Tautan pendaftaran", "Symbol", { help: "Opsional. Kosong = tombol memakai WhatsApp dari Pengaturan Situs." }),
      f("order", "Urutan", "Integer", { help: "Angka kecil tampil lebih dulu: 10, 20, 30." }),
    ],
  },
  {
    id: "principle", name: "Prinsip Permakultur", displayField: "title",
    fields: [
      f("number", "Nomor urut", "Integer", req),
      f("title", "Judul", "Symbol", req),
      f("summary", "Penjelasan", "Text"),
    ],
  },
];

// Tampilan editor yang lebih nyaman untuk beberapa field
// Teks panjang yang tampil sebagai teks biasa memakai kotak teks biasa (multipleLine),
// bukan editor Markdown bawaan Contentful, supaya tanda ** tidak ikut tampil di website.
const WIDGETS = {
  article: { slug: "slugEditor", body: "markdown", category: "dropdown", featured: "boolean", excerpt: "multipleLine" },
  event: { slug: "slugEditor", summary: "multipleLine" },
  plant: { layer: "dropdown", plantingMonths: "checkbox", functions: "tagEditor", description: "multipleLine" },
  principle: { summary: "multipleLine" },
  program: { slug: "slugEditor", summary: "multipleLine", body: "markdown" },
  siteSettings: { aboutBody: "markdown", heroSubtitle: "multipleLine", indonesiaBody: "multipleLine", profileBody: "multipleLine" },
  page: { slug: "slugEditor", body: "markdown", showInMenu: "boolean", intro: "multipleLine" },
  blockText: { body: "markdown" },
  blockCallout: { body: "multipleLine" },
};

const client = createClient({ accessToken: TOKEN }, { type: "plain", defaults: { spaceId: SPACE, environmentId: ENV } });

async function upsertContentType(ct, locale) {
  // `default` di definisi field → defaultValue Contentful untuk locale utama
  const fields = ct.fields.map(({ default: def, ...x }) => {
    delete x.help;
    return def === undefined ? x : { ...x, defaultValue: { [locale]: def } };
  });
  const helps = Object.fromEntries(ct.fields.filter((x) => x.help).map((x) => [x.id, x.help]));
  const tooLong = fields.filter((x) => x.name.length > 50).map((x) => x.name);
  if (tooLong.length) throw new Error(`Nama field lebih dari 50 karakter: ${tooLong.join(", ")}`);
  // Kolom teks dapat diterjemahkan (bahasa Indonesia & Inggris); lihat scripts/add-english.mjs
  const loc = LOCALIZED[ct.id] ?? [];
  const body = { name: ct.name, displayField: ct.displayField, description: ct.description ?? "", fields: fields.map((x) => (loc.includes(x.id) ? { ...x, localized: true } : x)) };
  let saved;
  try {
    const existing = await client.contentType.get({ contentTypeId: ct.id });
    saved = await client.contentType.update({ contentTypeId: ct.id }, { ...existing, ...body });
    console.log(`↻ content type ${ct.id} diperbarui`);
  } catch (e) {
    if (e?.name !== "NotFound" && !String(e?.message).includes("404")) throw e;
    saved = await client.contentType.createWithId({ contentTypeId: ct.id }, body);
    console.log(`+ content type ${ct.id} dibuat`);
  }
  await client.contentType.publish({ contentTypeId: ct.id }, saved);

  const widgets = WIDGETS[ct.id] ?? {};
  if (Object.keys(widgets).length || Object.keys(helps).length) {
    try {
      const ei = await client.editorInterface.get({ contentTypeId: ct.id });
      ei.controls = (ei.controls ?? []).map((c) => ({
        ...c,
        ...(widgets[c.fieldId] ? { widgetId: widgets[c.fieldId], widgetNamespace: "builtin" } : {}),
        ...(helps[c.fieldId] ? { settings: { ...(c.settings ?? {}), helpText: helps[c.fieldId] } } : {}),
      }));
      await client.editorInterface.update({ contentTypeId: ct.id }, ei);
    } catch (e) {
      console.warn(`  (editor ${ct.id} tidak diubah: ${e.message?.slice(0, 80)})`);
    }
  }
}

const safeId = (s) => s.toLowerCase().replace(/[^a-z0-9-_.]/g, "-").slice(0, 64);

async function createEntry(contentTypeId, entryId, data, locale) {
  const fields = Object.fromEntries(
    Object.entries(data).filter(([, v]) => v !== "" && v !== undefined && v !== null).map(([k, v]) => [k, { [locale]: v }]));
  try {
    await client.entry.get({ entryId });
    console.log(`· ${contentTypeId}/${entryId} sudah ada, dilewati`);
    return;
  } catch { /* belum ada → buat */ }
  const entry = await client.entry.createWithId({ contentTypeId, entryId }, { fields });
  await client.entry.publish({ entryId }, entry);
  console.log(`+ ${contentTypeId}/${entryId}`);
}

const link = (linkType, id) => ({ sys: { type: "Link", linkType, id } });

/** Unggah gambar demo dari public/demo ke Media Contentful (sekali saja per gambar). */
async function ensureAsset(url, alt, locale) {
  const fileName = url.split("/").pop();
  const assetId = safeId(`demo-${fileName.replace(/\.[a-z]+$/, "")}`);
  try {
    await client.asset.get({ assetId });
    return assetId;
  } catch { /* belum ada → unggah */ }
  const file = readFileSync(new URL(`../public${url}`, import.meta.url));
  const upload = await client.upload.create({}, { file });
  const asset = await client.asset.createWithId({ assetId }, {
    fields: {
      title: { [locale]: `${alt} (demo)` },
      description: { [locale]: alt },
      file: { [locale]: { contentType: fileName.endsWith(".svg") ? "image/svg+xml" : "image/jpeg", fileName, uploadFrom: link("Upload", upload.sys.id) } },
    },
  });
  const processed = await client.asset.processForAllLocales({}, asset);
  await client.asset.publish({ assetId }, processed);
  console.log(`+ media/${assetId}`);
  return assetId;
}

const BLOCK_TYPES = { text: "blockText", image: "blockImage", gallery: "blockGallery", callout: "blockCallout" };

async function createPage(page, locale) {
  const blockLinks = [];
  for (const [i, b] of (page.blocks ?? []).entries()) {
    const { type, ...data } = b;
    if (type === "image") data.image = link("Asset", await ensureAsset(b.image.url, b.image.alt, locale));
    if (type === "gallery") {
      data.images = [];
      for (const img of b.images) data.images.push(link("Asset", await ensureAsset(img.url, img.alt, locale)));
    }
    const entryId = safeId(`block-${page.slug}-${i + 1}`);
    await createEntry(BLOCK_TYPES[type], entryId, data, locale);
    blockLinks.push(link("Entry", entryId));
  }
  const fields = { ...page, blocks: blockLinks };
  await createEntry("page", safeId(`page-${page.slug}`), fields, locale);
}

async function main() {
  const locales = await client.locale.getMany({});
  const locale = locales.items.find((l) => l.default)?.code ?? "en-US";
  console.log(`Space ${SPACE} · environment ${ENV} · locale ${locale}\n`);

  for (const ct of CONTENT_TYPES) await upsertContentType(ct, locale);
  console.log("");

  await createEntry("siteSettings", "site-settings", demo.settings, locale);
  for (const p of demo.principles) await createEntry("principle", `principle-${p.number}`, p, locale);
  for (const a of demo.articles) await createEntry("article", safeId(`article-${a.slug}`), a, locale);
  for (const e of demo.events) await createEntry("event", safeId(`event-${e.slug}`), e, locale);
  for (const p of demo.programs ?? []) await createEntry("program", safeId(`program-${p.slug}`), p, locale);
  for (const p of demo.plants) await createEntry("plant", safeId(`plant-${p.name.replace(/ \(demo\)$/, "")}`), p, locale);
  for (const pg of demo.pages ?? []) await createPage(pg, locale);

  console.log("\nMenambah bahasa Inggris…");
  await addEnglish(client);

  console.log("\n✓ Selesai. Buka Contentful → Content untuk melihat dan mengedit semuanya.");
}

main().catch((e) => {
  console.error("\n✗ Gagal:", e?.message ?? e);
  process.exit(1);
});
