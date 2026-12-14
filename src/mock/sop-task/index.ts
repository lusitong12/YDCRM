/**
 * SOP 待办 / 监管 / 开户 / 企微异步 Mock
 */

import type {
  PoolTab,
  SopTaskEndMode,
  SopTaskItem,
  SopTaskStatus,
  SuperviseMetricBlock,
  SuperviseStaffRow,
  SuperviseTeamRow,
  SuperviseTaskTypeStat,
  TodoCustomerRow,
  TodoNodeStat
} from '@/types/sop-task'
import { orgTree, sopNodeOptions, sopTaskDb } from './store'

export {
  getAccountOpenDetailMock,
  getAccountOpenListMock,
  getFavoriteStrategiesMock,
  getWecomDescLogsMock,
  getWecomProfileMock,
  getWecomSyncLogsMock,
  saveAccountOpenFollowMock
} from './account-open'


function nowText() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

function paginate<T>(list: T[], page = 1, pageSize = 20) {
  const p = Number(page) || 1
  const size = Number(pageSize) || 20
  const start = (p - 1) * size
  return { list: list.slice(start, start + size), total: list.length }
}

function matchTab(tab: PoolTab | undefined, itemTab: string) {
  if (!tab || tab === 'all') return true
  return itemTab === tab
}

/** PRD 口径：未完成 = 待办中 + 已取消 */
function isUnfinished(status: SopTaskStatus) {
  return status === 'pending' || status === 'cancelled'
}

function calcRate(a: number, b: number) {
  if (!b) return 0
  return Math.round((a / b) * 10000) / 100
}

function emptyMetric(): SuperviseMetricBlock {
  return {
    taskCount: 0,
    unfinishedCount: 0,
    unfinishedRate: 0,
    overdueTaskCount: 0,
    customerCount: 0,
    unfinishedCustomerCount: 0,
    unfinishedCustomerRate: 0,
    overdueCustomerCount: 0
  }
}

function buildMetric(tasks: SopTaskItem[], asOf?: string): SuperviseMetricBlock {
  const filtered = asOf
    ? tasks.filter((t) => t.startTime <= `${asOf} 23:59:59`)
    : tasks
  const customerIds = new Set(filtered.map((t) => t.customerId))
  const unfinished = filtered.filter((t) => isUnfinished(t.status))
  const unfinishedCustomers = new Set(unfinished.map((t) => t.customerId))
  const overdueTasks = unfinished.filter((t) => {
    if (!t.overdue || !t.overdueTime) return false
    if (!asOf) return true
    return t.overdueTime < `${asOf} 23:59:59`
  })
  const overdueCustomers = new Set(overdueTasks.map((t) => t.customerId))
  const m = emptyMetric()
  m.taskCount = filtered.length
  m.unfinishedCount = unfinished.length
  m.unfinishedRate = calcRate(m.unfinishedCount, m.taskCount)
  m.overdueTaskCount = overdueTasks.length
  m.customerCount = customerIds.size
  m.unfinishedCustomerCount = unfinishedCustomers.size
  m.unfinishedCustomerRate = calcRate(m.unfinishedCustomerCount, m.customerCount)
  m.overdueCustomerCount = overdueCustomers.size
  return m
}

function byTaskStats(tasks: SopTaskItem[], asOf?: string): SuperviseTaskTypeStat[] {
  const map = new Map<string, SopTaskItem[]>()
  tasks.forEach((t) => {
    if (!map.has(t.taskName)) map.set(t.taskName, [])
    map.get(t.taskName)!.push(t)
  })
  return [...map.entries()]
    .map(([taskName, list]) => ({ taskName, ...buildMetric(list, asOf) }))
    .filter((i) => i.taskCount > 0)
}

function manualTasks() {
  return sopTaskDb.list.filter((t) => t.isManual)
}

export function getOrgTreeMock() {
  return orgTree
}

export function getSopOptionsMock() {
  return sopNodeOptions.map((s) => s.sopName)
}

