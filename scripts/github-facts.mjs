// Writes src/content/github.json: what anyone can see on GitHub, for the "Check my work" section.
// Reads public pages without signing in, so nothing private can get in. Run it before a deploy:
//   node scripts/github-facts.mjs
import { writeFileSync } from "node:fs";

const user = "XYIAN";
const repos = ["XYIAN/xyian-nextjs", "XYIANSoftware/mumbo-web", "XYIANSoftware/ruiz-sourcing"];

const get = async (url) => {
  const res = await fetch(url, { headers: { "User-Agent": "github-facts" } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res;
};
const api = (path) => get(`https://api.github.com/repos/${path}`);

const html = await (await get(`https://github.com/users/${user}/contributions`)).text();
const days = [...html.matchAll(/<td[^>]*>/g)]
  .map(([td]) => [td.match(/data-date="([\d-]+)"/)?.[1], Number(td.match(/data-level="(\d)"/)?.[1])])
  .filter(([date]) => date)
  .sort(([a], [b]) => a.localeCompare(b))
  .slice(-365);
if (days.length !== 365 || days.some(([, level]) => !(level >= 0 && level <= 4))) throw new Error("GitHub's contribution calendar has changed");

const facts = {
  takenOn: days.at(-1)[0],
  firstDay: days[0][0],
  /** One digit per day, 0 (none) to 4 (most), oldest first. */
  levels: days.map(([, level]) => level).join(""),
  repos: await Promise.all(
    repos.map(async (path) => {
      const repo = await (await api(path)).json();
      const commits = await api(`${path}/commits?per_page=1&sha=${repo.default_branch}`);
      const [head] = await commits.json();
      const run = (await (await api(`${path}/actions/workflows/ci.yml/runs?branch=${repo.default_branch}&status=completed&per_page=1`)).json()).workflow_runs[0];
      if (run?.conclusion !== "success" || run.head_sha !== head.sha) throw new Error(`${path}: the newest commit has no passing CI run`);
      return {
        name: repo.name,
        href: repo.html_url,
        language: repo.language,
        commits: Number(commits.headers.get("link")?.match(/page=(\d+)>; rel="last"/)?.[1] ?? 1),
        ci: { href: `${repo.html_url}/actions/workflows/ci.yml`, passedOn: run.updated_at.slice(0, 10) },
      };
    }),
  ),
};
writeFileSync(new URL("../src/content/github.json", import.meta.url), `${JSON.stringify(facts, null, 2)}\n`);
console.log(`${facts.takenOn}: ${[...facts.levels].filter((l) => l > "0").length} active days, ${facts.repos.length} repositories`);
