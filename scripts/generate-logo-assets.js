/**
 * Rasterizes design/app-logo*.svg into the PNG assets app.json references
 * (one-off generator — run `node scripts/generate-logo-assets.js`).
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const IMGS = "assets/images";

async function svgToPng(svg, size, out, opts = {}) {
  const base = sharp(svg, { density: 300 }).resize(size, size);
  if (opts.before) base.composite(opts.before);
  await base.png().toFile(out);
  console.log("wrote", out);
}

await mkdir(IMGS, { recursive: true });

// App icon (iOS/web): full-bleed purple tile, 1024.
await svgToPng("design/app-logo.svg", 1024, `${IMGS}/icon.png`);

// Android adaptive foreground: the tile shrunk into the safe zone
// (adaptive icons mask ~18dp of 108dp; keep glyph within ~66% center).
const fgSize = 1024;
const tileInSafeZone = Math.round(fgSize * 0.62);
const tile = await sharp("design/app-logo.svg", { density: 300 })
  .resize(tileInSafeZone, tileInSafeZone)
  .png()
  .toBuffer();
await sharp({
  create: {
    width: fgSize,
    height: fgSize,
    channels: 4,
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  },
})
  .composite([
    {
      input: tile,
      top: Math.round((fgSize - tileInSafeZone) / 2),
      left: Math.round((fgSize - tileInSafeZone) / 2),
    },
  ])
  .png()
  .toFile(`${IMGS}/android-icon-foreground.png`);
console.log("wrote", `${IMGS}/android-icon-foreground.png`);

// Android adaptive background: solid lavender.
await sharp({
  create: {
    width: 1024,
    height: 1024,
    channels: 4,
    background: { r: 239, g: 237, b: 250, alpha: 1 },
  },
})
  .png()
  .toFile(`${IMGS}/android-icon-background.png`);
console.log("wrote", `${IMGS}/android-icon-background.png`);

// Monochrome layer: white glyph on transparent.
await svgToPng("design/app-logo-monochrome.svg", 1024, `${IMGS}/android-icon-monochrome.png`);

// Splash icon: transparent background, tile mark only.
await svgToPng("design/app-logo.svg", 512, `${IMGS}/splash-icon.png`);

// Favicon (web): 48px tile.
await svgToPng("design/app-logo.svg", 48, `${IMGS}/favicon.png`);

// In-app logo mark for the AuthShell hero (72px @1x; RN Image scales).
await svgToPng("design/app-logo.svg", 216, `${IMGS}/logo-mark.png`);

console.log("done");
