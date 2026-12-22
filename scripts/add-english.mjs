#!/usr/bin/env node
/**
 * Menambah bahasa Inggris ke Contentful.
 * ─────────────────────────────────────────────────────────────────────────────
 *   CONTENTFUL_SPACE_ID=xxx CONTENTFUL_MANAGEMENT_TOKEN=CFPAT-xxx npm run add-english
 *
 * Yang dilakukan (aman dijalankan berulang):
 *  1. Membuat locale "English" (kode `en`) yang jatuh ke bahasa Indonesia bila belum diterjemahkan,
 *     dan mengganti nama locale utama menjadi "Bahasa Indonesia".
 *  2. Menandai kolom teks sebagai "dapat diterjemahkan" di content type (isi lama tidak berubah).
 *  3. Mengisi terjemahan Inggris untuk entri demo buatan `npm run seed`, HANYA di kolom
 *     Inggris yang masih kosong DAN hanya bila teks Indonesianya masih sama dengan demo.
 *     Terjemahan yang sudah kamu tulis tidak ditimpa. Terjemahan demo yang tidak cocok lagi
 *     (karena teks Indonesia diubah) dihapus supaya halaman Inggris kembali memakai teks Indonesia.
 *  4. Webhook dinonaktifkan sementara lalu build dipicu SEKALI di akhir.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import { readFileSync as _rf } from "node:fs";
// Baca .env.local (tidak ikut Git) bila variabel belum diisi lewat command.
try { for (const l of _rf(new URL("../.env.local", import.meta.url), "utf8").split("\n")) { const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ""); } } catch {}

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import contentfulManagement from "contentful-management";
const { createClient } = contentfulManagement;

const read = (f) => JSON.parse(readFileSync(new URL(`../content/${f}`, import.meta.url), "utf8"));
const safeId = (s) => s.toLowerCase().replace(/[^a-z0-9-_.]/g, "-").slice(0, 64);
const empty = (v) => v === undefined || v === null || v === "" || (Array.isArray(v) && !v.length);

/** Kolom yang diterjemahkan per content type. Sisanya (slug, tanggal, kategori, gambar, tautan) sama untuk semua bahasa. */
export const LOCALIZED = {
  siteSettings: ["tagline", "heroTitle", "heroEyebrow", "heroButton1Label", "heroButton2Label", "heroSubtitle", "whatEyebrow", "aboutTitle", "aboutBody", "aboutButton", "indonesiaEyebrow", "indonesiaTitle", "indonesiaBody", "gardenCaption", "profileEyebrow", "profileRole", "profileBody", "videoTitle", "address", "homeFeaturedEyebrow", "homeFeaturedTitle"],
  article: ["title", "excerpt", "body"],
  event: ["title", "location", "summary"],
  principle: ["title", "summary"],
  ethic: ["title", "summary"],
  pageHead: ["eyebrow", "title", "lead"],
  program: ["title", "duration", "summary", "body"],
  page: ["title", "intro", "body"],
  blockText: ["heading", "body"],
  blockImage: ["caption"],
  blockGallery: ["heading"],
  blockCallout: ["heading", "body", "buttonLabel"],
};

