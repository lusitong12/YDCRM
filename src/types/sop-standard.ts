/** SOP 标准化：策略、圈选客户、发送批次与明细 */

export type ClassScope = 'all' | 'selected'
export type StrategyStatus = 'draft' | 'published'
export type BatchSource = 'auto' | 'manual'
export type SendResult = 'sent' | 'skipped' | 'failed'
export type MaterialKind = 'text' | 'image' | 'video' | 'file'
export type MaterialSource = 'library' | 'upload'
export type ExcludeMode = 'tag' | 'customer'
export type ScheduleKind = 'daily' | 'weekly' | 'class'
export type ClassPoint = 'before' | 'during' | 'after'
export type SendChannel = 'private' | 'group' | 'moments'
export type AudienceScope = 'class_default' | 'condition'

export interface SopAudience {
  scope: AudienceScope
  intentTiers: string[]
  includeTags: string[]
  /** 空字符串表示不限 */
  installedSoftware: boolean | ''
  repliedCipherDays: number
  continuousLessonsMin: number
  notOrdered: boolean
  customerIds: string[]
}

export interface SopBehaviorExclude {
  disabledCustomer: boolean
  alreadyAttended: boolean
  alreadyHomework: boolean
}

export interface SopMaterial {
  id: string
  name: string
  kind: MaterialKind
  source: MaterialSource
  content: string
}

export interface SopSchedule {
  kind: ScheduleKind
  time: string
  weekdays: number[]
  classPoint: ClassPoint
  offsetMinutes: number
}

export interface SopStrategy {
  id: string
  name: string
  deptName: string
  classScope: ClassScope
  classNames: string[]
  excludeMode: ExcludeMode
  excludeTags: string[]
  excludeCustomerIds: string[]
  channel: SendChannel
  audience: SopAudience
  behaviorExclude: SopBehaviorExclude
  materials: SopMaterial[]
  schedule: SopSchedule
  status: StrategyStatus
  updatedAt: string
}

export interface SopStrategyQuery {
  name: string
  status: '' | StrategyStatus
  page: number
  pageSize: number
}

export interface SopStrategySave {
  id?: string
  name: string
  deptName: string
  classScope: ClassScope
  classNames: string[]
  excludeMode: ExcludeMode
  excludeTags: string[]
  excludeCustomerIds: string[]
  channel: SendChannel
  audience: SopAudience
  behaviorExclude: SopBehaviorExclude
  materials: SopMaterial[]
  schedule: SopSchedule
  status: StrategyStatus
}

export interface CircleCustomer {
  id: string
  name: string
  deptName: string
  className: string
  tags: string[]
  intentTier: string
  installedSoftware: boolean
  repliedCipherDays: number
  continuousLessons: number
  ordered: boolean
  attended: boolean
  homeworkDone: boolean
  disabled: boolean
  salesName: string
  wecomAccount: string
  friend: boolean
  loggedIn: boolean
}

export interface CircleQuery {
  deptName: string
  /** 服务员工，对应客户当前责任销售 */
  staffName?: string
  tag: string
  /** 标签多选；与 tagMode 一起用 */
  tags?: string[]
  tagMode?: TagMatchMode
  className: string
  intentTier: string
  installedSoftware: '' | 'yes' | 'no'
  notOrdered: boolean
  minContinuousLessons: number
  maxCipherDays: number
  attended: '' | 'yes' | 'no'
  reminderKey: string
}

export interface SopBatch {
  id: string
  source: BatchSource
  strategyId: string
  strategyName: string
  circled: number
  sent: number
  missed: number
  failed: number
  operator: string
  createdAt: string
}

export interface SopBatchQuery {
  strategyName: string
  source: '' | BatchSource
  page: number
  pageSize: number
}

export interface SopSendDetail {
  id: string
  batchId: string
  customerName: string
  salesName: string
  wecomAccount: string
  materials: SopMaterial[]
  sendTime: string
  result: SendResult
  reason: string
}

