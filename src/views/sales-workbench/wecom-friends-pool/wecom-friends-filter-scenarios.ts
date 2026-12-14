import type { PoolTab } from '@/types/sales-intent'
import {
  cloneFilterState,
  createEmptyFilterState,
  type CustomerPoolFilterState
} from '../customer-pool/filter-scenarios'

export type { CustomerPoolFilterState }
export { cloneFilterState, createEmptyFilterState }

export interface WecomFriendsFilterScenario {
  id: string
  name: string
  tab: PoolTab
  filters: CustomerPoolFilterState
}

export const WECOM_FRIENDS_SCENARIO_STORAGE_KEY = 'sales-workbench-wecom-friends-scenarios-v1'

const TAB_LABEL: Record<PoolTab, string> = {
  all: '全部',
  current: '当期',
  month: '当月',
  stock: '库存'
}

function normalizeTab(raw: unknown): PoolTab {
  if (raw === 'current' || raw === 'month' || raw === 'stock') return raw
  return 'all'
}

function keywordFromLegacyQuick(raw: Record<string, unknown>): string {
  const q = raw.quick
  if (!q || typeof q !== 'object') return ''
  const o = q as Record<string, string>
  return (
    o.customerId?.trim() ||
    o.customerName?.trim() ||
    o.customerNickname?.trim() ||
    o.wecomNickname?.trim() ||
    o.mobile?.trim() ||
    ''
  )
}

function normalizeScenario(raw: Record<string, unknown>): WecomFriendsFilterScenario | null {
  if (!raw?.id || !raw?.name) return null
  const tab = normalizeTab(raw.tab ?? raw.activityTab)
  const base = createEmptyFilterState()
  const f =
    raw.filters && typeof raw.filters === 'object'
      ? (raw.filters as CustomerPoolFilterState)
      : base
  const legacyKeyword = keywordFromLegacyQuick(raw)
  return {
    id: String(raw.id),
    name: String(raw.name),
    tab,
    filters: {
      ...base,
      ...f,
      keyword: f.keyword || legacyKeyword,
      deptNames: Array.isArray(f.deptNames) ? f.deptNames.map(String) : [],
      employeeNames: Array.isArray(f.employeeNames) ? f.employeeNames.map(String) : []
    }
  }
}

export function loadWecomFriendsScenarios(): WecomFriendsFilterScenario[] {
  try {
    const raw = localStorage.getItem(WECOM_FRIENDS_SCENARIO_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Record<string, unknown>[]
    if (!Array.isArray(parsed)) return []
    return parsed.map(normalizeScenario).filter((s): s is WecomFriendsFilterScenario => s != null)
  } catch {
    return []
  }
}

export function saveWecomFriendsScenarios(list: WecomFriendsFilterScenario[]) {
  localStorage.setItem(WECOM_FRIENDS_SCENARIO_STORAGE_KEY, JSON.stringify(list))
}

const FILTER_LABELS: Record<string, string> = {
  className: '期次',
  sopName: 'SOP',
  intentTag: '意向',
  keyword: '关键字',
  bubbleCountMin: '冒泡',
  ordered: '下单',
  openedAccount: '开户',
  deptNames: '部门',
  employeeNames: '员工'
}

/** 企微好友 · 已选条件摘要 */
export function summarizeWecomFriendsFilterChips(
  tab: PoolTab,
  filters: CustomerPoolFilterState
): { key: string; label: string }[] {
  const chips: { key: string; label: string }[] = []
  if (tab !== 'all') {
    chips.push({ key: 'tab', label: `范围:${TAB_LABEL[tab]}` })
  }
  if (filters.className) chips.push({ key: 'className', label: `${FILTER_LABELS.className}:${filters.className}` })
  if (filters.sopName) chips.push({ key: 'sopName', label: `${FILTER_LABELS.sopName}:${filters.sopName}` })
  if (filters.intentTag) chips.push({ key: 'intentTag', label: `${FILTER_LABELS.intentTag}:${filters.intentTag}` })
  if (filters.bubbleCountMin !== undefined && filters.bubbleCountMin !== null) {
    chips.push({ key: 'bubbleCountMin', label: `${FILTER_LABELS.bubbleCountMin}≥${filters.bubbleCountMin}` })
  }
  if (filters.ordered) {
    chips.push({ key: 'ordered', label: `${FILTER_LABELS.ordered}:${filters.ordered === 'true' ? '是' : '否'}` })
  }
  if (filters.openedAccount) {
    chips.push({
      key: 'openedAccount',
      label: `${FILTER_LABELS.openedAccount}:${filters.openedAccount === 'true' ? '是' : '否'}`
    })
  }
  if (filters.deptNames.length) {
    chips.push({ key: 'deptNames', label: `${FILTER_LABELS.deptNames}:${filters.deptNames.length}项` })
  }
  if (filters.employeeNames.length) {
    chips.push({ key: 'employeeNames', label: `${FILTER_LABELS.employeeNames}:${filters.employeeNames.length}项` })
  }
  if (filters.keyword) chips.push({ key: 'keyword', label: `${FILTER_LABELS.keyword}:${filters.keyword}` })
  return chips
}
