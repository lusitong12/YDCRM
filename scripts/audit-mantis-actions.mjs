/**
 * 扫描 mantis-crm 页面中未绑定 @click 的 ElButton（排除 link+仅图标、Overview 等）
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '../src/views/mantis-crm')

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p, out)
    else if (name.endsWith('.vue')) out.push(p)
  }
  return out
}

const issues = []
for (const file of walk(root)) {
  if (file.includes('MantisFormDialog')) continue
  const src = readFileSync(file, 'utf8')
  const re = /<ElButton\b([^>]*)>/g
  let m
  while ((m = re.exec(src)) !== null) {
    const attrs = m[1]
    if (/@click|v-on:click/.test(attrs)) continue
    if (/link\s+:icon|:icon=/.test(attrs) && !/>\s*[\u4e00-\u9fa5A-Za-z]/.test(src.slice(m.index, m.index + 120))) {
      continue
    }
    const line = src.slice(0, m.index).split('\n').length
    issues.push(`${file.replace(root + '/', '')}:${line} ${m[0].replace(/\s+/g, ' ').slice(0, 80)}`)
  }
}

if (issues.length) {
  console.warn('未绑定 @click 的 ElButton:\n' + issues.join('\n'))
  process.exit(1)
}
console.log('mantis ElButton 点击绑定检查通过')
process.exit(0)
