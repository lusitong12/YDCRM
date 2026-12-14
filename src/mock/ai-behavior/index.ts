/**
 * AI 行为捕捉 Mock
 */

import type {
  AiBehaviorItem,
  AiBehaviorLogItem,
  BehaviorDataSource,
  CaptureSetting,
  CaptureType,
  PageResult
} from '@/types/ai-behavior'
import { findPresetByCode } from '@/constants/ai-behavior-presets'
import { needDept } from '@/types/ai-behavior'
import { bizDeptOptions } from '@/mock/sales-intent/store'

let nextBehaviorId = 4

let captureSetting: CaptureSetting = {
  intervalMinutes: 30,
  lookbackCount: 20
}

let behaviorList: AiBehaviorItem[] = [
  {
    id: 1,
    action: '表达认可',
    dataSources: ['wecom_private', 'wecom_group'],
    deptIds: ['d2'],
    deptNames: ['营销服务中心-销售服务部'],
    captureType: 'semantic',
    behaviorOrigin: 'preset',
    presetCode: 'positive',
    semanticDef: '判断客户是否正向认可讲得好、有道理、学到东西。',
    keywords: [],
    status: 'enabled',
    referenced: true,
    createTime: '2026-07-01 10:00:00',
    updateBy: '管理员',
    updateTime: '2026-07-20 11:00:00'
  },
  {
    id: 2,
    action: '约课意向',
    dataSources: ['wecom_private'],
    deptIds: ['d3'],
    deptNames: ['营销服务中心-销售服务部-销售一部'],
    captureType: 'keyword',
    behaviorOrigin: 'keyword',
    semanticDef: '',
    keywords: ['约课', '想上课', '报名'],
    status: 'enabled',
    referenced: false,
    createTime: '2026-07-05 14:20:00',
    updateBy: '运营小李',
    updateTime: '2026-07-18 09:10:00'
  },
  {
    id: 3,
    action: '直播互动',
    dataSources: ['live_room'],
    deptIds: [],
    deptNames: [],
    captureType: 'semantic',
    behaviorOrigin: 'custom',
    semanticDef:
      '【角色】销售对话分析\n【场景】直播间文字互动\n【满足】客户主动提问、抢答、表达报名或学习意愿。',
    keywords: [],
    status: 'disabled',
    referenced: false,
    createTime: '2026-07-10 16:00:00',
    updateBy: '管理员',
    updateTime: '2026-07-22 15:30:00'
  }
]

const logList: AiBehaviorLogItem[] = [
  {
    id: 1,
    customerName: '张三',
    phoneMasked: '138****1001',
    nickname: '小张',
    remarkName: '张总-A类',
    captureTime: '2026-08-11 09:15:22',
    captureType: 'semantic',
    action: '表达认可',
    behaviorDef: '客户对课程内容、老师或产品方案表示认同、赞赏或愿意继续学习的正向反馈。',
    captureContent: '老师讲得太好了，我完全认同这个思路。后面我会按这个方法练习，有问题再找您。',
    hitKeywords: [],
    contentPrefix: 'private',
    salesOwner: '张销售'
  },
  {
    id: 2,
    customerName: '李四',
    phoneMasked: '139****2002',
    nickname: '李四儿',
    remarkName: '',
    captureTime: '2026-08-11 10:02:11',
    captureType: 'keyword',
    action: '约课意向',
    behaviorDef: '约课|想上课|报名',
    captureContent: '我想约课，这周末有空，帮我看看哪节合适。',
    hitKeywords: ['约课'],
    contentPrefix: 'group',
    groupName: '销售一部客户群',
    salesOwner: '李销售'
  },
  {
    id: 3,
    customerName: '王五',
    phoneMasked: '137****3003',
    nickname: '王五哥',
    remarkName: '王五-直播',
    captureTime: '2026-08-11 11:20:00',
    captureType: 'semantic',
    action: '直播互动',
    behaviorDef: '直播间内客户主动提问、互动或表达学习意愿的语义内容。',
    captureContent: '老师，量化理念这块能再展开讲讲吗？我对高精尖部分特别感兴趣。另外作业怎么交？',
    hitKeywords: [],
    contentPrefix: 'live_xiaoe',
    salesOwner: '王客服'
  },
  {
    id: 4,
    customerName: '赵六',
    phoneMasked: '136****4004',
    nickname: '六六',
    remarkName: '赵六',
    captureTime: '2026-08-10 16:45:33',
    captureType: 'keyword',
    action: '约课意向',
    behaviorDef: '约课|想上课|报名',
    captureContent: '我想上课，也想报名体验课，麻烦发一下链接。',
    hitKeywords: ['想上课', '报名'],
    contentPrefix: 'private',
    salesOwner: '张销售'
  },
  {
    id: 5,
    customerName: '陈七',
    phoneMasked: '135****5005',
    nickname: '陈七',
    remarkName: '',
    captureTime: '2026-08-10 20:08:09',
    captureType: 'semantic',
    action: '表达认可',
    behaviorDef: '客户对课程内容、老师或产品方案表示认同、赞赏或愿意继续学习的正向反馈。',
    captureContent: '听完今晚的分享，我确实更认可你们的方法了。明天继续跟进学习。',
    hitKeywords: [],
    contentPrefix: 'live_huoshan',
    salesOwner: '李销售'
  }
]

