/**
 * Optimiza las imágenes de la carpeta public/images y genera versiones optimizadas en public/images/optimized.
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const ROOT = "public/images";
const MAX_WIDTH = 1200; // el hero del detalle es el uso más grande
const LOGO_WIDTH = 640; // el logotipo solo se muestra a ~100 px de alto
const QUALITY = 75;

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (entry.name.toLowerCase().endsWith(".webp")) yield path;
  }
}

let before = 0;
let after = 0;

for await (const file of walk(ROOT)) {
  const input = await readFile(file);
  const width = file.endsWith("logotipo.webp") ? LOGO_WIDTH : MAX_WIDTH;
  const output = await sharp(input)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality: QUALITY, effort: 5 })
    .toBuffer();

  before += input.length;
  if (output.length < input.length) {
    await writeFile(file, output);
    after += output.length;
  } else {
    after += input.length;
  }
}

const mb = (n) => (n / 1024 / 1024).toFixed(1);
console.log(`Antes: ${mb(before)} MB → Después: ${mb(after)} MB (−${Math.round((1 - after / before) * 100)} %)`);