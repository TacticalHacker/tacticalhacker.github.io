// Counts commits per calendar month (UTC) for every repo named in a data-repo
// attribute in index.html, for the current month and the 4 before it, and
// writes data/activity.json for the activity strips on the Apps list.
//
// Runs in .github/workflows/activity.yml. Locally: GH_TOKEN=... node scripts/activity.mjs
// Counts commits on each repo's default branch, by commit date.
// A repo the token can't read is left out, so its row shows no strip.

import { readFile, writeFile } from 'node:fs/promises';

const MONTHS = 5;
const OUT = 'data/activity.json';
const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;

const html = await readFile('index.html', 'utf8');
const repos = [...new Set([...html.matchAll(/data-repo="([\w.-]+\/[\w.-]+)"/g)].map((m) => m[1]))];

const now = new Date();
const starts = [];
for (let i = MONTHS - 1; i >= 0; i--) {
  starts.push(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1)));
}
const months = starts.map((d) => d.toISOString().slice(0, 7));

async function countCommits(repo, since, until) {
  const url = `https://api.github.com/repos/${repo}/commits?per_page=1&since=${since.toISOString()}&until=${until.toISOString()}`;
  const res = await fetch(url, {
    headers: {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'tacticalhacker-activity',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  if (res.status === 409) return 0; // empty repository
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  // With per_page=1 the "last" page number is the commit count.
  const last = /[?&]page=(\d+)>; rel="last"/.exec(res.headers.get('link') || '');
  if (last) return Number(last[1]);
  return (await res.json()).length;
}

const counts = {};
for (const repo of repos) {
  try {
    const row = [];
    for (let i = 0; i < MONTHS; i++) {
      const until = new Date(Date.UTC(starts[i].getUTCFullYear(), starts[i].getUTCMonth() + 1, 1) - 1000);
      row.push(await countCommits(repo, starts[i], until));
    }
    counts[repo] = row;
    console.log(`${repo}: ${row.join(' ')}`);
  } catch (err) {
    console.warn(`::warning::Skipped ${repo} (${err.message}). Its row will show no strip.`);
  }
}

// Only rewrite the file when the numbers change, so the workflow commits nothing on quiet days.
let previous = null;
try { previous = JSON.parse(await readFile(OUT, 'utf8')); } catch {}
const same = previous
  && JSON.stringify(previous.months) === JSON.stringify(months)
  && JSON.stringify(previous.repos) === JSON.stringify(counts);
if (same) {
  console.log('No change.');
} else {
  const data = { updated: now.toISOString().slice(0, 10), months, repos: counts };
  await writeFile(OUT, JSON.stringify(data, null, 2) + '\n');
  console.log(`Wrote ${OUT}`);
}