export function getTodoClassOptionsMock(sopName?: string) {
  const set = new Map<string, { className: string; status: string; openTime: string }>()
  manualTasks().forEach((t) => {
    if (sopName && t.sopName !== sopName) return
    if (!set.has(t.className)) {
      set.set(t.className, {
        className: t.className,
        status: t.tab === 'current' ? 'ongoing' : 'ended',
        openTime: t.classCreatedAt
      })
    }
  })
  return [...set.values()].sort((a, b) => {
    if (a.status !== b.status) return a.status === 'ongoing' ? -1 : 1
    return b.openTime.localeCompare(a.openTime)
  })
}

export function getDefaultTodoClassMock(sopName?: string) {
  const list = getTodoClassOptionsMock(sopName)
  return list[0]?.className || ''
}

export function getTodoNodeStatsMock(params: {
  sopName?: string
  tab?: PoolTab
  className?: string
}) {
  const tasks = manualTasks().filter((t) => {
    if (params.sopName && t.sopName !== params.sopName) return false
    if (!matchTab(params.tab, t.tab)) return false
    if (params.className && t.className !== params.className) return false
    return true
  })
  const sop = sopNodeOptions.find((s) => s.sopName === (params.sopName || tasks[0]?.sopName))
  const nodes = sop?.nodes || [...new Set(tasks.map((t) => t.nodeName))]
  const stats: TodoNodeStat[] = nodes.map((nodeName, idx) => {
    const nodeTasks = tasks.filter((t) => t.nodeName === nodeName)
    const started = nodeTasks.some((t) => t.nodeStarted) || idx === 0
    const customers = new Set(nodeTasks.map((t) => t.customerId))
    const pendingCustomers = new Set(
      nodeTasks.filter((t) => t.status === 'pending').map((t) => t.customerId)
    )
    const alertCustomers = new Set(
      nodeTasks.filter((t) => t.hasAlert && t.status === 'pending').map((t) => t.customerId)
    )
    const completedCustomers = new Set(
      [...customers].filter((id) =>
        nodeTasks.filter((t) => t.customerId === id).every((t) => t.status === 'completed')
      )
    )
    return {
      nodeName,
      nodeOrder: idx + 1,
      nodeStarted: started,
      pendingCustomerCount: pendingCustomers.size,
      alertCustomerCount: alertCustomers.size,
      completedCustomerCount: completedCustomers.size,
      totalCustomerCount: customers.size
    }
  })
  const allCustomers = new Set(tasks.map((t) => t.customerId))
  const allPending = new Set(tasks.filter((t) => t.status === 'pending').map((t) => t.customerId))
  const allAlert = new Set(
    tasks.filter((t) => t.hasAlert && t.status === 'pending').map((t) => t.customerId)
  )
  const allCompleted = new Set(
    [...allCustomers].filter((id) =>
      tasks.filter((t) => t.customerId === id).every((t) => t.status === 'completed')
    )
  )
  const first = tasks[0]
  const progress =
    first && first.sopStartTime && first.sopEndTime
      ? {
          start: first.sopStartTime,
          end: first.sopEndTime,
          now: nowText()
        }
      : null
  return {
    nodes: [
      {
        nodeName: '全部',
        nodeOrder: 0,
        nodeStarted: true,
        pendingCustomerCount: allPending.size,
        alertCustomerCount: allAlert.size,
        completedCustomerCount: allCompleted.size,
        totalCustomerCount: allCustomers.size
      },
      ...stats
    ],
    progress,
    tagCounts: {
      pendingCustomerCount: allPending.size,
      alertCustomerCount: allAlert.size
    }
  }
}