export interface SopBatchDetail {
  batch: SopBatch
  list: SopSendDetail[]
}

export const MATERIAL_LIMIT = 10
export const DEPT_OPTIONS = ['销售一部', '销售二部', '销售三部']
export const STAFF_OPTIONS = ['周宁', '林夏', '赵启', '陈禾', '曹野']
export type TagMatchMode = 'or' | 'and'
export const CLASS_OPTIONS = ['新购社群特训班', '新购社群提升班', '开户跟进班']
export const TAG_OPTIONS = ['负面反馈', '已退课', '高意向', '重复进线']
export const INTENT_TIER_OPTIONS = ['S', 'A', 'B', 'C']
export const SEND_CHANNEL_OPTIONS = [
  { value: 'private' as SendChannel, label: '私聊（句子）' },
  { value: 'group' as SendChannel, label: '群聊' },
  { value: 'moments' as SendChannel, label: '朋友圈' }
]
export const SEND_CHANNEL_LABEL: Record<SendChannel, string> = {
  private: '私聊',
  group: '群聊',
  moments: '朋友圈'
}

export interface SopReminderPreset {
  key: string
  title: string
  desc: string
  query: Partial<CircleQuery>
  materialHint: string
}

export interface SopMomentsTask {
  id: string
  name: string
  wecomAccount: string
  visibleScope: string
  scheduleText: string
  materialSummary: string
  status: 'draft' | 'published'
  updatedAt: string
}

export function emptyAudience(): SopAudience {
  return {
    scope: 'class_default',
    intentTiers: [],
    includeTags: [],
    installedSoftware: '',
    repliedCipherDays: 0,
    continuousLessonsMin: 0,
    notOrdered: false,
    customerIds: []
  }
}

export function emptyBehaviorExclude(): SopBehaviorExclude {
  return { disabledCustomer: true, alreadyAttended: false, alreadyHomework: false }
}
export const WEEKDAY_OPTIONS = [
  { value: 1, label: '周一' },
  { value: 2, label: '周二' },
  { value: 3, label: '周三' },
  { value: 4, label: '周四' },
  { value: 5, label: '周五' },
  { value: 6, label: '周六' },
  { value: 7, label: '周日' }
]
export const CUSTOMER_OPTIONS = [
  { id: 'c1', name: '周航', deptName: '销售一部' },
  { id: 'c2', name: '林晓', deptName: '销售一部' },
  { id: 'c3', name: '赵明', deptName: '销售一部' },
  { id: 'c4', name: '陈宁', deptName: '销售一部' },
  { id: 'c5', name: '曹远', deptName: '销售一部' },
  { id: 'c6', name: '吴清', deptName: '销售二部' },
  { id: 'c7', name: '郑安', deptName: '销售二部' },
  { id: 'c8', name: '孙禾', deptName: '销售三部' }
]

export function emptySchedule(): SopSchedule {
  return { kind: 'daily', time: '09:30', weekdays: [1], classPoint: 'before', offsetMinutes: 10 }
}

export const STRATEGY_STATUS_LABEL: Record<StrategyStatus, string> = {
  draft: '草稿',
  published: '已发布'
}

export const BATCH_SOURCE_LABEL: Record<BatchSource, string> = {
  auto: '策略自动',
  manual: '手动圈选'
}

export const SEND_RESULT_LABEL: Record<SendResult, string> = {
  sent: '已发',
  skipped: '没发',
  failed: '失败'
}

export const MATERIAL_KIND_LABEL: Record<MaterialKind, string> = {
  text: '文本',
  image: '图片',
  video: '视频',
  file: '文件'
}

