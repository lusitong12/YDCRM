import type { IntelliSopCommonPhrase, IntelliSopDynamicParam } from '@/types/intelligent-sop'
import { INTELLI_SOP_PARAM_TOKEN_RE } from '@/types/intelligent-sop'

/** 插入动态文案占位：【文案标题】 */
export function buildDynamicPhraseToken(title: string) {
  return `【${title}】`
}

/** @deprecated 使用 buildDynamicPhraseToken */
export function buildDynamicParamToken(name: string) {
  return buildDynamicPhraseToken(name)
}

/** 按动态文案当前正文渲染【标题】占位 */
export function renderDynamicPhraseBody(
  body: string,
  phrases: Pick<IntelliSopCommonPhrase, 'title' | 'content'>[]
): string {
  const byTitle = new Map(phrases.map((p) => [p.title, p.content]))
  return body.replace(INTELLI_SOP_PARAM_TOKEN_RE, (_, title: string) => {
    if (byTitle.has(title)) return byTitle.get(title) || ''
    return `【${title}】`
  })
}

/** 兼容旧参数表渲染（name→value） */
export function renderDynamicParamBody(
  body: string,
  params: Pick<IntelliSopDynamicParam, 'name' | 'value'>[]
): string {
  return renderDynamicPhraseBody(
    body,
    params.map((p) => ({ title: p.name, content: p.value }))
  )
}

/** 从正文提取已引用的动态文案标题（去重保序） */
export function listDynamicPhraseTitlesInBody(body: string): string[] {
  const names: string[] = []
  const seen = new Set<string>()
  const re = new RegExp(INTELLI_SOP_PARAM_TOKEN_RE.source, 'g')
  let m: RegExpExecArray | null
  while ((m = re.exec(body))) {
    const name = m[1]
    if (!seen.has(name)) {
      seen.add(name)
      names.push(name)
    }
  }
  return names
}

/** @deprecated 使用 listDynamicPhraseTitlesInBody */
export function listDynamicParamNamesInBody(body: string): string[] {
  return listDynamicPhraseTitlesInBody(body)
}
