import type {
  CircleCustomer,
  CircleQuery,
  SopBatch,
  SopBatchDetail,
  SopBatchQuery,
  SopMaterial,
  SopMomentsTask,
  SopSendDetail,
  SopStrategy,
  SopStrategyQuery,
  SopStrategySave
} from '@/types/sop-standard'
import {
  MATERIAL_LIBRARY,
  emptyAudience,
  emptyBehaviorExclude,
  scheduleError,
  type SopSchedule
} from '@/types/sop-standard'

function daily(time: string): SopSchedule {
  return { kind: 'daily', time, weekdays: [], classPoint: 'before', offsetMinutes: 10 }
}

const strategies: SopStrategy[] = [
  {
    id: 'st1',
    name: '新购首日欢迎',
    deptName: '销售一部',
    classScope: 'selected',
    classNames: ['新购社群特训班'],
    excludeMode: 'tag',
    excludeTags: ['负面反馈'],
    excludeCustomerIds: [],
    channel: 'private',
    audience: emptyAudience(),
    behaviorExclude: emptyBehaviorExclude(),
    materials: [MATERIAL_LIBRARY[0], MATERIAL_LIBRARY[1]],
    schedule: daily('09:30'),
    status: 'published',
    updatedAt: '2026-11-19 16:20'
  },
  {
    id: 'st2',
    name: '理念课到课提醒',
    deptName: '销售二部',
    classScope: 'all',
    classNames: [],
    excludeMode: 'customer',
    excludeTags: [],
    excludeCustomerIds: ['c7'],
    channel: 'private',
    audience: emptyAudience(),
    behaviorExclude: { disabledCustomer: true, alreadyAttended: false, alreadyHomework: false },
    materials: [MATERIAL_LIBRARY[2]],
    schedule: {
      kind: 'weekly',
      time: '18:00',
      weekdays: [1, 3],
      classPoint: 'before',
      offsetMinutes: 10
    },
    status: 'published',
    updatedAt: '2026-11-19 11:05'
  },
  {
    id: 'st3',
    name: '课前催到课',
    deptName: '销售一部',
    classScope: 'selected',
    classNames: ['新购社群提升班'],
    excludeMode: 'tag',
    excludeTags: ['负面反馈', '已退课'],
    excludeCustomerIds: [],
    channel: 'private',
    audience: emptyAudience(),
    behaviorExclude: emptyBehaviorExclude(),
    materials: [MATERIAL_LIBRARY[5], MATERIAL_LIBRARY[6]],
    schedule: { kind: 'class', time: '', weekdays: [], classPoint: 'before', offsetMinutes: 15 },
    status: 'published',
    updatedAt: '2026-12-01 10:00'
  },
  {
    id: 'st4',
    name: '课中催到课',
    deptName: '销售一部',
    classScope: 'selected',
    classNames: ['新购社群特训班'],
    excludeMode: 'tag',
    excludeTags: [],
    excludeCustomerIds: [],
    channel: 'private',
    audience: emptyAudience(),
    behaviorExclude: { disabledCustomer: true, alreadyAttended: true, alreadyHomework: false },
    materials: [MATERIAL_LIBRARY[5]],
    schedule: { kind: 'class', time: '', weekdays: [], classPoint: 'during', offsetMinutes: 10 },
    status: 'published',
    updatedAt: '2026-12-01 10:05'
  },
  {
    id: 'st5',
    name: '课后催作业',
    deptName: '销售一部',
    classScope: 'selected',
    classNames: ['新购社群特训班'],
    excludeMode: 'tag',
    excludeTags: [],
    excludeCustomerIds: [],
    channel: 'private',
    audience: emptyAudience(),
    behaviorExclude: { disabledCustomer: true, alreadyAttended: false, alreadyHomework: true },
    materials: [MATERIAL_LIBRARY[0]],
    schedule: { kind: 'class', time: '', weekdays: [], classPoint: 'after', offsetMinutes: 30 },
    status: 'published',
    updatedAt: '2026-12-01 10:08'
  },
  {
    id: 'st6',
    name: '连续看课未成单',
    deptName: '销售一部',
    classScope: 'all',
    classNames: [],
    excludeMode: 'tag',
    excludeTags: ['负面反馈'],
    excludeCustomerIds: [],
    channel: 'private',
    audience: {
      ...emptyAudience(),
      scope: 'condition',
      continuousLessonsMin: 3,
      notOrdered: true,
      intentTiers: ['A', 'B']
    },
    behaviorExclude: emptyBehaviorExclude(),
    materials: [MATERIAL_LIBRARY[9]],
    schedule: daily('10:00'),
    status: 'published',
    updatedAt: '2026-12-01 10:12'
  }
]

