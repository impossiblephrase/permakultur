#!/usr/bin/env node
/**
 * Menandai konten demo yang SUDAH ADA di Contentful dengan " (demo)" di judulnya,
 * supaya operator tahu mana yang contoh dan perlu diganti atau dihapus.
 * ─────────────────────────────────────────────────────────────────────────────
 *   CONTENTFUL_SPACE_ID=xxx CONTENTFUL_MANAGEMENT_TOKEN=CFPAT-xxx npm run mark-demo
 *
 * - Hanya menyentuh entri demo buatan `npm run seed` (dikenali dari ID-nya).
 * - Aman dijalankan berulang: judul yang sudah berakhiran "(demo)" dilewati.
 * - Entri yang sedang punya perubahan belum di-Publish hanya diubah, tidak di-Publish,
 *   supaya suntingan operator yang belum siap tidak ikut tayang.
 * - Webhook dinonaktifkan sementara agar tidak memicu puluhan build, lalu
 *   diaktifkan lagi dan dipicu SEKALI di akhir.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import { readFileSync as _rf } from "node:fs";
// Baca .env.local (tidak ikut Git) bila variabel belum diisi lewat command.
try { for (const l of _rf(new URL("../.env.local", import.meta.url), "utf8").split("\n")) { const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ""); } } catch {}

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
const client = createClient({ accessToken: TOKEN }, { type: "plain", defaults: { spaceId: SPACE, environmentId: ENV } });
const safeId = (s) => s.toLowerCase().replace(/[^a-z0-9-_.]/g, "-").slice(0, 64);

// [entryId, field] yang judulnya diberi penanda
const targets = [
  ["site-settings", "address"],
  ...demo.articles.map((a) => [safeId(`article-${a.slug}`), "title"]),
  ...demo.events.map((e) => [safeId(`event-${e.slug}`), "title"]),
  ...demo.pages.flatMap((pg) => [
    [safeId(`page-${pg.slug}`), "title"],
    ...pg.blocks.map((b, i) => [safeId(`block-${pg.slug}-${i + 1}`), b.type === "image" ? "caption" : "heading"]),
  ]),
];
const assetIds = [...new Set(demo.pages.flatMap((pg) => pg.blocks.flatMap((b) =>
  (b.type === "image" ? [b.image] : b.type === "gallery" ? b.images : []).map((img) => safeId(`demo-${img.url.split("/").pop().replace(/\.[a-z]+$/, "")}`)))))];

const mark = (v) => (typeof v === "string" && v && !v.endsWith("(demo)") ? `${v} (demo)` : null);
// Sudah tayang dan tidak ada suntingan tertunda → aman di-Publish ulang
const cleanPublished = (sys) => sys.publishedVersion && sys.version === sys.publishedVersion + 1;

async function main() {
  const locales = await client.locale.getMany({});
  const locale = locales.items.find((l) => l.default)?.code ?? "en-US";

  // 1) Matikan webhook sementara
  const hooks = (await client.webhook.getMany({})).items.filter((w) => w.active);
  for (const w of hooks) await client.webhook.update({ webhookDefinitionId: w.sys.id }, { ...w, active: false });
  if (hooks.length) console.log(`⏸  ${hooks.length} webhook dinonaktifkan sementara\n`);

  let changed = 0;
  try {
    for (const [entryId, field] of targets) {
      let entry;
      try { entry = await client.entry.get({ entryId }); } catch { console.log(`· ${entryId} tidak ditemukan (mungkin sudah dihapus), dilewati`); continue; }
      const next = mark(entry.fields?.[field]?.[locale]);
      if (!next) { console.log(`· ${entryId} sudah bertanda atau kosong`); continue; }
      const wasClean = cleanPublished(entry.sys);
      entry.fields[field][locale] = next;
      const saved = await client.entry.update({ entryId }, entry);
      if (wasClean) await client.entry.publish({ entryId }, saved);
      console.log(`${wasClean ? "✓" : "✎"} ${entryId} → ${next}${wasClean ? "" : "  (ada suntingan tertunda, tidak di-Publish)"}`);
      changed++;
    }
    for (const assetId of assetIds) {
      let asset;
      try { asset = await client.asset.get({ assetId }); } catch { continue; }
      const next = mark(asset.fields?.title?.[locale]);
      if (!next) continue;
      const wasClean = cleanPublished(asset.sys);
      asset.fields.title[locale] = next;
      const saved = await client.asset.update({ assetId }, asset);
      if (wasClean) await client.asset.publish({ assetId }, saved);
      console.log(`✓ media/${assetId} → ${next}`);
      changed++;
    }
  } finally {
    // 2) Aktifkan webhook lagi, lalu picu satu build
    for (const w of hooks) {
      const fresh = await client.webhook.get({ webhookDefinitionId: w.sys.id });
      await client.webhook.update({ webhookDefinitionId: w.sys.id }, { ...fresh, active: true });
    }
    if (hooks.length) console.log(`\n▶  ${hooks.length} webhook diaktifkan kembali`);
    if (changed) {
      for (const w of hooks) {
        try {
          const res = await fetch(w.url, { method: "POST" });
          console.log(`▶  Build ulang dipicu (${res.status})`);
        } catch (e) { console.warn(`  (gagal memicu build: ${e.message}). Jalankan Retry deployment di Cloudflare.`); }
      }
    }
  }
  console.log(`\n✓ Selesai. ${changed} item diberi tanda (demo).`);
}

main().catch((e) => {
  console.error("\n✗ Gagal:", e?.message ?? e);
  process.exit(1);
});
