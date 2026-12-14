/** 新购看板 Wiki 模块 · 概览「查看更多」与明细页 query.key */

export type NpWikiModuleKey =
  | 'convert'
  | 'devdist'
  | 'lock'
  | 'monthly'

export const NP_WIKI_MODULE_TITLES: Record<NpWikiModuleKey, string> = {
  convert: '课上转化',
  devdist: '开发率档位分布',
  lock: '核心功能上锁点击',
  monthly: '月度重复资源开发率（去重）'
}

export const NP_MODULE_DETAIL_ROUTE = 'SalesDataCenterNpModuleDetail'