const customers: CircleCustomer[] = [
  row(
    'c1',
    '周航',
    '销售一部',
    '新购社群特训班',
    [],
    'S',
    true,
    3,
    4,
    true,
    true,
    true,
    false,
    '周宁',
    true,
    true
  ),
  row(
    'c2',
    '林晓',
    '销售一部',
    '新购社群特训班',
    [],
    'A',
    true,
    0,
    5,
    false,
    true,
    false,
    false,
    '林夏',
    true,
    true
  ),
  row(
    'c3',
    '赵明',
    '销售一部',
    '新购社群特训班',
    [],
    'B',
    false,
    0,
    1,
    false,
    false,
    false,
    false,
    '赵启',
    false,
    true
  ),
  row(
    'c4',
    '陈宁',
    '销售一部',
    '新购社群提升班',
    ['重复进线'],
    'B',
    true,
    0,
    3,
    false,
    true,
    true,
    false,
    '陈禾',
    true,
    false
  ),
  row(
    'c5',
    '曹远',
    '销售一部',
    '新购社群提升班',
    ['负面反馈'],
    'C',
    false,
    0,
    0,
    false,
    false,
    false,
    true,
    '曹野',
    true,
    true
  ),
  row(
    'c6',
    '吴清',
    '销售二部',
    '开户跟进班',
    [],
    'A',
    true,
    2,
    2,
    true,
    true,
    true,
    false,
    '周宁',
    true,
    true
  ),
  row(
    'c7',
    '郑安',
    '销售二部',
    '新购社群特训班',
    ['已退课'],
    'C',
    false,
    0,
    0,
    false,
    false,
    false,
    false,
    '林夏',
    true,
    true
  ),
  row(
    'c8',
    '孙禾',
    '销售三部',
    '开户跟进班',
    ['高意向'],
    'S',
    true,
    0,
    0,
    false,
    false,
    false,
    false,
    '赵启',
    true,
    true
  )
]

const momentsTasks: SopMomentsTask[] = [
  {
    id: 'mt1',
    name: '售卖期种草海报',
    wecomAccount: '周宁-企微',
    visibleScope: '指定班客户 · 新购社群提升班',
    scheduleText: '每天 10:00',
    materialSummary: '图片 · 课程安排海报',
    status: 'published',
    updatedAt: '2026-12-01 09:00'
  }
]

const details: SopSendDetail[] = []
const batches: SopBatch[] = []
let strategySeq = 6
let momentsSeq = 1
let batchSeq = 0

seedAutoBatch()

function row(
  id: string,
  name: string,
  deptName: string,
  className: string,
  tags: string[],
  intentTier: string,
  installedSoftware: boolean,
  repliedCipherDays: number,
  continuousLessons: number,
  ordered: boolean,
  attended: boolean,
  homeworkDone: boolean,
  disabled: boolean,
  salesName: string,
  friend: boolean,
  loggedIn: boolean
): CircleCustomer {
  return {
    id,
    name,
    deptName,
    className,
    tags,
    intentTier,
    installedSoftware,
    repliedCipherDays,
    continuousLessons,
    ordered,
    attended,
    homeworkDone,
    disabled,
    salesName,
    wecomAccount: `${salesName}-企微`,
    friend,
    loggedIn
  }
}

