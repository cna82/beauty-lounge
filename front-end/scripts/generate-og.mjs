/**
 * Rasterizes the authored OG artwork (`design/og-image.svg`) into
 * `public/og/og-image.png` (1200×630) at build time.
 *
 * Usage: `node scripts/generate-og.mjs`
 */
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const source = path.join(root, "design", "og-image.svg");
const targetDir = path.join(root, "public", "og");
const target = path.join(targetDir, "og-image.png");

await mkdir(targetDir, { recursive: true });
const svg = await readFile(source);

await sharp(svg, { density: 144 })
  .resize(1200, 630, { fit: "cover" })
  .png({ compressionLevel: 9, palette: true })
  .toFile(target);

console.log(`OG image written to ${path.relative(root, target)}`);
