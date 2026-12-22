import type { IntelliSopCommonPhrase, MaterialEnableStatus } from '@/types/intelligent-sop'
import { buildDynamicPhraseToken } from '@/utils/intelligent-sop-dynamic-param'
import {
  compressDeptCoverageRoots,
  deptNamesFromTreeIds,
  normalizeIntelliSopDeptIds
} from '@/constants/intelligent-sop-dept-tree'

const DEFAULT_UPDATER_NAME = '李敏'
const DEFAULT_UPDATER_DEPT = '业务一部'

/** 兼容历史「更新人（所在部门）」合并串，拆分出姓名与部门 */
function splitLegacyUpdater(raw?: string) {
  if (!raw) return { name: '', dept: '' }
  const m = raw.match(/^(.+?)（(.+?)）$/)
  if (m) return { name: m[1].trim(), dept: m[2].trim() }
  return { name: raw.trim(), dept: '' }
}

let phrases: IntelliSopCommonPhrase[] = [
  {
    id: 'phrase-1',
    title: '投资风险提示',
    content: '【风险提示】市场有风险，投资需谨慎。本产品不承诺收益。内容仅供学习，不构成投资建议。',
    status: 'enabled',
    deptIds: ['dept-biz1'],
    updatedBy: DEFAULT_UPDATER_NAME,
    updatedDept: DEFAULT_UPDATER_DEPT,
    updatedAt: '2026-12-08 10:00'
  },
  {
    id: 'phrase-2',
    title: '合规免责声明',
    content: '以上内容不构成任何投资建议，过往业绩不代表未来表现，请根据自身风险承受能力审慎决策。',
    status: 'enabled',
    deptIds: ['dept-biz1'],
    updatedBy: DEFAULT_UPDATER_NAME,
    updatedDept: DEFAULT_UPDATER_DEPT,
    updatedAt: '2026-12-08 10:05'
  },
  {
    id: 'phrase-3',
    title: '晚间直播提醒',
    content: '{{用户昵称}}，今晚 {{任务日期}} 直播间见，记得准时到课～',
    status: 'enabled',
    deptIds: ['dept-biz1'],
    updatedBy: DEFAULT_UPDATER_NAME,
    updatedDept: DEFAULT_UPDATER_DEPT,
    updatedAt: '2026-12-09 09:00'
  },
  {
    id: 'phrase-strategy',
    title: '主策略名',
    content: '龙震九霄',
    status: 'enabled',
    deptIds: ['dept-biz1'],
    updatedBy: DEFAULT_UPDATER_NAME,
    updatedDept: DEFAULT_UPDATER_DEPT,
    updatedAt: '2026-12-12 10:00'
  },
  {
    id: 'phrase-trigger',
    title: '触发日',
    content: '8.7',
    status: 'enabled',
    deptIds: ['dept-biz1'],
    updatedBy: DEFAULT_UPDATER_NAME,
    updatedDept: DEFAULT_UPDATER_DEPT,
    updatedAt: '2026-12-12 10:00'
  },
  {
    id: 'phrase-yield-from',
    title: '收益起点',
    content: '447.57%',
    status: 'enabled',
    deptIds: ['dept-biz1'],
    updatedBy: DEFAULT_UPDATER_NAME,
    updatedDept: DEFAULT_UPDATER_DEPT,
    updatedAt: '2026-12-12 10:00'
  },
  {
    id: 'phrase-yield-to',
    title: '收益终点',
    content: '616.45%',
    status: 'enabled',
    deptIds: ['dept-biz1'],
    updatedBy: DEFAULT_UPDATER_NAME,
    updatedDept: DEFAULT_UPDATER_DEPT,
    updatedAt: '2026-12-12 10:00'
  },
  {
    id: 'phrase-4',
    title: '停用示例话术',
    content: '（已停用）旧版话术，请勿使用。',
    status: 'disabled',
    deptIds: ['dept-biz2'],
    updatedBy: DEFAULT_UPDATER_NAME,
    updatedDept: DEFAULT_UPDATER_DEPT,
    updatedAt: '2026-12-01 12:00'
  }
]

