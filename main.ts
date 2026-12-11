// Boost-X Dec 11 entry (boost-x-daily-20261211-2000) — Node 22, standard library only.
//
// The entry is up to four quote posts on X from the one public account
// @riskiPadilah0. Each quote answers a different newest post of @makefunai
// at or above the pool floor 2130517402744131860, carries make.fun or the
// @makefunai tag plus the entrant's play code in its own words, and the
// answered make.fun post is liked by the same account before submit.
// The house reads POSTS.json from this repository and each post's counts
// from X, so this program only validates the list and hands it over: it
// checks every address, then copies POSTS.json byte-identical to
// /output/POSTS.json and exits 0. Nothing it writes is scored.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Pool floor named by this bounty's kit. X status ids pass
// Number.MAX_SAFE_INTEGER, so the comparison runs on BigInt.
const POOL_FLOOR = 2130517402744131860n;

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function fail(message: string): never {
  console.error(`POSTS.json rejected: ${message}`);
  process.exit(1);
}

// One list item becomes its handle and numeric status id. Accepts the
// forms the house reads: https://x.com/<handle>/status/<id> (and the
// twitter.com, www. and mobile. variants) plus /i/web/status/<id>,
// which carries no handle. Anything else is a hard error.
function splitAddress(item: string, index: number): { handle: string | null; id: string } {
  let parsed: URL;
  try {
    parsed = new URL(item);
  } catch {
    throw new Error(`posts[${index}] is not a URL: ${item}`);
  }
  if (parsed.protocol !== 'https:') {
    throw new Error(`posts[${index}] is not https: ${item}`);
  }
  const hosts = new Set([
    'x.com',
    'twitter.com',
    'www.x.com',
    'www.twitter.com',
    'mobile.x.com',
    'mobile.twitter.com',
  ]);
  if (!hosts.has(parsed.hostname.toLowerCase())) {
    throw new Error(`posts[${index}] is not an x.com / twitter.com address: ${item}`);
  }
  const segments = parsed.pathname.split('/').filter((part) => part !== '');
  const handleForm =
    segments.length === 3 &&
    segments[1] === 'status' &&
    /^[A-Za-z0-9_]+$/.test(segments[0]) &&
    /^[0-9]+$/.test(segments[2]);
  if (handleForm) {
    return { handle: segments[0], id: segments[2] };
  }
  const webForm =
    segments.length === 4 &&
    segments[0] === 'i' &&
    segments[1] === 'web' &&
    segments[2] === 'status' &&
    /^[0-9]+$/.test(segments[3]);
  if (webForm) {
    return { handle: null, id: segments[3] };
  }
  throw new Error(`posts[${index}] is not a https://x.com/<handle>/status/<id> address: ${item}`);
}

const postsPath = join(botDir, 'POSTS.json');
const postsBytes = readFileSync(postsPath);

let data: unknown;
try {
  data = JSON.parse(postsBytes.toString('utf8'));
} catch {
  fail('not valid JSON');
}
if (typeof data !== 'object' || data === null || Array.isArray(data)) {
  fail('must be a JSON object holding a "posts" array');
}
const posts = (data as { posts?: unknown }).posts;
if (!Array.isArray(posts)) {
  fail('must hold a "posts" array');
}
if (posts.length < 1 || posts.length > 4) {
  fail(`must name 1 to 4 posts, got ${posts.length}`);
}

const handles = new Set<string>();
const ids = new Set<string>();
const rawItems = new Set<string>();
const problems: string[] = [];
posts.forEach((item, i) => {
  try {
    if (typeof item !== 'string' || item.length === 0) {
      throw new Error(`posts[${i}] is not a non-empty string`);
    }
    if (item !== item.trim()) {
      throw new Error(`posts[${i}] has surrounding whitespace`);
    }
    if (rawItems.has(item)) {
      throw new Error(`posts[${i}] repeats an earlier address word for word`);
    }
    rawItems.add(item);
    const { handle, id } = splitAddress(item, i);
    if (handle !== null) {
      handles.add(handle.toLowerCase());
    }
    if (ids.has(id)) {
      throw new Error(`posts[${i}] repeats status id ${id}`);
    }
    ids.add(id);
    if (BigInt(id) < POOL_FLOOR) {
      throw new Error(`posts[${i}] status id ${id} is below the pool floor ${POOL_FLOOR}`);
    }
  } catch (err) {
    problems.push(err instanceof Error ? err.message : String(err));
  }
});
if (handles.size > 1) {
  problems.push(`all posts must come from one account, found ${handles.size} handles`);
}
if (problems.length > 0) {
  console.error(`POSTS.json rejected (${problems.length} problem${problems.length === 1 ? '' : 's'}):`);
  problems.forEach((problem) => console.error(`  - ${problem}`));
  process.exit(1);
}

mkdirSync(outDir, { recursive: true });
const target = join(outDir, 'POSTS.json');
writeFileSync(target, postsBytes);
if (!readFileSync(target).equals(postsBytes)) {
  fail('copy to /output/POSTS.json is not byte-identical to the source');
}

const who = [...handles][0] ?? 'unknown';
[...ids].forEach((id, i) => {
  console.log(`post ${i + 1}/${posts.length}: @${who} status ${id} — valid`);
});
console.log(`OK: ${posts.length} post(s) from @${who} copied to ${target}`);