function seedAutoBatch() {
  const strategy = strategies[0]
  const matched = customers.filter((item) => matchStrategy(strategy, item))
  pushBatch(strategy, matched, 'auto', '系统', '2026-11-19 09:30')
}

function matchStrategy(strategy: SopStrategy, customer: CircleCustomer) {
  if (customer.deptName !== strategy.deptName) return false
  if (strategy.classScope !== 'all' && !strategy.classNames.includes(customer.className))
    return false
  return matchAudience(strategy, customer)
}

function matchAudience(strategy: SopStrategy, customer: CircleCustomer) {
  const rule = strategy.audience
  if (rule.scope === 'class_default') return true
  if (rule.customerIds.length && !rule.customerIds.includes(customer.id)) return false
  if (rule.intentTiers.length && !rule.intentTiers.includes(customer.intentTier)) return false
  if (rule.includeTags.length && !rule.includeTags.some((tag) => customer.tags.includes(tag)))
    return false
  if (rule.installedSoftware === true && !customer.installedSoftware) return false
  if (rule.installedSoftware === false && customer.installedSoftware) return false
  if (rule.notOrdered && customer.ordered) return false
  if (rule.continuousLessonsMin > 0 && customer.continuousLessons < rule.continuousLessonsMin) {
    return false
  }
  if (rule.repliedCipherDays > 0 && customer.repliedCipherDays > rule.repliedCipherDays)
    return false
  return true
}

function excludeReason(strategy: SopStrategy, customer: CircleCustomer) {
  const behavior = strategy.behaviorExclude
  if (behavior.disabledCustomer && customer.disabled) return '已禁用客户'
  if (behavior.alreadyAttended && customer.attended) return '已到课不发'
  if (behavior.alreadyHomework && customer.homeworkDone) return '已交作业不发'
  if (strategy.excludeMode === 'tag') {
    const hit = customer.tags.filter((tag) => strategy.excludeTags.includes(tag))
    if (hit.length) return `排除标签：${hit.join('、')}`
  }
  if (strategy.excludeMode === 'customer' && strategy.excludeCustomerIds.includes(customer.id)) {
    return '指定排除'
  }
  return ''
}

function judge(
  strategy: SopStrategy,
  customer: CircleCustomer
): { result: SopSendDetail['result']; reason: string } {
  const excluded = excludeReason(strategy, customer)
  if (excluded) return { result: 'skipped', reason: excluded }
  if (!customer.friend) return { result: 'skipped', reason: '非好友' }
  if (!customer.loggedIn) return { result: 'skipped', reason: '未登录句子' }
  if (customer.id === 'c2') return { result: 'failed', reason: '接收人账号错误' }
  return { result: 'sent', reason: '' }
}

function pushBatch(
  strategy: SopStrategy,
  list: CircleCustomer[],
  source: SopBatch['source'],
  operator: string,
  createdAt: string,
  materials: SopMaterial[] = strategy.materials
) {
  batchSeq += 1
  const batchId = `b${batchSeq}`
  const rows = list.map((customer, index) => {
    const judged = judge(strategy, customer)
    return {
      id: `${batchId}-${index + 1}`,
      batchId,
      customerName: customer.name,
      salesName: customer.salesName,
      wecomAccount: customer.wecomAccount,
      materials: materials.map((item) => ({ ...item })),
      sendTime: judged.result === 'sent' || judged.result === 'failed' ? createdAt : '',
      result: judged.result,
      reason: judged.reason
    }
  })
  details.push(...rows)
  const sent = rows.filter((item) => item.result === 'sent').length
  const failed = rows.filter((item) => item.result === 'failed').length
  const missed = rows.filter((item) => item.result === 'skipped').length
  batches.unshift({
    id: batchId,
    source,
    strategyId: strategy.id,
    strategyName: strategy.name,
    circled: rows.length,
    sent,
    missed,
    failed,
    operator,
    createdAt
  })
  return batches[0]
}

function pageOf<T>(list: T[], page: number, pageSize: number) {
  const start = (page - 1) * pageSize
  return { list: list.slice(start, start + pageSize), total: list.length }
}

