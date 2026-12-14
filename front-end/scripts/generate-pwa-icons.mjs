/**
 * Reproducible PWA icon generation.
 *
 *   npm run pwa:icons
 *
 * The generated files in `public/pwa/` are checked in; `next build` never runs
 * this script, so a build does not depend on sharp being installed. To
 * regenerate, sharp must be available (it ships as Next's optional image
 * dependency; if it is missing, install it explicitly with
 * `npm install -D sharp@^0.35.6`).
 *
 * Source of truth: `src/app/icon.svg` (the existing brand favicon).
 */
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

let sharp;

try {
  ({ default: sharp } = await import("sharp"));
} catch {
  console.error(
    "sharp is not installed. The icons in public/pwa are already committed, so `next build` is unaffected. " +
      "To regenerate them, run: npm install -D sharp@^0.35.6",
  );
  process.exit(1);
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sourcePath = path.join(root, "src", "app", "icon.svg");
const outputDir = path.join(root, "public", "pwa");

const source = await readFile(sourcePath, "utf8");

// Maskable icons and iOS home-screen icons are masked by the OS, so they must
// be full-bleed (no transparent rounded corners).
const square = source.replace('rx="15"', 'rx="0"');

const targets = [
  { file: "icon-192.png", size: 192, svg: source },
  { file: "icon-512.png", size: 512, svg: source },
  { file: "icon-maskable-512.png", size: 512, svg: square },
  { file: "apple-touch-icon.png", size: 180, svg: square },
];

await mkdir(outputDir, { recursive: true });

for (const target of targets) {
  await sharp(Buffer.from(target.svg))
    .resize(target.size, target.size)
    .png({ compressionLevel: 9 })
    .toFile(path.join(outputDir, target.file));

  console.log(`✓ ${target.file} (${target.size}×${target.size})`);
}

console.log(`PWA icons written to ${path.relative(root, outputDir)}`);
