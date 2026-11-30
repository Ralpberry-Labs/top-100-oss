#!/bin/bash
# Refresh live GitHub stats for every repo in list.tsv -> data.json
cd "$(dirname "$0")/.."
echo "[" > data.json.tmp; first=1
while IFS=$'\t' read -r cat repo note; do
  j=$(gh api "repos/$repo" --jq '{full_name,html_url,stars:.stargazers_count,forks:.forks_count,language,license:(.license.spdx_id // null),pushed:.pushed_at[0:10],archived}') || { echo "MISSING $repo" >&2; continue; }
  [ $first = 1 ] || echo "," >> data.json.tmp; first=0
  jq -c --arg c "$cat" --arg n "$note" '. + {category:$c, note:$n}' <<<"$j" >> data.json.tmp
done < list.tsv
echo "]" >> data.json.tmp
jq --arg d "$(date -u +%Y-%m-%d)" '{updated:$d, repos:.}' data.json.tmp > data.json && rm data.json.tmp
jq '.repos|length' data.json