/** 策略列表。GET /new-workbench/sop-standard/strategies */
export function fetchStrategiesMock(query: SopStrategyQuery) {
  let list = strategies.slice()
  if (query.name) list = list.filter((item) => item.name.includes(query.name))
  if (query.status) list = list.filter((item) => item.status === query.status)
  list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  return pageOf(list, query.page, query.pageSize)
}

/** 保存策略。POST /new-workbench/sop-standard/strategy/save */
export function saveStrategyMock(payload: SopStrategySave) {
  if (!payload.name.trim()) throw new Error('请填写策略名称')
  if (payload.classScope === 'selected' && payload.classNames.length === 0) {
    throw new Error('请选择班')
  }
  if (payload.materials.length === 0) throw new Error('请引用或上传素材')
  if (payload.materials.length > 10) throw new Error('一次最多 10 条素材')
  const timeError = scheduleError(payload.schedule)
  if (timeError) throw new Error(timeError)
  const duplicated = strategies.some(
    (item) => item.name === payload.name.trim() && item.id !== payload.id
  )
  if (duplicated) throw new Error('策略名称已存在')
  const now = '2026-11-20 09:10'
  if (payload.id) {
    const target = strategies.find((item) => item.id === payload.id)
    if (!target) throw new Error('策略不存在')
    Object.assign(target, {
      ...payload,
      name: payload.name.trim(),
      excludeTags: [...payload.excludeTags],
      excludeCustomerIds: [...payload.excludeCustomerIds],
      audience: {
        ...payload.audience,
        intentTiers: [...payload.audience.intentTiers],
        includeTags: [...payload.audience.includeTags],
        customerIds: [...payload.audience.customerIds]
      },
      behaviorExclude: { ...payload.behaviorExclude },
      materials: payload.materials.map((item) => ({ ...item })),
      schedule: { ...payload.schedule, weekdays: [...payload.schedule.weekdays] },
      updatedAt: now
    })
    return target
  }
  const created: SopStrategy = {
    ...payload,
    id: `st${++strategySeq}`,
    name: payload.name.trim(),
    excludeTags: [...payload.excludeTags],
    excludeCustomerIds: [...payload.excludeCustomerIds],
    audience: {
      ...payload.audience,
      intentTiers: [...payload.audience.intentTiers],
      includeTags: [...payload.audience.includeTags],
      customerIds: [...payload.audience.customerIds]
    },
    behaviorExclude: { ...payload.behaviorExclude },
    materials: payload.materials.map((item) => ({ ...item })),
    schedule: { ...payload.schedule, weekdays: [...payload.schedule.weekdays] },
    updatedAt: now
  }
  strategies.unshift(created)
  return created
}

/** 删除策略。POST /new-workbench/sop-standard/strategy/delete */
export function deleteStrategyMock(id: string) {
  const index = strategies.findIndex((item) => item.id === id)
  if (index < 0) throw new Error('策略不存在')
  strategies.splice(index, 1)
}

/** 发布或撤回。POST /new-workbench/sop-standard/strategy/status */
export function setStrategyStatusMock(id: string, status: SopStrategy['status']) {
  const target = strategies.find((item) => item.id === id)
  if (!target) throw new Error('策略不存在')
  target.status = status
  target.updatedAt = '2026-11-20 09:12'
  return target
}

/** 按已发布策略模拟到点发送。POST /new-workbench/sop-standard/strategy/simulate */
export function simulateSendMock(id: string) {
  const strategy = strategies.find((item) => item.id === id)
  if (!strategy) throw new Error('策略不存在')
  if (strategy.status !== 'published') throw new Error('请先发布策略')
  const matched = customers.filter((item) => matchStrategy(strategy, item))
  if (matched.length === 0) throw new Error('当前范围没有可圈选客户')
  return pushBatch(strategy, matched, 'auto', '系统', '2026-11-20 09:30')
}

