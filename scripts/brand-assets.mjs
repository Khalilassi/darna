/**
 * Renders Darna brand PNGs (app icon, adaptive icon, splash, favicons) from the vector sources in
 * packages/design-tokens/brand. Uses a headless browser so Arabic wordmarks are shaped correctly.
 *
 *   npx -y -p playwright@1.57.0 node scripts/brand-assets.mjs   (first run: npx playwright install chromium)
 */
import { chromium } from "playwright";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const brand = resolve(root, "packages/design-tokens/brand");
const mark = readFileSync(resolve(brand, "darna-mark.svg"), "utf8");
const mono = readFileSync(resolve(brand, "darna-mark-mono.svg"), "utf8");
const inner = mark.replace(/<rect width="64" height="64" rx="16" fill="#073D43"\/>/, ""); // mark without its tile
const T = { teal: "#073D43", champ: "#DDBD85", ivory: "#F7F5EF", charcoal: "#18272D", night: "#0A1315" };
const font = `<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@500;600;700&display=block" rel="stylesheet">`;
const page = (w, h, body, bg = "transparent") =>
  `<!doctype html><html><head><meta charset="utf-8">${font}<style>html,body{margin:0;width:${w}px;height:${h}px;background:${bg};font-family:'IBM Plex Sans Arabic'}
  .c{width:100%;height:100%;display:flex;align-items:center;justify-content:center;flex-direction:column}</style></head><body>${body}</body></html>`;
const svgOf = (s, size) => s.replace("<svg ", `<svg width="${size}" height="${size}" `);
const lockup = (fg, sub) => `<div style="display:flex;align-items:center;gap:22px;color:${fg}">${svgOf(mark, 112)}
  <div style="display:flex;flex-direction:column;line-height:1.05"><span style="font-size:62px;font-weight:700">دارنا</span>
  <span style="font-size:26px;font-weight:600;letter-spacing:.16em">DARNA</span>
  <span style="font-size:17px;font-weight:500;color:${sub};margin-top:10px;letter-spacing:.04em">by Evo Space</span></div></div>`;

const jobs = [
  // iOS/Android legacy icon: full-bleed teal, platform applies its own mask.
  ["apps/mobile/assets/icon.png", 1024, 1024, `<div class="c" style="background:${T.teal}">${svgOf(inner.replace("<svg ", '<svg viewBox="8 8 48 48" '), 760)}</div>`],
  // Android adaptive foreground: mark inside the 66% safe zone on transparent; background colour set in app.config.
  ["apps/mobile/assets/adaptive-icon.png", 1024, 1024, `<div class="c">${svgOf(inner.replace("<svg ", '<svg viewBox="8 8 48 48" '), 560)}</div>`],
  ["apps/mobile/assets/splash-icon.png", 1024, 1024, `<div class="c" style="gap:36px">${svgOf(inner.replace("<svg ", '<svg viewBox="8 8 48 48" '), 360)}
    <div style="color:${T.ivory};font-size:96px;font-weight:700;line-height:1">دارنا</div>
    <div style="color:${T.champ};font-size:30px;font-weight:600;letter-spacing:.12em">DARNA · BY EVO SPACE</div></div>`],
  ["apps/web/src/app/apple-icon.png", 180, 180, `<div class="c" style="background:${T.teal}">${svgOf(inner.replace("<svg ", '<svg viewBox="8 8 48 48" '), 132)}</div>`],
  ["apps/admin/src/app/apple-icon.png", 180, 180, `<div class="c" style="background:${T.teal}">${svgOf(inner.replace("<svg ", '<svg viewBox="8 8 48 48" '), 132)}</div>`],
  ["packages/design-tokens/brand/darna-lockup-light.png", 760, 220, `<div class="c">${lockup(T.charcoal, "#55636A")}</div>`],
  ["packages/design-tokens/brand/darna-lockup-dark.png", 760, 220, `<div class="c">${lockup(T.ivory, "#9EB0B2")}</div>`, T.night],
  ["packages/design-tokens/brand/darna-mark-1024.png", 1024, 1024, `<div class="c">${svgOf(mark, 1024)}</div>`],
];

const b = await chromium.launch();
for (const [out, w, h, body, bg] of jobs) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.setContent(page(w, h, body, bg), { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  mkdirSync(dirname(resolve(root, out)), { recursive: true });
  await p.screenshot({ path: resolve(root, out), omitBackground: !bg });
  await p.close();
  console.log("wrote", out);
}
await b.close();
// Vector favicons (Next.js app-router file conventions).
for (const app of ["web", "admin"]) writeFileSync(resolve(root, `apps/${app}/src/app/icon.svg`), mark);
writeFileSync(resolve(brand, "darna-mark-mono-ivory.svg"), mono.replace(/currentColor/g, T.ivory));
console.log("wrote icon.svg favicons");