/** Daftar [contentType, entryId, {field: nilaiInggris}] dari demo.json (Indonesia) dan demo.en.json (Inggris). */
export function demoTranslations() {
  const id = read("demo.json"), en = read("demo.en.json");
  const out = [];
  const pick = (type, src) => Object.fromEntries(LOCALIZED[type].filter((k) => !empty(src[k])).map((k) => [k, src[k]]));
  // Teks Indonesia aslinya (demo): dipakai untuk memastikan terjemahan hanya dipasang bila teks Indonesia belum diubah operator.
  const O = (type, idSrc, enSrc) => [pick(type, enSrc), pick(type, idSrc)];
  out.push(["siteSettings", "site-settings", ...O("siteSettings", id.settings, en.settings)]);
  (id.heads ?? []).forEach((h, i) => out.push(["pageHead", `head-${h.key}`, ...O("pageHead", h, en.heads[i])]));
  (id.ethics ?? []).forEach((p, i) => out.push(["ethic", `ethic-${p.number}`, ...O("ethic", p, en.ethics[i])]));
  id.principles.forEach((p, i) => out.push(["principle", `principle-${p.number}`, ...O("principle", p, en.principles[i])]));
  (id.programs ?? []).forEach((p, i) => out.push(["program", safeId(`program-${p.slug}`), ...O("program", p, en.programs[i])]));
  id.articles.forEach((a, i) => out.push(["article", safeId(`article-${a.slug}`), ...O("article", a, en.articles[i])]));
  id.events.forEach((e, i) => out.push(["event", safeId(`event-${e.slug}`), ...O("event", e, en.events[i])]));
  const blockType = { text: "blockText", image: "blockImage", gallery: "blockGallery", callout: "blockCallout" };
  id.pages.forEach((pg, i) => {
    const epg = en.pages[i];
    out.push(["page", safeId(`page-${pg.slug}`), ...O("page", pg, epg)]);
    pg.blocks.forEach((b, j) => out.push([blockType[b.type], safeId(`block-${pg.slug}-${j + 1}`), ...O(blockType[b.type], b, epg.blocks[j])]));
  });
  const assets = [];
  id.pages.forEach((pg, i) => pg.blocks.forEach((b, j) => {
    const eb = en.pages[i].blocks[j];
    const pairs = b.type === "image" ? [[b.image, eb.image]] : b.type === "gallery" ? b.images.map((im, k) => [im, eb.images[k]]) : [];
    for (const [a, e] of pairs) assets.push([safeId(`demo-${a.url.split("/").pop().replace(/\.[a-z]+$/, "")}`), e.alt]);
  }));
  return { entries: out, assets };
}

// Sudah tayang dan tidak ada suntingan tertunda → aman di-Publish ulang
const cleanPublished = (sys) => sys.publishedVersion && sys.version === sys.publishedVersion + 1;

export async function addEnglish(client, { log = console.log } = {}) {
  // 1) Locale
  const locales = (await client.locale.getMany({})).items;
  const def = locales.find((l) => l.default);
  let en = locales.find((l) => !l.default && (l.code === "en" || l.code.startsWith("en-")));
  if (!en) {
    en = await client.locale.create({}, { name: "English", code: "en", fallbackCode: def.code, optional: true, contentManagementApi: true, contentDeliveryApi: true });
    log(`+ locale English (${en.code}), fallback ke ${def.code}`);
  } else log(`· locale English sudah ada (${en.code})`);
  if (def.name !== "Bahasa Indonesia") {
    try {
      // Kirim hanya properti yang boleh diubah; fallbackCode null pada locale utama ditolak API (422).
      const body = { sys: def.sys, name: "Bahasa Indonesia", code: def.code, optional: def.optional, contentManagementApi: def.contentManagementApi, contentDeliveryApi: def.contentDeliveryApi };
      if (def.fallbackCode) body.fallbackCode = def.fallbackCode;
      await client.locale.update({ localeId: def.sys.id }, body);
      log(`↻ locale utama (${def.code}) diberi nama "Bahasa Indonesia"`);
    } catch (e) { log(`  ⚠ nama locale utama tidak bisa diubah otomatis (${String(e?.message ?? e).slice(0, 160)}). Ubah manual: Settings → Locales → ${def.name} → Name.`); }
  }
  const D = def.code, E = en.code;

  // 2) Content type: tandai kolom dapat diterjemahkan
  for (const [ctId, keys] of Object.entries(LOCALIZED)) {
    let ct;
    try { ct = await client.contentType.get({ contentTypeId: ctId }); } catch { continue; }
    let touched = false;
    for (const f of ct.fields) if (keys.includes(f.id) && !f.localized) { f.localized = true; touched = true; }
    if (!touched) continue;
    const saved = await client.contentType.update({ contentTypeId: ctId }, ct);
    await client.contentType.publish({ contentTypeId: ctId }, saved);
    log(`↻ content type ${ctId}: kolom teks dapat diterjemahkan`);
  }

  // 3) Terjemahan demo
  const { entries, assets } = demoTranslations();
  let changed = 0;
  const same = (a, b) => String(a ?? "").trim() === String(b ?? "").trim();
  for (const [, entryId, values, idValues] of entries) {
    let entry;
    try { entry = await client.entry.get({ entryId }); } catch { continue; } // entri demo sudah dihapus operator
    let touched = false;
    for (const [k, v] of Object.entries(values)) {
      const cur = entry.fields?.[k];
      if (empty(cur?.[D])) continue; // kolom Indonesia kosong → tidak perlu diterjemahkan
      if (!same(cur[D], idValues[k])) {
        // Teks Indonesia sudah diubah operator, jadi terjemahan demo tidak cocok lagi.
        // Bila yang tersimpan persis terjemahan demo (buatan skrip ini), hapus agar kembali memakai teks Indonesia.
        if (same(cur[E], v)) { delete cur[E]; touched = true; log(`  ↩ ${entryId}.${k}: terjemahan demo dihapus (teks Indonesia sudah berbeda)`); }
        continue;
      }
      if (!empty(cur[E])) continue; // sudah diterjemahkan → jangan ditimpa
      cur[E] = v;
      touched = true;
    }
    if (!touched) continue;
    const wasClean = cleanPublished(entry.sys);
    const saved = await client.entry.update({ entryId }, entry);
    if (wasClean) await client.entry.publish({ entryId }, saved);
    log(`${wasClean ? "✓" : "✎"} ${entryId}${wasClean ? "" : "  (ada suntingan tertunda, tidak di-Publish)"}`);
    changed++;
  }
  for (const [assetId, alt] of assets) {
    let asset;
    try { asset = await client.asset.get({ assetId }); } catch { continue; }
    if (!empty(asset.fields?.description?.[E])) continue;
    const wasClean = cleanPublished(asset.sys);
    asset.fields.description = { ...(asset.fields.description ?? {}), [E]: alt };
    asset.fields.title = { ...(asset.fields.title ?? {}), [E]: `${alt} (demo)` };
    const saved = await client.asset.update({ assetId }, asset);
    if (wasClean) await client.asset.publish({ assetId }, saved);
    log(`✓ media/${assetId}`);
    changed++;
  }
  return changed;
}

