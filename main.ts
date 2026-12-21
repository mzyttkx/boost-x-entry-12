// Boost X round 12 entry for make.fun slug boost-x-daily-20261220-2000
// Node 22 standard library only. Deterministic: reads POSTS.json beside
// this file, validates it, and copies its exact bytes to the output dir.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const postsPath = join(here, "POSTS.json");

const PLACEHOLDER_IDS = new Set([
  "1000000000000000001",
  "1000000000000000002",
  "1000000000000000003",
  "1000000000000000004",
]);

const POST_URL_RE = /^https:\/\/x\.com\/anhaonb66\/status\/(\d+)$/;

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

let raw: Buffer;
try {
  raw = readFileSync(postsPath);
} catch {
  fail(`POSTS.json not found beside main.ts (looked at ${postsPath})`);
}

let data: unknown;
try {
  data = JSON.parse(raw.toString("utf8"));
} catch (err) {
  fail(`POSTS.json is not valid JSON: ${(err as Error).message}`);
}

if (typeof data !== "object" || data === null || Array.isArray(data)) {
  fail('POSTS.json must be an object of the form {"posts": [...]}');
}

const posts = (data as Record<string, unknown>).posts;
if (!Array.isArray(posts)) {
  fail('POSTS.json must contain a "posts" array');
}
if (posts.length < 1 || posts.length > 4) {
  fail(`"posts" must contain 1-4 URLs, got ${posts.length}`);
}

const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== "string") {
    fail(`each post must be a string URL, got ${typeof post}`);
  }
  const match = POST_URL_RE.exec(post);
  if (!match) {
    fail(
      `invalid post URL "${post}": expected https://x.com/anhaonb66/status/<digits>`,
    );
  }
  const id = match[1];
  if (PLACEHOLDER_IDS.has(id)) {
    fail(
      `placeholder post id ${id} is still in POSTS.json. ` +
        `Replace the placeholder URLs with the real published post URLs before submitting.`,
    );
  }
  if (seen.has(id)) {
    fail(`duplicate post id ${id}: post URLs must be distinct`);
  }
  seen.add(id);
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "POSTS.json"), raw);

console.log(`validated ${posts.length} post(s); wrote POSTS.json to ${outputDir}`);
