import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const directory = new URL("../public/icons/", import.meta.url);
await mkdir(directory, { recursive: true });
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#122e3b"/><g fill="none" stroke="#ffffff" stroke-width="17" stroke-linejoin="round"><path d="M256 172c-34-25-78-32-126-23v190c46-10 90-3 126 23 36-26 80-33 126-23V149c-48-9-92-2-126 23Z"/><path d="M256 173v188"/></g><path d="M161 194c22-1 43 4 63 14m-63 27c22-1 43 4 63 14m64-41c20-10 41-15 63-14m-63 55c20-10 41-15 63-14" fill="none" stroke="#91c9af" stroke-width="12" stroke-linecap="round"/><circle cx="378" cy="126" r="24" fill="#69b994"/></svg>`;
for (const [file, size] of [["icon-192.png", 192], ["icon-512.png", 512], ["maskable-512.png", 512], ["apple-touch-icon.png", 180]]) {
  await sharp(Buffer.from(svg)).resize(size, size).png().toFile(fileURLToPath(new URL(file, directory)));
  console.log(`Generated public/icons/${file}`);
}