export function getTodoCustomerListMock(params: {
  page?: number
  pageSize?: number
  tab?: PoolTab
  sopName?: string
  className?: string
  nodeName?: string
  keyword?: string
  deptName?: string
  salesName?: string
  customerLevel?: string
}) {
  let tasks = manualTasks().filter((t) => {
    if (!matchTab(params.tab, t.tab)) return false
    if (params.sopName && t.sopName !== params.sopName) return false
    if (params.className && t.className !== params.className) return false
    if (params.nodeName && params.nodeName !== '全部' && t.nodeName !== params.nodeName) return false
    if (params.deptName && !t.serviceDept.includes(params.deptName)) return false
    if (params.salesName && t.serviceSales !== params.salesName) return false
    if (params.customerLevel && t.customerLevel !== params.customerLevel) return false
    if (params.keyword) {
      const k = params.keyword.trim()
      const hit =
        String(t.customerId) === k ||
        t.customerNickname.includes(k) ||
        t.customerName.includes(k) ||
        t.mobile.includes(k) ||
        t.wechatNickname.includes(k)
      if (!hit) return false
    }
    return true
  })
  if (params.nodeName && params.nodeName !== '全部') {
    const nodeMeta = getTodoNodeStatsMock(params).nodes.find((n) => n.nodeName === params.nodeName)
    if (nodeMeta && !nodeMeta.nodeStarted) tasks = []
  }
  const map = new Map<number, TodoCustomerRow>()
  tasks.forEach((t) => {
    let row = map.get(t.customerId)
    if (!row) {
      row = {
        customerId: t.customerId,
        customerNickname: t.customerNickname,
        customerName: t.customerName,
        wechatNickname: t.wechatNickname,
        mobile: t.mobile,
        customerLevel: t.customerLevel,
        className: t.className,
        serviceDept: t.serviceDept,
        serviceSales: t.serviceSales,
        tab: t.tab,
        pendingCount: 0,
        overdueCount: 0,
        hasPending: false,
        hasOverdue: false,
        allCompleted: true,
        taskNames: [],
        taskStartTimes: [],
        hasAlert: false,
        sopName: t.sopName,
        nodeName: t.nodeName
      }
      map.set(t.customerId, row)
    }
    if (t.status === 'pending') {
      row.pendingCount += 1
      row.hasPending = true
      row.allCompleted = false
      row.taskNames.push(t.taskName)
      row.taskStartTimes.push(t.startTime)
      if (t.overdue) {
        row.overdueCount += 1
        row.hasOverdue = true
      }
      if (t.hasAlert) row.hasAlert = true
    } else if (t.status !== 'completed') {
      row.allCompleted = false
    }
  })
  const list = [...map.values()].sort((a, b) => {
    const score = (r: TodoCustomerRow) => (r.hasOverdue ? 0 : r.hasPending ? 1 : 2)
    const d = score(a) - score(b)
    if (d !== 0) return d
    return b.customerId - a.customerId
  })
  return paginate(list, params.page, params.pageSize)
}

export function getCustomerTaskListMock(params: {
  customerId: number
  page?: number
  pageSize?: number
  taskName?: string
  status?: SopTaskStatus | ''
}) {
  let list = sopTaskDb.list
    .filter((t) => t.customerId === params.customerId)
    .sort((a, b) => b.startTime.localeCompare(a.startTime))
  if (params.taskName) list = list.filter((t) => t.taskName.includes(params.taskName!))
  if (params.status) list = list.filter((t) => t.status === params.status)
  return paginate(list, params.page, params.pageSize)
}

export function markSopTasksMock(payload: {
  ids: number[]
  status: 'completed' | 'cancelled'
  endReason: string
}) {
  if (!payload.ids.length) throw new Error('请选择待办中任务')
  const reason = payload.endReason?.trim()
  if (!reason) throw new Error('请输入结束原因')
  if (reason.length > 200) throw new Error('结束原因最多200字')
  const items = sopTaskDb.list.filter((t) => payload.ids.includes(t.id))
  if (!items.length) throw new Error('请选择待办中任务')
  if (items.some((t) => t.status !== 'pending')) throw new Error('请选择待办中任务')
  const endTime = nowText()
  items.forEach((t) => {
    t.status = payload.status
    t.endMode = 'manual' as SopTaskEndMode
    t.endReason = reason
    t.endTime = endTime
    t.overdue = false
    const start = new Date(t.startTime.replace(/-/g, '/')).getTime()
    const end = new Date(endTime.replace(/-/g, '/')).getTime()
    t.waitMinutes = Math.max(0, Math.round((end - start) / 60000))
  })
  return true
}