function nowStamp() {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

/** 归一化适用部门：覆盖根压缩 + 名称回填 */
function resolvePhraseDepts(row: IntelliSopCommonPhrase) {
  row.deptIds = compressDeptCoverageRoots(normalizeIntelliSopDeptIds(row.deptIds))
  row.deptNames = deptNamesFromTreeIds(row.deptIds)
  return row
}

function withUpdater(row: IntelliSopCommonPhrase): IntelliSopCommonPhrase {
  const legacy = splitLegacyUpdater(row.updatedBy)
  return resolvePhraseDepts({
    ...row,
    deptIds: row.deptIds?.length ? [...row.deptIds] : ['dept-biz1'],
    updatedBy: legacy.name || DEFAULT_UPDATER_NAME,
    updatedDept: row.updatedDept || legacy.dept || DEFAULT_UPDATER_DEPT
  })
}

export function fetchCommonPhrasesMock() {
  return phrases.map((row) => withUpdater(row))
}

export function saveCommonPhraseMock(row: IntelliSopCommonPhrase) {
  const title = row.title.trim()
  const content = row.content.trim()
  if (!title) throw new Error('请填写文案标题')
  if (!content) throw new Error('请填写文案正文')
  if (content.length > 2000) throw new Error('文案正文不能超过 2000 字')
  if (!row.deptIds?.length) throw new Error('请选择适用部门')
  if (phrases.some((item) => item.id !== row.id && item.title === title)) {
    throw new Error('文案标题已存在')
  }
  const updatedAt = nowStamp()
  const legacy = splitLegacyUpdater(row.updatedBy)
  const updatedBy = legacy.name || DEFAULT_UPDATER_NAME
  const updatedDept = row.updatedDept || legacy.dept || DEFAULT_UPDATER_DEPT
  const deptIds = compressDeptCoverageRoots(normalizeIntelliSopDeptIds(row.deptIds))
  const deptNames = deptNamesFromTreeIds(deptIds)
  if (row.id) {
    const idx = phrases.findIndex((item) => item.id === row.id)
    if (idx < 0) throw new Error('文案不存在')
    const next = {
      ...phrases[idx],
      ...row,
      title,
      content,
      deptIds,
      deptNames,
      updatedBy,
      updatedDept,
      updatedAt
    }
    phrases[idx] = next
    return { ...next }
  }
  const created: IntelliSopCommonPhrase = {
    id: `phrase-${Date.now()}`,
    title,
    content,
    status: row.status || 'enabled',
    deptIds,
    deptNames,
    updatedBy,
    updatedDept,
    updatedAt
  }
  phrases = [created, ...phrases]
  return { ...created }
}

/** 由素材库注入：返回引用某动态文案的素材标题列表 */
let materialRefTitlesForPhraseGuard: (token: string) => string[] = () => []

export function setPhraseMaterialRefTitlesProvider(provider: (token: string) => string[]) {
  materialRefTitlesForPhraseGuard = provider
}

/** 统计引用某动态文案的素材（按【标题】占位匹配正文） */
export function countPhraseMaterialRefs(title: string) {
  return materialRefTitlesForPhraseGuard(buildDynamicPhraseToken(title)).length
}

/** 引用了该动态文案的素材标题列表 */
export function listPhraseMaterialRefs(title: string) {
  return materialRefTitlesForPhraseGuard(buildDynamicPhraseToken(title))
}

function assertPhraseNotReferenced(row: IntelliSopCommonPhrase) {
  const refs = listPhraseMaterialRefs(row.title)
  if (refs.length) {
    throw new Error(`动态文案「${row.title}」已被 ${refs.length} 个素材引用，无法禁用或删除`)
  }
}

export function deleteCommonPhraseMock(id: string) {
  const hit = phrases.find((item) => item.id === id)
  if (!hit) throw new Error('文案不存在')
  assertPhraseNotReferenced(hit)
  phrases = phrases.filter((item) => item.id !== id)
  return true
}

export function batchCommonPhraseStatusMock(ids: string[], status: MaterialEnableStatus) {
  const idSet = new Set(ids)
  if (status === 'disabled') {
    const blocked = phrases.find(
      (item) => idSet.has(item.id) && listPhraseMaterialRefs(item.title).length
    )
    if (blocked) assertPhraseNotReferenced(blocked)
  }
  phrases = phrases.map((item) =>
    idSet.has(item.id)
      ? {
          ...item,
          status,
          updatedAt: nowStamp(),
          updatedBy: DEFAULT_UPDATER_NAME,
          updatedDept: DEFAULT_UPDATER_DEPT
        }
      : item
  )
  return true
}
