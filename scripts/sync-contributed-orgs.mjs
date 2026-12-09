// Builds src/data/contributed-orgs.json: the GitHub organizations shown under
// the contribution heatmap. Runs automatically before every build (prebuild).
//
// Source: your merged pull requests, via GitHub's public search API. Owners are
// counted, filtered to real organizations (personal accounts and your own
// account are dropped) and sorted by merged-PR count.
//
// If GitHub can't be reached, the last generated file is kept and the build
// carries on. Set GITHUB_TOKEN (shell, or a GITHUB_TOKEN= line in .env.local)
// to raise the API rate limit; it needs no permissions and is optional.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const USER = "rohan-pandeyy";

// Always show these: no merged PR yet (sugarlabs), or an account GitHub types
// as a user rather than an organization (thedesignnetwork).
const INCLUDE = ["sugarlabs", "thedesignnetwork"];
// Always listed after everyone else (still ordered by PR count among themselves).
const LAST = ["thedesignnetwork", "dss-bu"];
// Never show these.
const EXCLUDE = [];

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_FILE = path.join(root, "src/data/contributed-orgs.json");
const LOGO_DIR = path.join(root, "public/logos/orgs");
const LOGO_EXTS = ["png", "jpg", "jpeg", "svg", "webp"];

// Reads only GITHUB_TOKEN from .env.local (git-ignored) if it isn't already set.
function loadToken() {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN;
  try {
    const text = readFileSync(path.join(root, ".env.local"), "utf8");
    const match = /^\s*GITHUB_TOKEN\s*=\s*["']?([^\s"']+)["']?\s*$/m.exec(text);
    return match?.[1];
  } catch {
    return undefined;
  }
}
const TOKEN = loadToken();

const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": "portfolio-sync-contributed-orgs",
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
};

async function api(url) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
  return res.json();
}

async function countMergedPrsByOwner() {
  const counts = new Map();
  const q = encodeURIComponent(`author:${USER} is:pr is:merged`);
  // The search API returns at most 1,000 results (10 pages of 100).
  for (let page = 1; page <= 10; page++) {
    const data = await api(
      `https://api.github.com/search/issues?q=${q}&per_page=100&page=${page}`
    );
    for (const item of data.items) {
      const owner = item.repository_url.split("/").slice(-2, -1)[0];
      counts.set(owner, (counts.get(owner) ?? 0) + 1);
    }
    if (data.items.length < 100) break;
  }
  return counts;
}

// Owners already classified on earlier runs are remembered in the output file,
// so a normal build only looks up owners it hasn't seen before.
function readCache() {
  try {
    const { orgs = [], skipped = [] } = JSON.parse(readFileSync(OUT_FILE, "utf8"));
    return { orgs: new Set(orgs.map((o) => o.org)), skipped: new Set(skipped) };
  } catch {
    return { orgs: new Set(), skipped: new Set() };
  }
}

async function isOrganization(owner, cache) {
  if (cache.orgs.has(owner)) return true;
  if (cache.skipped.has(owner)) return false;
  const data = await api(`https://api.github.com/users/${owner}`);
  return data.type === "Organization";
}

function findLogo(org) {
  const ext = LOGO_EXTS.find((e) => existsSync(path.join(LOGO_DIR, `${org}.${e}`)));
  return ext ? `/logos/orgs/${org}.${ext}` : null;
}

// Reuses a logo already in public/logos/orgs, otherwise saves the org's avatar.
async function ensureLogo(org) {
  const existing = findLogo(org);
  if (existing) return existing;
  const res = await fetch(`https://github.com/${org}.png?size=80`);
  if (!res.ok) throw new Error(`avatar ${res.status} for ${org}`);
  mkdirSync(LOGO_DIR, { recursive: true });
  writeFileSync(
    path.join(LOGO_DIR, `${org}.png`),
    Buffer.from(await res.arrayBuffer())
  );
  return `/logos/orgs/${org}.png`;
}

async function main() {
  const cache = readCache();
  const counts = await countMergedPrsByOwner();
  const lowerExclude = new Set([USER, ...EXCLUDE].map((s) => s.toLowerCase()));

  const orgs = [];
  const skipped = new Set();
  for (const [owner, count] of counts) {
    if (lowerExclude.has(owner.toLowerCase())) continue;
    if (await isOrganization(owner, cache)) orgs.push({ org: owner, count });
    else skipped.add(owner);
  }
  for (const org of INCLUDE) {
    if (!orgs.some((o) => o.org.toLowerCase() === org.toLowerCase())) {
      const key = [...counts.keys()].find((k) => k.toLowerCase() === org.toLowerCase());
      orgs.push({ org, count: key ? counts.get(key) : 0 });
    }
  }

  // Most merged PRs first, except the LAST group, which goes to the end.
  const isLast = (name) => LAST.some((l) => l.toLowerCase() === name.toLowerCase());
  orgs.sort(
    (a, b) =>
      Number(isLast(a.org)) - Number(isLast(b.org)) ||
      b.count - a.count ||
      a.org.localeCompare(b.org)
  );

  const result = [];
  for (const { org, count } of orgs) {
    try {
      result.push({ org, logo: await ensureLogo(org), count });
    } catch (err) {
      console.warn(`[orgs] skipping ${org}: ${err.message}`);
    }
  }
  if (result.length === 0) throw new Error("no organizations found");

  writeFileSync(
    OUT_FILE,
    JSON.stringify({ orgs: result, skipped: [...skipped].sort() }, null, 2) + "\n"
  );
  console.log(
    `[orgs] ${result.length} organizations: ${result.map((o) => o.org).join(", ")}`
  );
}

main().catch((err) => {
  const kept = existsSync(OUT_FILE) ? "keeping the existing list" : "NO list exists";
  console.warn(`[orgs] could not refresh from GitHub (${err.message}); ${kept}.`);
  if (!existsSync(OUT_FILE)) process.exitCode = 1;
});
