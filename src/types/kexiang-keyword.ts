/** 客响关键词过滤 */

export type KeywordMatchRule = 'exact' | 'contains'

export interface KexiangKeywordItem {
  id: number
  keyword: string
  matchRule: KeywordMatchRule
  deptIds: string[]
  deptNames: string[]
  createTime: string
  updateBy: string
  updateTime: string
}

export interface PageResult<T> {
  list: T[]
  total: number
}

export const MATCH_RULE_LABEL: Record<KeywordMatchRule, string> = {
  exact: '完全匹配',
  contains: '包含匹配'
}
