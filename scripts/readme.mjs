// Builds README.md from data.json (run scripts/fetch.sh first).
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const { updated, repos } = JSON.parse(readFileSync(join(root, "data.json"), "utf8"));
const k = (n) => (n >= 1000 ? (n / 1000).toFixed(n >= 100000 ? 0 : 1) + "k" : String(n));
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9 -]/g, "").trim().replace(/ /g, "-");

const cats = [];
for (const r of repos) if (!cats.includes(r.category)) cats.push(r.category);
const total = repos.reduce((a, r) => a + r.stars, 0);

let md = `# Top 100 Open Source GitHub Repos

The 100 most famous, most-starred open-source repositories worth knowing, hand-picked and grouped by what they help you do: learn to code, crack DSA and interviews, master system design, work with Claude Code and agent skills, build with AI, and ship real software.

**${repos.length} repos · ${(total / 1e6).toFixed(1)}M combined stars · stats refreshed ${updated}** · [Browse the searchable site](https://ralpberry-labs.github.io/top-100-oss/)

## How this list was made

1. Pulled the 200 most-starred repositories on GitHub straight from the GitHub API.
2. Searched the top repos per topic (algorithms, data-structures, leetcode, interview, system-design, claude-code, agent-skills, mcp, llm, machine-learning, awesome, cheatsheet, roadmap).
3. Dropped repos whose stars look bought (huge stars, few forks and watchers), piracy and activation tools, deepfake tools, and non-software repos.
4. Picked the 100 that are both famous and genuinely useful, and wrote one line on why each matters.

Stars change daily. Run \`./scripts/fetch.sh && node scripts/readme.mjs\` to refresh.

## Contents

${cats.map((c) => `- [${c}](#${slug(c)}) (${repos.filter((r) => r.category === c).length})`).join("\n")}

`;

let i = 0;
for (const c of cats) {
  md += `## ${c}\n\n| # | Repo | Stars | Language | Why it matters |\n|---:|---|---:|---|---|\n`;
  for (const r of repos.filter((x) => x.category === c)) {
    i++;
    md += `| ${i} | [${r.full_name}](${r.html_url}) | ${k(r.stars)} | ${r.language ?? "—"} | ${r.note} |\n`;
  }
  md += "\n";
}

const orig = JSON.parse(readFileSync(join(root, "originals.json"), "utf8"));
md += `## More free guides from Ralpberry Labs\n\n${orig.length} free, open guides, roadmaps and interview prep repos:\n\n${orig.map((o) => `- [${o.name}](https://github.com/Ralpberry-Labs/${o.name}): ${o.desc}`).join("\n")}\n\n`;

md += `## Top 10 by stars

${[...repos].sort((a, b) => b.stars - a.stars).slice(0, 10).map((r, n) => `${n + 1}. [${r.full_name}](${r.html_url}) — ${k(r.stars)} ⭐`).join("\n")}

## Contributing

Suggest a repo by opening an issue with the link and one line on why it belongs in the top 100. Something must come out for something to go in.

---

Curated by [Ralpberry Labs](https://github.com/Ralpberry-Labs). List content is [CC0](LICENSE): use it however you like.
`;

writeFileSync(join(root, "README.md"), md);
console.log("README.md written:", repos.length, "repos,", cats.length, "categories");
