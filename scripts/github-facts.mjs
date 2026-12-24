// Writes src/content/github.json: what anyone can see on GitHub, for the "Check my work" section.
// Asks through `gh`, whose limits are higher, and refuses private repositories. Run it before a deploy:
//   node scripts/github-facts.mjs
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const user = "XYIAN";
const repos = ["XYIAN/xyian-nextjs", "XYIANSoftware/mumbo-web", "XYIANSoftware/ruiz-sourcing", "XYIAN/express-books-api", "XYIAN/aws-private-file-links", "XYIAN/terraform-guardrails"];

const get = async (url) => {
  const res = await fetch(url, { headers: { "User-Agent": "github-facts" } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res;
};
const api = (path) => {
  const [head, ...body] = execFileSync("gh", ["api", "--include", `repos/${path}`], { encoding: "utf8", maxBuffer: 1 << 26 }).split(/\r?\n\r?\n/);
  return { head, data: JSON.parse(body.join("\n\n")) };
};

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
  repos: repos.flatMap((path) => {
    const { data: repo } = api(path);
    if (repo.private) throw new Error(`${path} is private`);
    const commits = api(`${path}/commits?per_page=1&sha=${repo.default_branch}`);
    const { sha } = commits.data[0];
    const run = api(`${path}/actions/workflows/ci.yml/runs?head_sha=${sha}`).data.workflow_runs.find((r) => r.conclusion === "success");
    if (!run) {
      console.warn(`Left out ${path}: its newest commit has no passing CI run`);
      return [];
    }
    return {
      name: repo.name,
      href: repo.html_url,
      language: repo.language,
      commits: Number(commits.head.match(/page=(\d+)>; rel="last"/)?.[1] ?? 1),
      ci: { href: `${repo.html_url}/actions/workflows/ci.yml`, passedOn: run.updated_at.slice(0, 10) },
    };
  }),
};
writeFileSync(new URL("../src/content/github.json", import.meta.url), `${JSON.stringify(facts, null, 2)}\n`);
console.log(`${facts.takenOn}: ${[...facts.levels].filter((l) => l > "0").length} active days, ${facts.repos.length} repositories`);