/** 可圈选客户。GET /new-workbench/sop-standard/customers */
export function fetchCircleCustomersMock(query: CircleQuery) {
  return customers.filter((item) => {
    if (query.deptName && item.deptName !== query.deptName) return false
    if (query.staffName && item.salesName !== query.staffName) return false
    const tags = query.tags?.length ? query.tags : query.tag ? [query.tag] : []
    if (tags.length) {
      const match =
        query.tagMode === 'and'
          ? tags.every((tag) => item.tags.includes(tag))
          : tags.some((tag) => item.tags.includes(tag))
      if (!match) return false
    }
    if (query.className && item.className !== query.className) return false
    if (query.intentTier && item.intentTier !== query.intentTier) return false
    if (query.installedSoftware === 'yes' && !item.installedSoftware) return false
    if (query.installedSoftware === 'no' && item.installedSoftware) return false
    if (query.notOrdered && item.ordered) return false
    if (query.minContinuousLessons > 0 && item.continuousLessons < query.minContinuousLessons) {
      return false
    }
    if (query.maxCipherDays > 0 && item.repliedCipherDays > query.maxCipherDays) return false
    if (query.attended === 'yes' && !item.attended) return false
    if (query.attended === 'no' && item.attended) return false
    if (query.reminderKey === 'cipher-yes' && (!item.attended || item.repliedCipherDays === 0)) {
      return false
    }
    if (query.reminderKey === 'cipher-no' && (!item.attended || item.repliedCipherDays > 0)) {
      return false
    }
    return true
  })
}

/** 朋友圈任务。GET /new-workbench/sop-standard/moments */
export function fetchMomentsTasksMock(query: { name: string; status: '' | 'draft' | 'published' }) {
  let list = momentsTasks.slice()
  if (query.name) list = list.filter((item) => item.name.includes(query.name))
  if (query.status) list = list.filter((item) => item.status === query.status)
  return list
}

/** 保存朋友圈任务。POST /new-workbench/sop-standard/moments/save */
export function saveMomentsTaskMock(
  payload: Omit<SopMomentsTask, 'id' | 'updatedAt'> & { id?: string }
) {
  const now = '2026-12-01 11:00'
  if (payload.id) {
    const target = momentsTasks.find((item) => item.id === payload.id)
    if (!target) throw new Error('任务不存在')
    Object.assign(target, { ...payload, updatedAt: now })
    return target
  }
  const created: SopMomentsTask = {
    ...payload,
    id: `mt${++momentsSeq}`,
    updatedAt: now
  }
  momentsTasks.unshift(created)
  return created
}

/** 手动圈选发送。POST /new-workbench/sop-standard/manual-send */
export function manualSendMock(
  strategyId: string,
  customerIds: string[],
  materials: SopMaterial[]
) {
  const strategy = strategies.find((item) => item.id === strategyId)
  if (!strategy) throw new Error('请选择策略')
  if (strategy.status !== 'published') throw new Error('请选择已发布策略')
  if (materials.length === 0) throw new Error('请引用或上传素材')
  if (materials.length > 10) throw new Error('一次最多 10 条素材')
  const picked = customers.filter((item) => customerIds.includes(item.id))
  if (picked.length === 0) throw new Error('请选择客户')
  return pushBatch(strategy, picked, 'manual', '管理员', '2026-11-20 09:40', materials)
}

/** 发送批次。GET /new-workbench/sop-standard/batches */
export function fetchBatchesMock(query: SopBatchQuery) {
  let list = batches.slice()
  if (query.strategyName) {
    list = list.filter((item) => item.strategyName.includes(query.strategyName))
  }
  if (query.source) list = list.filter((item) => item.source === query.source)
  return pageOf(list, query.page, query.pageSize)
}

/** 批次明细。GET /new-workbench/sop-standard/batches/:id */
export function fetchBatchDetailMock(id: string): SopBatchDetail {
  const batch = batches.find((item) => item.id === id)
  if (!batch) throw new Error('批次不存在')
  return { batch, list: details.filter((item) => item.batchId === id) }
}

/** 已发布策略，供圈选时选用素材 */
export function fetchPublishedStrategiesMock() {
  return strategies.filter((item) => item.status === 'published')
}