export function getSuperviseTeamMock(params: {
  nodeId?: string
  asOf?: string
  tab?: PoolTab
  taskNames?: string[]
}) {
  let tasks = manualTasks().filter((t) => matchTab(params.tab, t.tab))
  if (params.taskNames?.length) {
    tasks = tasks.filter((t) => params.taskNames!.includes(t.taskName))
  }
  const nodeId = params.nodeId || 'd1'
  function findNode(nodes: typeof orgTree, id: string): (typeof orgTree)[0] | null {
    for (const n of nodes) {
      if (n.id === id) return n
      if (n.children) {
        const f = findNode(n.children, id)
        if (f) return f
      }
    }
    return null
  }
  const node = findNode(orgTree, nodeId) || orgTree[0]
  const children = node.children?.length
    ? [node, ...node.children]
    : [node]

  function collectSalesIds(n: (typeof orgTree)[0]): number[] {
    if (n.level === 'employee' && n.salesId) return [n.salesId]
    return (n.children || []).flatMap(collectSalesIds)
  }

  const rows: SuperviseTeamRow[] = children.map((c) => {
    const salesIds = collectSalesIds(c)
    const list = tasks.filter((t) => salesIds.includes(t.serviceSalesId))
    const classNames = [...new Set(list.map((t) => t.className))]
    return {
      id: c.id,
      level: c.level,
      name: c.name,
      salesId: c.salesId,
      classNames,
      total: buildMetric(list, params.asOf),
      byTask: byTaskStats(list, params.asOf)
    }
  })
  return { tree: orgTree, rows, taskNames: [...new Set(tasks.map((t) => t.taskName))] }
}

export function getSuperviseStaffMock(params: {
  page?: number
  pageSize?: number
  asOf?: string
  tab?: PoolTab
  deptName?: string
  salesName?: string
  className?: string
  salesId?: number
  taskNames?: string[]
}) {
  let tasks = manualTasks().filter((t) => matchTab(params.tab, t.tab))
  if (params.deptName) tasks = tasks.filter((t) => t.serviceDept.includes(params.deptName!))
  if (params.salesName) tasks = tasks.filter((t) => t.serviceSales === params.salesName)
  if (params.salesId) tasks = tasks.filter((t) => t.serviceSalesId === params.salesId)
  if (params.className) tasks = tasks.filter((t) => t.className.includes(params.className!))
  if (params.taskNames?.length) {
    tasks = tasks.filter((t) => params.taskNames!.includes(t.taskName))
  }
  const map = new Map<string, SopTaskItem[]>()
  tasks.forEach((t) => {
    const key = `${t.serviceSalesId}__${t.className}`
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(t)
  })
  const rows: SuperviseStaffRow[] = [...map.entries()]
    .map(([key, list]) => {
      const sample = list[0]
      return {
        id: key,
        className: sample.className,
        classCreatedAt: sample.classCreatedAt,
        salesName: sample.serviceSales,
        salesId: sample.serviceSalesId,
        deptName: sample.serviceDept,
        total: buildMetric(list, params.asOf),
        byTask: byTaskStats(list, params.asOf)
      }
    })
    .sort((a, b) => {
      const d = b.classCreatedAt.localeCompare(a.classCreatedAt)
      if (d !== 0) return d
      return b.salesId - a.salesId
    })
  const page = paginate(rows, params.page, params.pageSize)
  return {
    ...page,
    taskNames: [...new Set(tasks.map((t) => t.taskName))]
  }
}

export function getSuperviseTaskListMock(params: {
  page?: number
  pageSize?: number
  taskName?: string
  status?: SopTaskStatus | ''
  deptName?: string
  salesName?: string
}) {
  let list = manualTasks().sort((a, b) => b.startTime.localeCompare(a.startTime))
  if (params.taskName) list = list.filter((t) => t.taskName.includes(params.taskName!))
  if (params.status) list = list.filter((t) => t.status === params.status)
  if (params.deptName) list = list.filter((t) => t.serviceDept.includes(params.deptName!))
  if (params.salesName) list = list.filter((t) => t.serviceSales === params.salesName)
  return paginate(list, params.page, params.pageSize)
}
