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
const image = (id, name) => f(id, name, "Link", { linkType: "Asset", validations: [{ linkMimetypeGroup: ["image"] }] });
const oneOf = (values) => ({ validations: [{ in: values }] });

const CONTENT_TYPES = [
  {
    id: "siteSettings", name: "Pengaturan Situs", displayField: "siteName",
    description: "Cukup satu entri. Judul, teks beranda, halaman Tentang, dan kontak.",
    fields: [
      f("siteName", "Nama situs", "Symbol", req),
      f("tagline", "Slogan", "Symbol"),
      f("heroTitle", "Judul besar beranda", "Symbol"),
      f("heroSubtitle", "Teks pembuka beranda", "Text"),
      image("heroImage", "Foto beranda (opsional)"),
      f("aboutTitle", "Judul halaman Tentang", "Symbol"),
      f("aboutBody", "Isi halaman Tentang (Markdown)", "Text"),
      f("email", "Email", "Symbol"),
      f("whatsapp", "Nomor WhatsApp (format 628…)", "Symbol"),
      f("instagram", "Username Instagram", "Symbol"),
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
      f("slug", "Slug (alamat URL)", "Symbol", { required: true, validations: [{ unique: true }, { regexp: { pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$" } }] }),
      f("category", "Kategori", "Symbol", { required: true, ...oneOf(CATEGORIES) }),
      f("excerpt", "Ringkasan", "Text", req),
      f("body", "Isi (Markdown)", "Text", req),
      image("coverImage", "Foto sampul (opsional, kosong = ilustrasi otomatis)"),
      f("publishDate", "Tanggal terbit", "Date", req),
      f("author", "Penulis", "Symbol"),
      f("featured", "Tampilkan di beranda", "Boolean"),
    ],
  },
  {
    id: "event", name: "Kegiatan", displayField: "title",
    fields: [
      f("title", "Judul", "Symbol", req),
      f("slug", "Slug", "Symbol", { required: true, validations: [{ unique: true }] }),
      f("date", "Tanggal & jam", "Date", req),
      f("location", "Lokasi", "Symbol", req),
      f("summary", "Deskripsi singkat", "Text", req),
      f("registrationUrl", "Tautan pendaftaran (opsional)", "Symbol"),
      image("coverImage", "Foto (opsional)"),
    ],
  },
  {
    id: "plant", name: "Tanaman", displayField: "name",
    fields: [
      f("name", "Nama", "Symbol", req),
      f("latinName", "Nama latin", "Symbol"),
      f("layer", "Lapis hutan pangan", "Symbol", { required: true, ...oneOf(LAYERS) }),
      f("functions", "Fungsi di kebun", "Array", { items: { type: "Symbol" } }),
      f("plantingMonths", "Bulan tanam", "Array", { items: { type: "Symbol", ...oneOf(MONTHS) } }),
      f("description", "Deskripsi", "Text"),
      image("image", "Foto (opsional)"),
    ],
  },
  // ── Blok penyusun halaman bebas ──
  {
    id: "blockText", name: "Blok · Teks", displayField: "heading",
    description: "Subjudul (opsional) dan teks Markdown.",
    fields: [f("heading", "Subjudul (opsional)", "Symbol"), f("body", "Isi (Markdown)", "Text", req)],
  },
  {
    id: "blockImage", name: "Blok · Gambar", displayField: "caption",
    description: "Satu gambar lebar dengan keterangan.",
    fields: [image("image", "Gambar"), f("caption", "Keterangan (opsional)", "Symbol")].map((x) => (x.id === "image" ? { ...x, required: true } : x)),
  },
  {
    id: "blockGallery", name: "Blok · Galeri", displayField: "heading",
    description: "Kumpulan foto dalam kotak-kotak persegi. Foto bisa diklik untuk dibuka penuh.",
    fields: [
      f("heading", "Subjudul (opsional)", "Symbol"),
      f("images", "Foto-foto", "Array", { required: true, items: { type: "Link", linkType: "Asset", validations: [{ linkMimetypeGroup: ["image"] }] } }),
    ],
  },
  {
    id: "blockCallout", name: "Blok · Ajakan", displayField: "heading",
    description: "Kotak hijau besar dengan judul, teks singkat, dan tombol.",
    fields: [
      f("heading", "Judul", "Symbol", req),
      f("body", "Teks singkat (opsional)", "Text"),
      f("buttonLabel", "Tulisan tombol (opsional)", "Symbol"),
      f("buttonUrl", "Tautan tombol (opsional, diawali https:// atau /)", "Symbol"),
    ],
  },
  {
    id: "page", name: "Halaman", displayField: "title",
    description: "Halaman bebas, misalnya Galeri, Donasi, atau Kontak. Bisa diisi teks saja, blok saja, atau keduanya.",
    fields: [
      f("title", "Judul", "Symbol", req),
      f("slug", "Slug (alamat URL)", "Symbol", { required: true, validations: [{ unique: true }, { regexp: { pattern: "^[a-z0-9]+(?:-[a-z0-9]+)*$" } }] }),
      f("intro", "Pengantar (opsional)", "Text"),
      image("coverImage", "Foto sampul (opsional)"),
      f("body", "Isi (Markdown, opsional)", "Text"),
      f("blocks", "Blok (opsional, urutan bisa diubah)", "Array", { items: { type: "Link", linkType: "Entry", validations: [{ linkContentType: ["blockText", "blockImage", "blockGallery", "blockCallout"] }] } }),
      f("showInMenu", "Tampilkan di menu", "Boolean", { default: false }),
      f("menuOrder", "Urutan di menu (angka kecil di depan)", "Integer"),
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
const WIDGETS = {
  article: { slug: "slugEditor", body: "markdown", category: "dropdown", featured: "boolean" },
  event: { slug: "slugEditor" },
  plant: { layer: "dropdown", plantingMonths: "checkbox", functions: "tagEditor" },
  siteSettings: { aboutBody: "markdown" },
  page: { slug: "slugEditor", body: "markdown", showInMenu: "boolean" },
  blockText: { body: "markdown" },
};

const client = createClient({ accessToken: TOKEN }, { type: "plain", defaults: { spaceId: SPACE, environmentId: ENV } });

async function upsertContentType(ct, locale) {
  // `default` di definisi field → defaultValue Contentful untuk locale utama
  const fields = ct.fields.map(({ default: def, ...x }) => (def === undefined ? x : { ...x, defaultValue: { [locale]: def } }));
  const body = { name: ct.name, displayField: ct.displayField, description: ct.description ?? "", fields };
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

  const widgets = WIDGETS[ct.id];
  if (widgets) {
    try {
      const ei = await client.editorInterface.get({ contentTypeId: ct.id });
      ei.controls = (ei.controls ?? []).map((c) => (widgets[c.fieldId] ? { ...c, widgetId: widgets[c.fieldId], widgetNamespace: "builtin" } : c));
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
      title: { [locale]: alt },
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
  for (const p of demo.plants) await createEntry("plant", safeId(`plant-${p.name}`), p, locale);
  for (const pg of demo.pages ?? []) await createPage(pg, locale);

  console.log("\n✓ Selesai. Buka Contentful → Content untuk melihat dan mengedit semuanya.");
}

main().catch((e) => {
  console.error("\n✗ Gagal:", e?.message ?? e);
  process.exit(1);
});
