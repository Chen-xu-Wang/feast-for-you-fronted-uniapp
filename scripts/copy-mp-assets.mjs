import { copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const sourceDir = join(root, "static", "tabbar");
const targets = [
  join(root, "dist", "build", "mp-weixin", "static", "tabbar"),
  join(root, "dist", "dev", "mp-weixin", "static", "tabbar")
];

if (!existsSync(sourceDir)) {
  console.warn("[copy-mp-assets] static/tabbar does not exist, skipped.");
  process.exit(0);
}

const files = readdirSync(sourceDir).filter((file) => file.endsWith(".png"));

for (const targetDir of targets) {
  const distRoot = dirname(dirname(targetDir));
  if (!existsSync(distRoot)) continue;

  mkdirSync(targetDir, { recursive: true });
  for (const file of files) {
    copyFileSync(join(sourceDir, file), join(targetDir, file));
  }
  console.log(`[copy-mp-assets] copied ${files.length} tabBar icons to ${targetDir}`);
}
