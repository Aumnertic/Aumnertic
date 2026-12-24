import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const themes = ['light', 'dark']

function refreshCount(project, ...args) {
  let value
  try {
    value = execFileSync('gh', ['api', ...args], { encoding: 'utf8' }).trim()
  } catch {
    // A transient API error should not block the other cards.
  }
  if (!/^\d+$/.test(value)) {
    console.warn(`::warning::No reliable count for ${project}. Keeping the previous value.`)
    return
  }
  for (const theme of themes) {
    const file = `assets/profile/${project}-${theme}.svg`
    const svg = readFileSync(file, 'utf8')
    const updated = svg.replace(/<tspan id="count">\d+<\/tspan>/, `<tspan id="count">${value}</tspan>`)
    writeFileSync(file, updated)
  }
}

// Match the stats card's 195px height. Keep the title baseline and spread out the legend.
for (const theme of themes) {
  const file = `assets/languages-${theme}.svg`
  const svg = readFileSync(file, 'utf8')
  if (!svg.includes('viewBox="0 0 440 165"')) continue
  const aligned = svg
    .replace('height="165"', 'height="195"')
    .replace('viewBox="0 0 440 165"', 'viewBox="0 0 440 195"')
    .replace('translate(0, 55)', 'translate(0, 60)')
    .replace('translate(0, 25)', 'translate(0, 33)')
    .replaceAll('translate(0, 25)', 'translate(0, 31)')
    .replaceAll('translate(0, 50)', 'translate(0, 62)')
    .replace('translate(150, 0)', 'translate(192, 0)')
    .replace('400 11px', '400 13px')
  writeFileSync(file, aligned)
}

refreshCount('greptime', '-X', 'GET', 'search/issues',
  '-f', 'q=repo:GreptimeTeam/greptimedb is:pr is:merged author:Aumnertic',
  '-F', 'per_page=1', '--jq', 'select(.incomplete_results == false) | .total_count')
refreshCount('agent', 'repos/Aumnertic/aumn-agent', '--jq', '.stargazers_count')