export const MATERIAL_LIBRARY: SopMaterial[] = [
  {
    id: 'lib1',
    name: '开营欢迎语',
    kind: 'text',
    source: 'library',
    content: '欢迎加入特训班，今晚 19:30 开营，请预留时间。'
  },
  {
    id: 'lib2',
    name: '课程海报',
    kind: 'image',
    source: 'library',
    content: '/sop-materials/course-poster.svg'
  },
  {
    id: 'lib3',
    name: '理念课回放',
    kind: 'video',
    source: 'library',
    content: '/sop-materials/idea-class.webm'
  },
  {
    id: 'lib4',
    name: '产品说明',
    kind: 'file',
    source: 'library',
    content: '/sop-materials/product.pdf'
  },
  {
    id: 'lib5',
    name: '开营提醒',
    kind: 'text',
    source: 'library',
    content: '今晚 19:30 开营，请提前 10 分钟进入直播间。'
  },
  {
    id: 'lib6',
    name: '晚间到课提醒',
    kind: 'text',
    source: 'library',
    content: '课程即将开始，点击链接即可进入教室。'
  },
  {
    id: 'lib7',
    name: '课程安排海报',
    kind: 'image',
    source: 'library',
    content: '/sop-materials/schedule-poster.svg'
  },
  {
    id: 'lib8',
    name: '讲师介绍',
    kind: 'image',
    source: 'library',
    content: '/sop-materials/teacher-intro.svg'
  },
  {
    id: 'lib9',
    name: '特训班回放',
    kind: 'video',
    source: 'library',
    content: '/sop-materials/training-replay.webm'
  },
  {
    id: 'lib10',
    name: '售卖说明会',
    kind: 'video',
    source: 'library',
    content: '/sop-materials/sales-briefing.webm'
  },
  {
    id: 'lib11',
    name: '服务协议',
    kind: 'file',
    source: 'library',
    content: '/sop-materials/service-agreement.pdf'
  },
  {
    id: 'lib12',
    name: '价格说明',
    kind: 'file',
    source: 'library',
    content: '/sop-materials/price-note.pdf'
  }
]

export function scheduleText(schedule: SopSchedule) {
  if (schedule.kind === 'weekly') {
    const days = WEEKDAY_OPTIONS.filter((item) => schedule.weekdays.includes(item.value)).map(
      (item) => item.label
    )
    return `每${days.join('、')} ${schedule.time}`.trim()
  }
  if (schedule.kind === 'class') {
    if (schedule.classPoint === 'during') return '课中'
    const point = schedule.classPoint === 'before' ? '课前' : '课后'
    return `${point} ${schedule.offsetMinutes} 分钟`
  }
  return `每天 ${schedule.time}`.trim()
}

export function scheduleError(schedule: SopSchedule) {
  if (schedule.kind === 'daily' && !schedule.time) return '请选择发送时间'
  if (schedule.kind === 'weekly' && schedule.weekdays.length === 0) return '请选择星期'
  if (schedule.kind === 'weekly' && !schedule.time) return '请选择发送时间'
  if (schedule.kind === 'class' && schedule.classPoint !== 'during' && schedule.offsetMinutes < 1) {
    return '请填写分钟数'
  }
  return ''
}

export function audienceText(audience: SopAudience) {
  if (audience.scope === 'class_default') return '班内全部'
  const parts: string[] = []
  if (audience.intentTiers.length) parts.push(`分层 ${audience.intentTiers.join('/')}`)
  if (audience.includeTags.length) parts.push(`标签 ${audience.includeTags.join('、')}`)
  if (audience.installedSoftware === true) parts.push('安软件')
  if (audience.notOrdered) parts.push('未成单')
  if (audience.continuousLessonsMin > 0) parts.push(`连续看课≥${audience.continuousLessonsMin}`)
  if (audience.repliedCipherDays > 0) parts.push(`${audience.repliedCipherDays}天内回复暗号`)
  return parts.length ? parts.join('；') : '条件圈人'
}

export function excludeText(
  strategy: Pick<SopStrategy, 'excludeMode' | 'excludeTags' | 'excludeCustomerIds'>
) {
  if (strategy.excludeMode === 'tag') {
    return strategy.excludeTags.length ? `标签 ${strategy.excludeTags.join('、')}` : '不排除'
  }
  const names = strategy.excludeCustomerIds.map(
    (id) => CUSTOMER_OPTIONS.find((item) => item.id === id)?.name || id
  )
  return names.length ? `指定 ${names.join('、')}` : '不排除'
}