/** Jalankan `fn` dengan webhook dimatikan, lalu picu satu build bila ada perubahan. */
export async function withQuietWebhooks(client, fn, log = console.log) {
  const hooks = (await client.webhook.getMany({})).items.filter((w) => w.active);
  for (const w of hooks) await client.webhook.update({ webhookDefinitionId: w.sys.id }, { ...w, active: false });
  if (hooks.length) log(`⏸  ${hooks.length} webhook dinonaktifkan sementara\n`);
  let changed = 0;
  try {
    changed = await fn();
  } finally {
    for (const w of hooks) {
      const fresh = await client.webhook.get({ webhookDefinitionId: w.sys.id });
      await client.webhook.update({ webhookDefinitionId: w.sys.id }, { ...fresh, active: true });
    }
    if (hooks.length) log(`\n▶  ${hooks.length} webhook diaktifkan kembali`);
    if (changed) {
      for (const w of hooks) {
        try { log(`▶  Build ulang dipicu (${(await fetch(w.url, { method: "POST" })).status})`); }
        catch (e) { console.warn(`  (gagal memicu build: ${e.message}). Jalankan Retry deployment di Cloudflare.`); }
      }
    }
  }
  return changed;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const SPACE = process.env.CONTENTFUL_SPACE_ID, TOKEN = process.env.CONTENTFUL_MANAGEMENT_TOKEN, ENV = process.env.CONTENTFUL_ENVIRONMENT || "master";
  if (!SPACE || !TOKEN) { console.error("✗ Isi CONTENTFUL_SPACE_ID dan CONTENTFUL_MANAGEMENT_TOKEN dulu."); process.exit(1); }
  const client = createClient({ accessToken: TOKEN }, { type: "plain", defaults: { spaceId: SPACE, environmentId: ENV } });
  try {
    const n = await withQuietWebhooks(client, () => addEnglish(client));
    console.log(`\n✓ Selesai. ${n} item diterjemahkan ke bahasa Inggris. Cek hasilnya di Contentful → Content (pilih locale English di panel kanan entri).`);
  } catch (e) { console.error("\n✗ Gagal:", e?.message ?? e); process.exit(1); }
}