function nowText() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

function paginate<T>(list: T[], page = 1, pageSize = 20): PageResult<T> {
  const p = Number(page) || 1
  const size = Number(pageSize) || 20
  const start = (p - 1) * size
  return { list: list.slice(start, start + size), total: list.length }
}

function resolveDeptNames(ids: string[]) {
  return ids.map((id) => bizDeptOptions.find((d) => d.id === id)?.name || id)
}

function validateBehavior(
  payload: Partial<AiBehaviorItem> & {
    action: string
    dataSources: BehaviorDataSource[]
    captureType: CaptureType
  },
  excludeId = 0
) {
  const action = payload.action?.trim()
  if (!action) throw new Error('请填写行为动作')
  if (action.length > 10) throw new Error('行为动作最多10个字')
  if (behaviorList.some((i) => i.action === action && i.id !== excludeId)) {
    throw new Error('该行为动作已存在')
  }
  if (!payload.dataSources?.length) throw new Error('请选择数据源')
  const allowedSources: BehaviorDataSource[] = ['wecom_private', 'wecom_group', 'live_room']
  if (payload.dataSources.some((s) => !allowedSources.includes(s))) {
    throw new Error('数据源不合法')
  }
  if (needDept(payload.dataSources) && !payload.deptIds?.length) {
    throw new Error('企微私聊/群聊须选择部门')
  }
  if (!payload.captureType) throw new Error('请选择捕捉类型')
  if (payload.captureType !== 'semantic' && payload.captureType !== 'keyword') {
    throw new Error('捕捉类型不合法')
  }
  if (payload.captureType === 'semantic') {
    const def = (payload.semanticDef || '').trim()
    if (!def) throw new Error('请填写语义定义')
    if (def.length > 5000) throw new Error('语义定义最多5000字')
  } else {
    const kws = (payload.keywords || []).map((k) => k.trim()).filter(Boolean)
    if (!kws.length) throw new Error('请填写关键词')
    if (kws.length > 50) throw new Error('关键词最多50个')
    if (kws.some((k) => k.length > 50)) throw new Error('单个关键词最多50字')
  }
}

/** 行为配置列表 */
export function getAiBehaviorListMock(params: {
  page?: number
  pageSize?: number
  action?: string
  status?: 'enabled' | 'disabled' | ''
}) {
  let list = [...behaviorList].sort((a, b) => (a.createTime < b.createTime ? 1 : -1))
  if (params.action) list = list.filter((i) => i.action.includes(params.action!.trim()))
  if (params.status) list = list.filter((i) => i.status === params.status)
  return paginate(list, params.page, params.pageSize)
}

/** AI 润色行为描述（Mock） */
export function polishAiBehaviorDescMock(raw: string) {
  const text = raw.trim()
  if (!text) throw new Error('描述不能为空')
  const polished = [
    '【角色】你是销售对话语义分析专家。',
    '【任务】判断客户发言是否命中以下行为。',
    '【场景】企微/群聊/直播等销售触点。',
    `【用户原意】${text}`,
    '【输出】仅返回 matched / unmatched。'
  ].join('\n')
  return { text: polished }
}