/** 按添加顺序去重后的素材类型，用于说明一次发送里混了哪些类型 */
export function materialKindText(list: SopMaterial[]) {
  const seen: string[] = []
  list.forEach((item) => {
    const label = MATERIAL_KIND_LABEL[item.kind]
    if (!seen.includes(label)) seen.push(label)
  })
  return seen.join('、')
}

export interface SopBusinessSceneRow {
  code: string
  category: string
  name: string
  purpose: string
  schedule: string
  audience: string
  content: string
  limits: string
  mode: string
}

/** 业务场景清单（与 Word v1.3 第三节总表对齐） */
export const SOP_BUSINESS_SCENE_ROWS: SopBusinessSceneRow[] = [
  {
    code: 'A1',
    category: 'A·按课次',
    name: '课前催到课',
    purpose: '提高首到率',
    schedule: '开课前15分钟',
    audience: '部门+指定班内全部客户',
    content: '文本进链+当节海报',
    limits: '禁用；标签负面反馈/已退课；私聊',
    mode: '自动'
  },
  {
    code: 'A2',
    category: 'A·按课次',
    name: '课中催到课',
    purpose: '捡漏未到课',
    schedule: '课中一次',
    audience: '同策略班范围',
    content: '文本进教室提醒',
    limits: '已到课不发；禁用；到课口径待定',
    mode: '自动'
  },
  {
    code: 'A3',
    category: 'A·按课次',
    name: '课后催作业',
    purpose: '提高作业率',
    schedule: '课后30分钟',
    audience: '同策略班范围',
    content: '作业说明文本+示意可选图',
    limits: '已交作业不发；禁用；负面反馈',
    mode: '自动'
  },
  {
    code: 'A4',
    category: 'A·按课次',
    name: '课中发当堂资料',
    purpose: '同步讲义',
    schedule: '课中',
    audience: '指定班（是否仅到课待确认）',
    content: '文本+文件/PDF',
    limits: '未到课是否发待业务定',
    mode: '自动'
  },
  {
    code: 'A5',
    category: 'A·按课次',
    name: '课后发回放',
    purpose: '补课促回看',
    schedule: '课后10～60分钟',
    audience: '指定班或仅未到课',
    content: '回放链接或视频',
    limits: '已退课；负面反馈',
    mode: '自动'
  },
  {
    code: 'B1',
    category: 'B·按客户',
    name: '开营欢迎',
    purpose: '统一开营',
    schedule: '每天09:30',
    audience: '部门+新开营班',
    content: '欢迎语+海报',
    limits: '负面反馈',
    mode: '自动'
  },
  {
    code: 'B2',
    category: 'B·按客户',
    name: '每周到课提醒',
    purpose: '习惯养成',
    schedule: '每周一三18:00',
    audience: '部门全部班',
    content: '文本或+回放',
    limits: '可点名客户不发',
    mode: '自动'
  },
  {
    code: 'B3',
    category: 'B·按客户',
    name: '安软件未回暗号',
    purpose: '促互动',
    schedule: '每天10:00',
    audience: '安软件且N天未回暗号',
    content: '文本+暗号说明图',
    limits: '负面反馈/已退课/禁用',
    mode: '自动'
  },
  {
    code: 'B4',
    category: 'B·按客户',
    name: '分层售卖S/A',
    purpose: '阶段转化',
    schedule: '每天10点(12点另策略)',
    audience: '指定班+分层S/A+未成单',
    content: '报价/答疑视频文件',
    limits: '已成单；负面反馈',
    mode: '自动'
  },
  {
    code: 'B5',
    category: 'B·按客户',
    name: '连续看课未成单',
    purpose: '转化跟进',
    schedule: '每天10:00',
    audience: '连续看课≥3且未成单',
    content: '售卖说明视频',
    limits: '已成单；负面反馈',
    mode: '自动/人工'
  },
  {
    code: 'B6',
    category: 'B·按客户',
    name: '指定客户补发',
    purpose: '异常补救',
    schedule: '立即',
    audience: '筛选后勾选',
    content: '引用或改策略素材',
    limits: '非好友/未登录/禁用不发',
    mode: '人工'
  },
  {
    code: 'B7',
    category: 'B·按客户',
    name: '重复进线安抚',
    purpose: '降投诉',
    schedule: '业务定',
    audience: '标签重复进线',
    content: '安抚话术不发售卖',
    limits: '与售卖策略互斥待确认',
    mode: '人工'
  },
  {
    code: 'R1',
    category: 'B·业务提醒',
    name: '看课且回复暗号',
    purpose: '及时肯定',
    schedule: 'SLA内',
    audience: '到课+暗号命中',
    content: '感谢+下节预告',
    limits: '禁用；暗号来源待定',
    mode: '人工/定时'
  },
  {
    code: 'R2',
    category: 'B·业务提醒',
    name: '看课未回暗号',
    purpose: '补互动',
    schedule: '当日/次日上午',
    audience: '到课+暗号未回',
    content: '催补暗号',
    limits: '禁用',
    mode: '人工'
  },
  {
    code: 'R3',
    category: 'B·业务提醒',
    name: '未看课高意向安软件',
    purpose: '高价值捡漏',
    schedule: '跟课前或人工',
    audience: '未到课+高意向+安软件',
    content: '催到课链+海报',
    limits: '已到课不发',
    mode: '人工/自动'
  },
  {
    code: 'R4',
    category: 'B·业务提醒',
    name: '连续看课未成单(分层)',
    purpose: '分层及时跟进',
    schedule: '按分层SLA',
    audience: '同B5按S/A/B/C',
    content: '分层不同素材',
    limits: '已成单',
    mode: '人工确认'
  },
  {
    code: 'C1',
    category: 'C·朋友圈',
    name: '售卖种草海报',
    purpose: '私域曝光',
    schedule: '每天10:00',
    audience: '指定账号+班好友可见',
    content: '图文海报',
    limits: '与私聊分开；可见审核',
    mode: '自动待定'
  },
  {
    code: 'C2',
    category: 'C·朋友圈',
    name: '开营造势',
    purpose: '开营预热',
    schedule: '开营前1～3天',
    audience: '指定账号+可见范围',
    content: '图+短文案',
    limits: '账号名单审核',
    mode: '自动待定'
  }
]

