import type { PoolTab } from '@/types/sales-intent'

/** 客户池筛选字段快照 */
export interface CustomerPoolFilterState {
  className: string
  sopName: string
  intentTag: string
  friendStatus: string
  newPurchaseLevel: string
  keyword: string
  bubbleCountMin?: number
  ordered: string
  openedAccount: string
  deptNames: string[]
  employeeNames: string[]
}

export interface CustomerPoolFilterScenario {
  id: string
  name: string
  tab: PoolTab
  filters: CustomerPoolFilterState
  builtIn?: boolean
}

export const CUSTOMER_POOL_SCENARIO_STORAGE_KEY = 'sales-workbench-customer-pool-scenarios-v1'

export function createEmptyFilterState(): CustomerPoolFilterState {
  return {
    className: '',
    sopName: '',
    intentTag: '',
    friendStatus: '',
    newPurchaseLevel: '',
    keyword: '',
    bubbleCountMin: undefined,
    ordered: '',
    openedAccount: '',
    deptNames: [],
    employeeNames: []
  }
}

function normalizeScenario(raw: CustomerPoolFilterScenario): CustomerPoolFilterScenario | null {
  if (!raw?.id || !raw?.name) return null
  const tab: PoolTab =
    raw.tab === 'current' || raw.tab === 'month' || raw.tab === 'stock' ? raw.tab : 'all'
  const base = createEmptyFilterState()
  const f = raw.filters && typeof raw.filters === 'object' ? raw.filters : base
  return {
    id: String(raw.id),
    name: String(raw.name),
    tab,
    filters: {
      ...base,
      ...f,
      deptNames: Array.isArray(f.deptNames) ? f.deptNames.map(String) : [],
      employeeNames: Array.isArray(f.employeeNames) ? f.employeeNames.map(String) : []
    }
  }
}

export function loadUserScenarios(): CustomerPoolFilterScenario[] {
  try {
    const raw = localStorage.getItem(CUSTOMER_POOL_SCENARIO_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as CustomerPoolFilterScenario[]
    if (!Array.isArray(parsed)) return []
    return parsed.map(normalizeScenario).filter((s): s is CustomerPoolFilterScenario => s != null)
  } catch {
    return []
  }
}

export function saveUserScenarios(list: CustomerPoolFilterScenario[]) {
  localStorage.setItem(CUSTOMER_POOL_SCENARIO_STORAGE_KEY, JSON.stringify(list))
}

export function cloneFilterState(src: CustomerPoolFilterState): CustomerPoolFilterState {
  return {
    ...src,
    deptNames: [...src.deptNames],
    employeeNames: [...src.employeeNames]
  }
}

const FILTER_LABELS: Record<string, string> = {
  className: '期次',
  sopName: 'SOP',
  intentTag: '意向',
  friendStatus: '加微',
  newPurchaseLevel: '新购等级',
  keyword: '关键字',
  bubbleCountMin: '冒泡',
  ordered: '下单',
  openedAccount: '开户',
  deptNames: '部门',
  employeeNames: '员工'
}

const FRIEND_LABEL: Record<string, string> = {
  added: '已加微',
  never: '未加微',
  deleted: '已删微'
}

/** 生成紧凑摘要标签（用于主栏展示） */
export function summarizeFilterChips(
  tab: PoolTab,
  filters: CustomerPoolFilterState
): { key: string; label: string }[] {
  const chips: { key: string; label: string }[] = []
  if (tab !== 'all') {
    const tabLabel =
      tab === 'current' ? '当期' : tab === 'month' ? '当月' : tab === 'stock' ? '库存' : tab
    chips.push({ key: 'tab', label: `范围:${tabLabel}` })
  }
  if (filters.className) chips.push({ key: 'className', label: `${FILTER_LABELS.className}:${filters.className}` })
  if (filters.sopName) chips.push({ key: 'sopName', label: `${FILTER_LABELS.sopName}:${filters.sopName}` })
  if (filters.intentTag) chips.push({ key: 'intentTag', label: `${FILTER_LABELS.intentTag}:${filters.intentTag}` })
  if (filters.friendStatus) {
    chips.push({
      key: 'friendStatus',
      label: `${FILTER_LABELS.friendStatus}:${FRIEND_LABEL[filters.friendStatus] || filters.friendStatus}`
    })
  }
  if (filters.bubbleCountMin !== undefined && filters.bubbleCountMin !== null) {
    chips.push({ key: 'bubbleCountMin', label: `${FILTER_LABELS.bubbleCountMin}≥${filters.bubbleCountMin}` })
  }
  if (filters.ordered) chips.push({ key: 'ordered', label: `${FILTER_LABELS.ordered}:${filters.ordered === 'true' ? '是' : '否'}` })
  if (filters.openedAccount) {
    chips.push({
      key: 'openedAccount',
      label: `${FILTER_LABELS.openedAccount}:${filters.openedAccount === 'true' ? '是' : '否'}`
    })
  }
  if (filters.deptNames.length) chips.push({ key: 'deptNames', label: `${FILTER_LABELS.deptNames}:${filters.deptNames.length}项` })
  if (filters.employeeNames.length) {
    chips.push({ key: 'employeeNames', label: `${FILTER_LABELS.employeeNames}:${filters.employeeNames.length}项` })
  }
  if (filters.keyword) chips.push({ key: 'keyword', label: `${FILTER_LABELS.keyword}:${filters.keyword}` })
  return chips
}
