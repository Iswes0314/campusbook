import { readFile, readdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join, relative } from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const files = [".env.example", ".gitignore", "package.json", "tsconfig.json", "next-env.d.ts", "next.config.mjs", "postcss.config.mjs", "vitest.config.ts", "README.md"];
async function walk(directory) {
  for (const entry of await readdir(join(root, directory), { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await walk(path);
    else if (/\.(tsx?|css|json|html|txt|mjs|cjs|sql)$/.test(path) && !/public[\\/](sw|workbox-|worker-|fallback-)/.test(path)) files.push(path);
  }
}
for (const directory of ["src", "public", "scripts", "supabase"]) await walk(directory);
let output = "# CampusBook — complete source, file by file\n\nGenerated with `npm run source:bundle`. Copy each block to its labeled path. `.env.local`, dependencies, generated service workers, and build output are excluded. Copy `.env.example` to `.env.local`; run `npm ci` and `npm run icons`. `npm run build` generates `public/sw.js` and its Workbox runtime. PNG icons are included in the project and can be regenerated from `scripts/generate-icons.mjs`.\n\n";
for (const file of files) {
  const name = relative(root, join(root, file)).replaceAll("\\", "/");
  const ext = name.split(".").pop();
  const language = ({ tsx: "tsx", ts: "typescript", mjs: "javascript", cjs: "javascript", css: "css", sql: "sql", json: "json", html: "html", md: "markdown" })[ext] ?? "text";
  output += `## ${name}\n\n\`\`\`\`${language}\n${await readFile(join(root, file), "utf8")}\n\`\`\`\`\n\n`;
}
await writeFile(join(root, "FRONTEND_CODE.md"), output);
console.log(`Wrote complete source for ${files.length} files to FRONTEND_CODE.md`);