/** @deprecated 使用 SOP_BUSINESS_SCENE_ROWS */
export type SopSceneRowTemplate = SopBusinessSceneRow
export const SOP_SCENE_ROW_TEMPLATES = SOP_BUSINESS_SCENE_ROWS

export const SOP_REMINDER_PRESETS: SopReminderPreset[] = [
  {
    key: 'cipher-yes',
    title: '看课且回复暗号',
    desc: '已到课并在时间窗内回复作业暗号，及时肯定并推下一步',
    query: { attended: 'yes', maxCipherDays: 7, reminderKey: 'cipher-yes' },
    materialHint: '感谢 + 下节预告'
  },
  {
    key: 'cipher-no',
    title: '看课未回复暗号',
    desc: '已到课但未回复暗号，优先私聊提醒补暗号',
    query: { attended: 'yes', reminderKey: 'cipher-no' },
    materialHint: '催回复暗号话术'
  },
  {
    key: 'miss-high-install',
    title: '未看课·高意向·安软件',
    desc: '未到课但高意向且已安软件，催到课',
    query: {
      tag: '高意向',
      installedSoftware: 'yes',
      attended: 'no',
      reminderKey: 'miss-high-install'
    },
    materialHint: '催到课链接 + 海报'
  },
  {
    key: 'watch-no-order',
    title: '连续看课未成单',
    desc: '连续看课但未成单，转化跟进',
    query: { minContinuousLessons: 3, notOrdered: true, reminderKey: 'watch-no-order' },
    materialHint: '售卖期报价/答疑'
  }
]
