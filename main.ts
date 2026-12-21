// Boost X round 12 entry (make.fun slug boost-x-daily-20261220-2000).
//
// The whole job is a guarded copy: take the POSTS.json that sits next to
// this file, prove it lists 1-4 distinct real posts from the account, then
// place its bytes, untouched, into the output directory. Node stdlib only.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ACCOUNT = "anhaonb66";
const MIN_POSTS = 1;
const MAX_POSTS = 4;

// Starter-kit stand-ins that must never reach a submission.
const BLOCKED_IDS: ReadonlySet<string> = new Set([
  "1000000000000000001",
  "1000000000000000002",
  "1000000000000000003",
  "1000000000000000004",
]);

class EntryProblem extends Error {}

/**
 * Return the numeric status id of a post URL, or throw if the value is not
 * exactly https://x.com/<ACCOUNT>/status/<digits> with nothing appended.
 */
function statusIdOf(value: unknown): string {
  if (typeof value !== "string") {
    throw new EntryProblem(`post entries must be strings, saw ${typeof value}`);
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new EntryProblem(`not a parseable URL: ${value}`);
  }

  const segments = url.pathname.split("/").filter((part) => part !== "");
  const [owner, kind, id, ...rest] = segments;
  const shapeIsRight =
    url.protocol === "https:" &&
    url.hostname === "x.com" &&
    url.port === "" &&
    url.username === "" &&
    url.password === "" &&
    url.search === "" &&
    url.hash === "" &&
    owner === ACCOUNT &&
    kind === "status" &&
    rest.length === 0 &&
    typeof id === "string" &&
    /^[0-9]+$/.test(id);

  // Rebuilding the canonical spelling and comparing catches oddities the
  // field checks above would miss (trailing slash, percent-encoding, ...).
  if (!shapeIsRight || value !== `https://x.com/${ACCOUNT}/status/${id}`) {
    throw new EntryProblem(
      `expected https://x.com/${ACCOUNT}/status/<digits>, got: ${value}`,
    );
  }
  return id;
}

/** Validate the parsed payload and hand back the ids it declares. */
function checkedIds(payload: unknown): string[] {
  if (payload === null || typeof payload !== "object" || Array.isArray(payload)) {
    throw new EntryProblem('POSTS.json must hold an object like {"posts": [...]}');
  }

  const { posts } = payload as { posts?: unknown };
  if (!Array.isArray(posts)) {
    throw new EntryProblem('POSTS.json needs a "posts" array');
  }
  if (posts.length < MIN_POSTS || posts.length > MAX_POSTS) {
    throw new EntryProblem(
      `"posts" must list ${MIN_POSTS}-${MAX_POSTS} URLs, found ${posts.length}`,
    );
  }

  const ids = posts.map(statusIdOf);

  for (const id of ids) {
    if (BLOCKED_IDS.has(id)) {
      throw new EntryProblem(
        `placeholder id ${id} is still present; swap in the real post URL first`,
      );
    }
  }
  if (new Set(ids).size !== ids.length) {
    throw new EntryProblem("post URLs must be distinct");
  }
  return ids;
}

async function run(): Promise<void> {
  const here = dirname(fileURLToPath(import.meta.url));
  const sourcePath = join(here, "POSTS.json");

  let bytes: Buffer;
  try {
    bytes = await readFile(sourcePath);
  } catch {
    throw new EntryProblem(`could not read POSTS.json beside main.ts (${sourcePath})`);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(bytes.toString("utf8"));
  } catch (cause) {
    throw new EntryProblem(`POSTS.json is not valid JSON: ${(cause as Error).message}`);
  }

  const ids = checkedIds(payload);

  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  await mkdir(outputDir, { recursive: true });
  // Write the original buffer, not a re-serialisation, so the submitted
  // file is byte-for-byte the one that was just validated.
  await writeFile(join(outputDir, "POSTS.json"), bytes);

  console.log(`ok: ${ids.length} post(s) validated, POSTS.json copied to ${outputDir}`);
}

run().catch((cause: unknown) => {
  const message = cause instanceof Error ? cause.message : String(cause);
  console.error(`error: ${message}`);
  process.exitCode = 1;
});
