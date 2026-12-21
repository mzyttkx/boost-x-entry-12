// Boost X round 12 entry (slug boost-x-daily-20261220-2000).
//
// The four quote posts were published from @anhaonb66 on 2026-12-21.
// This program is the submission's proof step: it rejects anything other
// than 1-4 distinct canonical status URLs belonging to that account,
// then copies POSTS.json unchanged into the output directory so the
// judged artifact is exactly the file that passed validation.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const POSTING_ACCOUNT = "anhaonb66";
const POST_LIMIT = { min: 1, max: 4 } as const;

// The starter kit ships sequential dummy ids; if any survive into the
// real entry the submission would point at posts that do not exist.
const PLACEHOLDER_IDS: ReadonlySet<string> = new Set([
  "1000000000000000001",
  "1000000000000000002",
  "1000000000000000003",
  "1000000000000000004",
]);

class PostListError extends Error {
  override name = "PostListError";
}

/**
 * Return the numeric status id of a post URL, or throw if the value is not
 * exactly https://x.com/<POSTING_ACCOUNT>/status/<digits> with nothing appended.
 */
function parseOwnStatusUrl(value: unknown): string {
  if (typeof value !== "string") {
    throw new PostListError(`post entries must be strings, saw ${typeof value}`);
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new PostListError(`not a parseable URL: ${value}`);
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
    owner === POSTING_ACCOUNT &&
    kind === "status" &&
    rest.length === 0 &&
    typeof id === "string" &&
    /^[0-9]+$/.test(id);

  // Rebuilding the canonical spelling and comparing catches oddities the
  // field checks above would miss (trailing slash, percent-encoding, ...).
  if (!shapeIsRight || value !== `https://x.com/${POSTING_ACCOUNT}/status/${id}`) {
    throw new PostListError(
      `expected https://x.com/${POSTING_ACCOUNT}/status/<digits>, got: ${value}`,
    );
  }
  return id;
}

/** Validate the parsed payload and hand back the ids it declares. */
function validatePostList(payload: unknown): string[] {
  if (payload === null || typeof payload !== "object" || Array.isArray(payload)) {
    throw new PostListError('POSTS.json must hold an object like {"posts": [...]}');
  }

  const { posts } = payload as { posts?: unknown };
  if (!Array.isArray(posts)) {
    throw new PostListError('POSTS.json needs a "posts" array');
  }
  if (posts.length < POST_LIMIT.min || posts.length > POST_LIMIT.max) {
    throw new PostListError(
      `"posts" must list ${POST_LIMIT.min}-${POST_LIMIT.max} URLs, found ${posts.length}`,
    );
  }

  const ids = posts.map(parseOwnStatusUrl);

  for (const id of ids) {
    if (PLACEHOLDER_IDS.has(id)) {
      throw new PostListError(
        `placeholder id ${id} is still present; swap in the real post URL first`,
      );
    }
  }
  if (new Set(ids).size !== ids.length) {
    throw new PostListError("post URLs must be distinct");
  }
  // Snowflake ids grow with time, so the published order is ascending;
  // a shuffled list means POSTS.json no longer mirrors the posting log.
  for (let i = 1; i < ids.length; i++) {
    if (BigInt(ids[i]) <= BigInt(ids[i - 1])) {
      throw new PostListError(
        `post ids must be in ascending published order: ${ids[i - 1]} then ${ids[i]}`,
      );
    }
  }
  return ids;
}

async function loadPostList(): Promise<{ bytes: Buffer; ids: string[] }> {
  const sourcePath = join(dirname(fileURLToPath(import.meta.url)), "POSTS.json");

  let bytes: Buffer;
  try {
    bytes = await readFile(sourcePath);
  } catch {
    throw new PostListError(`could not read POSTS.json beside main.ts (${sourcePath})`);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(bytes.toString("utf8"));
  } catch (cause) {
    throw new PostListError(`POSTS.json is not valid JSON: ${(cause as Error).message}`);
  }

  return { bytes, ids: validatePostList(payload) };
}

async function run(): Promise<void> {
  const { bytes, ids } = await loadPostList();
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

  await mkdir(outputDir, { recursive: true });
  // Deliberately write the original buffer rather than re-serialising
  // the parsed object: formatting and key order stay exactly as authored.
  await writeFile(join(outputDir, "POSTS.json"), bytes);

  const span = ids.length > 1 ? ` (${ids[0]}..${ids[ids.length - 1]})` : "";
  console.log(
    `ok: ${ids.length} post(s) validated${span}, POSTS.json copied to ${outputDir}`,
  );
}

run().catch((cause: unknown) => {
  const message = cause instanceof Error ? cause.message : String(cause);
  console.error(`error: ${message}`);
  process.exitCode = 1;
});
