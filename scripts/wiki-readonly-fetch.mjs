#!/usr/bin/env node
/**
 * 只读拉取 Confluence / Wiki 页面正文（凭证仅存本机，不进仓库、不进对话）。
 *
 * 配置（chmod 600）：
 *   ~/.config/yd-inc-wiki.env
 *
 * 示例内容：
 *   WIKI_BASE_URL=https://wiki.yd-inc.cn
 *   WIKI_PAT=你的个人访问令牌
 *   # 若无法用 PAT，可改用（不推荐）：
 *   # WIKI_USER=域账号
 *   # WIKI_PASSWORD=密码
 *
 * 用法：
 *   node scripts/wiki-readonly-fetch.mjs --page-id 16181855
 *   node scripts/wiki-readonly-fetch.mjs --url 'https://wiki.yd-inc.cn/pages/viewpage.action?pageId=16181855'
 *   node scripts/wiki-readonly-fetch.mjs --url '...' --out docs/.cache/wiki-16181855.txt
 */

import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, resolve } from 'node:path'

const ENV_PATH = `${homedir()}/.config/yd-inc-wiki.env`

function loadEnvFile(path) {
  try {
    const raw = readFileSync(path, 'utf8')
    const env = {}
    for (const line of raw.split('\n')) {
      const t = line.trim()
      if (!t || t.startsWith('#')) continue
      const i = t.indexOf('=')
      if (i < 1) continue
      const key = t.slice(0, i).trim()
      let val = t.slice(i + 1).trim()
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1)
      }
      env[key] = val
    }
    return env
  } catch {
    return null
  }
}

function parsePageId(args) {
  const pid = args.indexOf('--page-id')
  if (pid >= 0) return args[pid + 1]
  const urlIdx = args.indexOf('--url')
  if (urlIdx >= 0) {
    const url = args[urlIdx + 1] || ''
    const m = url.match(/[?&]pageId=(\d+)/i) || url.match(/\/pages\/(\d+)\//)
    return m?.[1]
  }
  return null
}

function stripHtml(html) {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<\/tr>/gi, '\n')
    .replace(/<\/h[1-6]>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function authHeader(env) {
  if (env.WIKI_PAT) {
    return { Authorization: `Bearer ${env.WIKI_PAT}` }
  }
  if (env.WIKI_USER && env.WIKI_PASSWORD) {
    const token = Buffer.from(`${env.WIKI_USER}:${env.WIKI_PASSWORD}`).toString('base64')
    return { Authorization: `Basic ${token}` }
  }
  return null
}

async function fetchPage(base, pageId, headers) {
  const api = `${base.replace(/\/$/, '')}/rest/api/content/${pageId}?expand=body.storage,title,version`
  const res = await fetch(api, { headers })
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    throw new Error(`HTTP ${res.status} ${res.statusText}: ${body.slice(0, 200)}`)
  }
  return res.json()
}

async function main() {
  const pageId = parsePageId(process.argv.slice(2))
  if (!pageId) {
    console.error('请提供 --page-id 或带 pageId= 的 --url')
    process.exit(1)
  }

  const fileEnv = loadEnvFile(ENV_PATH)
  const env = {
    WIKI_BASE_URL: process.env.WIKI_BASE_URL || fileEnv?.WIKI_BASE_URL,
    WIKI_PAT: process.env.WIKI_PAT || fileEnv?.WIKI_PAT,
    WIKI_USER: process.env.WIKI_USER || fileEnv?.WIKI_USER,
    WIKI_PASSWORD: process.env.WIKI_PASSWORD || fileEnv?.WIKI_PASSWORD
  }

  if (!env.WIKI_BASE_URL) {
    console.error(`缺少 WIKI_BASE_URL。请创建 ${ENV_PATH}（不要提交到 Git）`)
    process.exit(1)
  }

  const auth = authHeader(env)
  if (!auth) {
    console.error(`缺少 WIKI_PAT 或 WIKI_USER/WIKI_PASSWORD。请配置 ${ENV_PATH}`)
    process.exit(1)
  }

  const data = await fetchPage(env.WIKI_BASE_URL, pageId, {
    Accept: 'application/json',
    ...auth
  })

  const html = data.body?.storage?.value || ''
  const text = stripHtml(html)
  const title = data.title || `page-${pageId}`
  const out = `【${title}】\npageId=${pageId}\nversion=${data.version?.number ?? '?'}\n\n${text}\n`

  const outIdx = process.argv.indexOf('--out')
  if (outIdx >= 0) {
    const outPath = resolve(process.argv[outIdx + 1])
    mkdirSync(dirname(outPath), { recursive: true })
    writeFileSync(outPath, out, 'utf8')
    console.log(outPath)
    return
  }

  process.stdout.write(out)
}

main().catch((err) => {
  console.error(err.message || String(err))
  process.exit(1)
})