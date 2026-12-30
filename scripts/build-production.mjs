import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");

const env = {
  ...process.env,
  SITE_URL: "https://arcalter.com",
  SITE_INDEXING: "true",
};

const build = spawnSync("npx", ["astro", "build"], {
  cwd: root,
  env,
  stdio: "inherit",
});

if (build.status !== 0) {
  process.exit(build.status ?? 1);
}

fs.copyFileSync(path.join(root, "cloudflare/_headers"), path.join(dist, "_headers"));

const notFound = path.join(dist, "404.html");
if (!fs.existsSync(notFound)) {
  console.error("Production output is missing 404.html");
  process.exit(1);
}

const forbidden = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full);
      continue;
    }
    if (!/\.(html|txt|xml|json|webmanifest|css|js|svg|map)$/i.test(entry.name) && entry.name !== "_headers" && entry.name !== "_redirects") {
      continue;
    }
    const text = fs.readFileSync(full, "utf8");
    const relative = path.relative(dist, full);
    const allowsNoindex = relative === "404.html";
    if ((!allowsNoindex && text.includes("noindex")) || text.includes("apps.grok.bot")) {
      forbidden.push(relative);
    }
  }
};
walk(dist);

if (fs.existsSync(path.join(dist, "_redirects"))) {
  console.error("Production output should not include _redirects; Pages does not support domain-level redirects.");
  process.exit(1);
}

if (forbidden.length) {
  console.error("Production output still contains noindex or apps.grok.bot:");
  for (const file of forbidden) console.error(`- ${file}`);
  process.exit(1);
}

console.log("Production output ready in dist/");