/** 保存行为配置 */
export function saveAiBehaviorMock(
  payload: Partial<AiBehaviorItem> & {
    action: string
    dataSources: BehaviorDataSource[]
    captureType: CaptureType
  }
) {
  validateBehavior(payload, payload.id || 0)
  const sources = [...payload.dataSources]
  const need = needDept(sources)
  const deptIds = need ? [...(payload.deptIds || [])] : []
  const deptNames = resolveDeptNames(deptIds)
  const keywords =
    payload.captureType === 'keyword'
      ? (payload.keywords || []).map((k) => k.trim()).filter(Boolean)
      : []
  const semanticDef = payload.captureType === 'semantic' ? (payload.semanticDef || '').trim() : ''
  const t = nowText()

  const origin = payload.behaviorOrigin || (payload.captureType === 'keyword' ? 'keyword' : 'custom')

  if (payload.id) {
    const item = behaviorList.find((i) => i.id === payload.id)
    if (!item) throw new Error('行为不存在')
    if (item.behaviorOrigin === 'preset') throw new Error('预设行为不可编辑')
    Object.assign(item, {
      action: payload.action.trim(),
      dataSources: sources,
      deptIds,
      deptNames,
      captureType: payload.captureType,
      behaviorOrigin: origin,
      semanticDef,
      keywords,
      status: payload.status || item.status,
      updateBy: '当前用户',
      updateTime: t
    })
    return item
  }

  if (origin === 'preset') {
    const code = payload.presetCode
    if (!code) throw new Error('请选择预设行为')
    const preset = findPresetByCode(code)
    if (!preset) throw new Error('预设行为不存在')
    if (behaviorList.some((i) => i.behaviorOrigin === 'preset' && i.presetCode === code)) {
      throw new Error('该预设行为已启用，请勿重复新增')
    }
  }

  const item: AiBehaviorItem = {
    id: nextBehaviorId++,
    action: payload.action.trim(),
    dataSources: sources,
    deptIds,
    deptNames,
    captureType: payload.captureType,
    behaviorOrigin: origin,
    presetCode: origin === 'preset' ? payload.presetCode : undefined,
    semanticDef,
    keywords,
    status: payload.status || 'enabled',
    referenced: false,
    createTime: t,
    updateBy: '当前用户',
    updateTime: t
  }
  behaviorList.unshift(item)
  return item
}

/** 删除行为配置 */
export function deleteAiBehaviorMock(id: number) {
  const item = behaviorList.find((i) => i.id === id)
  if (!item) throw new Error('行为不存在')
  if (item.behaviorOrigin === 'preset') throw new Error('预设行为不可删除')
  if (item.referenced) throw new Error('该行为已被引用，不可删除')
  behaviorList = behaviorList.filter((i) => i.id !== id)
  return { success: true }
}

/** 获取捕捉设置 */
export function getCaptureSettingMock() {
  return { ...captureSetting }
}

/** 保存捕捉设置 */
export function saveCaptureSettingMock(payload: CaptureSetting) {
  if (
    payload.intervalMinutes == null ||
    payload.intervalMinutes < 0 ||
    payload.intervalMinutes > 10000
  ) {
    throw new Error('区间截取须在 0～10000 分钟')
  }
  if (payload.lookbackCount == null || payload.lookbackCount < 0 || payload.lookbackCount > 1000) {
    throw new Error('上追条数须在 0～1000')
  }
  captureSetting = {
    intervalMinutes: Math.floor(payload.intervalMinutes),
    lookbackCount: Math.floor(payload.lookbackCount)
  }
  return { ...captureSetting }
}

/** 行为日志列表 */
export function getAiBehaviorLogListMock(params: {
  page?: number
  pageSize?: number
  action?: string
  customerName?: string
  captureType?: CaptureType | ''
  dateFrom?: string
  dateTo?: string
}) {
  let list = [...logList].sort((a, b) => (a.captureTime < b.captureTime ? 1 : -1))
  if (params.action) list = list.filter((i) => i.action.includes(params.action!.trim()))
  if (params.customerName) {
    const q = params.customerName.trim()
    list = list.filter((i) => i.customerName.includes(q) || i.nickname.includes(q))
  }
  if (params.captureType) list = list.filter((i) => i.captureType === params.captureType)
  if (params.dateFrom) list = list.filter((i) => i.captureTime >= params.dateFrom!)
  if (params.dateTo) list = list.filter((i) => i.captureTime <= `${params.dateTo} 23:59:59`)
  return paginate(list, params.page, params.pageSize)
}
