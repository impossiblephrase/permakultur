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
};

const client = createClient({ accessToken: TOKEN }, { type: "plain", defaults: { spaceId: SPACE, environmentId: ENV } });

async function upsertContentType(ct) {
  const body = { name: ct.name, displayField: ct.displayField, description: ct.description ?? "", fields: ct.fields };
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

async function main() {
  const locales = await client.locale.getMany({});
  const locale = locales.items.find((l) => l.default)?.code ?? "en-US";
  console.log(`Space ${SPACE} · environment ${ENV} · locale ${locale}\n`);

  for (const ct of CONTENT_TYPES) await upsertContentType(ct);
  console.log("");

  await createEntry("siteSettings", "site-settings", demo.settings, locale);
  for (const p of demo.principles) await createEntry("principle", `principle-${p.number}`, p, locale);
  for (const a of demo.articles) await createEntry("article", safeId(`article-${a.slug}`), a, locale);
  for (const e of demo.events) await createEntry("event", safeId(`event-${e.slug}`), e, locale);
  for (const p of demo.plants) await createEntry("plant", safeId(`plant-${p.name}`), p, locale);

  console.log("\n✓ Selesai. Buka Contentful → Content untuk melihat dan mengedit semuanya.");
}

main().catch((e) => {
  console.error("\n✗ Gagal:", e?.message ?? e);
  process.exit(1);
});
