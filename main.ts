// Entry program for the Boost-X Dec 11 bounty (boost-x-daily-20261211-2000).
// Runs on Node 22 with the standard library only.
//
// What the entry is: up to four quote posts on X, all from the single
// public account @riskiPadilah0. Every quote answers a different fresh post
// of @makefunai, at or above the pool floor 2130517402744131860, and every
// quote's own words carry make.fun or @makefunai plus the entrant's play
// code. The answered make.fun post gets a like from the same account before
// the entry goes in. The house reads POSTS.json out of this repository and
// the posts' reposts, quotes and likes off X, so this program's only job is
// to sanity-check the list and hand it over: it writes POSTS.json
// byte-for-byte to /output/POSTS.json and exits 0. Nothing it writes is
// scored.
//
// Try it locally with:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The pool opens at the floor post the bounty names. Status ids run past
// Number.MAX_SAFE_INTEGER, so the floor test uses BigInt.
const POOL_FLOOR_ID = 2130517402744131860n;

// The two address shapes the house accepts, as one pattern each. The first
// carries the author's handle; the second is X's /i/web/status/ shape,
// which carries no handle.
const HANDLE_ADDRESS =
  /^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/([0-9]+)(?:[?#].*)?$/;
const WEB_ADDRESS =
  /^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/i\/web\/status\/([0-9]+)(?:[?#].*)?$/;

const repoDir = process.env['MAKEFUN_BOT_DIR'] ?? '/bot';
const destDir = process.env['MAKEFUN_OUTPUT_DIR'] ?? '/output';

function die(why: string): never {
  console.error(`POSTS.json rejected: ${why}`);
  process.exit(1);
}

const listPath = join(repoDir, 'POSTS.json');
const listBytes = readFileSync(listPath);

let list: unknown;
try {
  list = JSON.parse(listBytes.toString('utf8'));
} catch {
  die('it is not valid JSON');
}
if (typeof list !== 'object' || list === null || Array.isArray(list)) {
  die('it must be an object with a "posts" array');
}
const entries = (list as { posts?: unknown }).posts;
if (!Array.isArray(entries)) {
  die('it must hold a "posts" array');
}
if (entries.length < 1 || entries.length > 4) {
  die(`it must name 1 to 4 posts, but names ${entries.length}`);
}

// Walk the list once, collecting every problem instead of stopping at the
// first, so one run reports all of them.
const seenHandles = new Set<string>();
const seenIds = new Set<string>();
const seenRaw = new Set<string>();
const complaints: string[] = [];

entries.forEach((entry, position) => {
  const label = `posts[${position}]`;
  if (typeof entry !== 'string' || entry === '') {
    complaints.push(`${label} is not a non-empty string`);
    return;
  }
  if (entry.trim() !== entry) {
    complaints.push(`${label} has leading or trailing whitespace`);
    return;
  }
  if (seenRaw.has(entry)) {
    complaints.push(`${label} repeats an address already listed`);
    return;
  }
  seenRaw.add(entry);
  const handleMatch = HANDLE_ADDRESS.exec(entry);
  const webMatch = handleMatch === null ? WEB_ADDRESS.exec(entry) : null;
  if (handleMatch === null && webMatch === null) {
    complaints.push(`${label} is not an X status address: ${entry}`);
    return;
  }
  const handle = handleMatch !== null ? handleMatch[1] : null;
  const statusId = (handleMatch ?? webMatch as RegExpExecArray)[2];
  if (handle !== null) {
    seenHandles.add(handle.toLowerCase());
  }
  if (seenIds.has(statusId)) {
    complaints.push(`${label} repeats status id ${statusId}`);
    return;
  }
  seenIds.add(statusId);
  if (BigInt(statusId) < POOL_FLOOR_ID) {
    complaints.push(`${label} status id ${statusId} sits below the pool floor ${POOL_FLOOR_ID}`);
  }
});

if (seenHandles.size > 1) {
  complaints.push(`every post must come from one X account, but ${seenHandles.size} handles appear`);
}
if (complaints.length > 0) {
  console.error(`POSTS.json rejected (${complaints.length} issue${complaints.length === 1 ? '' : 's'}):`);
  for (const complaint of complaints) {
    console.error(`  * ${complaint}`);
  }
  process.exit(1);
}

mkdirSync(destDir, { recursive: true });
const destPath = join(destDir, 'POSTS.json');
writeFileSync(destPath, listBytes);
if (Buffer.compare(readFileSync(destPath), listBytes) !== 0) {
  die('the copy in /output/POSTS.json differs from the source');
}

const author = seenHandles.size === 1 ? [...seenHandles][0] : 'unknown';
for (const [index, statusId] of [...seenIds].entries()) {
  console.log(`checked post ${index + 1} of ${entries.length}: @${author} / ${statusId}`);
}
console.log(`done: ${entries.length} post(s) from @${author} written to ${destPath}`);
