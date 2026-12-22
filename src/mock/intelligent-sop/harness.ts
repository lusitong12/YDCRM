import type {
  HarnessCallbackLogRow,
  HarnessCallbackPayload,
  HarnessCallbackResult,
  HarnessChatTurn,
  HarnessDraftSession,
  HarnessMaterialKind,
  HarnessPendingFill,
  HarnessSkillItem
} from '@/types/intelligent-sop-harness'
import { HARNESS_MOCK_USER } from '@/constants/intelligent-sop-harness'

export { HARNESS_MOCK_USER }

/** Skill 两层结构：平台合规层（CRM 出，不可覆盖）+ 个人层（中台按 userId 存储） */
export const HARNESS_SKILLS: HarnessSkillItem[] = [
  {
    id: 'skill-plat-1',
    layer: 'platform',
    name: '投资者适当性与风险提示',
    desc: '所有对外内容必须保留风险提示，禁止收益承诺、抄底暗示、保本表述。',
    owner: '平台',
    overridable: false,
    effect: '强制后置'
  },
  {
    id: 'skill-plat-2',
    layer: 'platform',
    name: 'AIGC 内容标识',
    desc: 'AI 生成的图片素材统一打 AIGC 标识，导出与直触客户时不得去除。',
    owner: '平台',
    overridable: false,
    effect: '强制后置'
  },
  {
    id: 'skill-plat-3',
    layer: 'platform',
    name: '敏感词与违禁表述',
    desc: '命中黄暴、赌毒、荐股等敏感词的表达一律拦截或替换。',
    owner: '平台',
    overridable: false,
    effect: '强制后置'
  },
  {
    id: 'skill-pers-1',
    layer: 'personal',
    name: '写作调性',
    desc: '偏口语化、亲和，句子短，多用「咱们」；结尾带一句行动号召。',
    owner: '李敏',
    overridable: true,
    effect: '服务端按 userId 存储'
  },
  {
    id: 'skill-pers-2',
    layer: 'personal',
    name: '常用话术',
    desc: '开盘前提醒、盘中异动、收盘复盘三套惯用开场。',
    owner: '李敏',
    overridable: true,
    effect: '服务端按 userId 存储'
  },
  {
    id: 'skill-pers-3',
    layer: 'personal',
    name: '惯用参考图风格',
    desc: '深色底、金色主色、K 线元素弱化，留出右下角品牌位。',
    owner: '李敏',
    overridable: true,
    effect: '服务端按 userId 存储'
  }
]

/**
 * 草稿会话（中台服务端按 userId 隔离存储）
 * 原型预置一条「上次未完成的会话」，用于演示「关掉对话框再进来内容还在」。
 */
const HARNESS_DRAFT_SESSIONS: HarnessDraftSession[] = [
  {
    draftSessionId: 'ds-20261217-0001',
    userId: HARNESS_MOCK_USER.userId,
    userName: HARNESS_MOCK_USER.userName,
    kind: 'text',
    title: '震荡行情下的持仓安抚话术',
    restored: true,
    updatedAt: '2026-12-17 09:42',
    turns: [
      {
        id: 't-1',
        role: 'user',
        text: '客户昨天买在高点，今天回调有点慌，想要一段安抚的话，别太官方。',
        at: '09:35'
      },
      {
        id: 't-2',
        role: 'assistant',
        text: '给你两版，第一版偏共情，第二版偏理性。确认用哪版我再按你的写作调性收一遍。',
        at: '09:36',
        candidates: [
          {
            id: 'c-1',
            kind: 'text',
            content:
              '【标题】回调不是判断对错的标准\n【正文】咱们先别盯着今天的绿看。买在相对高位是很常见的事，短期波动本来就不会只朝一个方向走。真正要问的是：当时看好的逻辑还在不在？在，就按计划拿；不在，才谈调整。\n【合规提示】以上内容仅为投资者教育，不构成任何投资建议。'
          },
          {
            id: 'c-2',
            kind: 'text',
            content:
              '【标题】把注意力从价格挪回逻辑\n【正文】价格短期会骗人，逻辑不会。您可以对照当初的三个买入理由逐条过一遍，如果理由没变，波动就不构成操作依据。\n【合规提示】以上内容仅为投资者教育，不构成任何投资建议。'
          }
        ]
      },
      {
        id: 't-3',
        role: 'user',
        text: '用第一版，再把「咱们先别盯着今天的绿看」改得再自然一点。',
        at: '09:40'
      },
      {
        id: 't-4',
        role: 'assistant',
        text: '改好了，见下方候选结果。确认后回填到新增素材表单里，你再看一眼没问题才入库。',
        at: '09:42',
        candidates: [
          {
            id: 'c-3',
            kind: 'text',
            content:
              '【标题】回调不是判断对错的标准\n【正文】今天这一下确实让人心里不踏实，但买在相对高位本来就很常见。短期波动不会只朝一个方向走，真正要问的是：当时看好的逻辑还在不在？在，就按计划拿；不在，才谈调整。\n【合规提示】以上内容仅为投资者教育，不构成任何投资建议。'
          }
        ]
      }
    ]
  }
]

/** 草稿会话存储（内存 Mock，模拟中台服务端） */
export const harnessDraftSessions: HarnessDraftSession[] = [...HARNESS_DRAFT_SESSIONS]

/** 回调日志（含一条幂等命中示例，便于演示 DUPLICATE 语义） */
export const harnessCallbackLogs: HarnessCallbackLogRow[] = [
  {
    id: 'log-1',
    callbackId: 'cb_20261217_000318',
    kind: 'text',
    action: 'created',
    code: 'SUCCESS',
    materialId: 'm-text-1',
    operatorUserId: 'YZ100238',
    draftSessionId: 'ds-20261217-0001',
    at: '2026-12-17 09:44',
    note: '首次回调，落库成功'
  },
  {
    id: 'log-2',
    callbackId: 'cb_20261217_000318',
    kind: 'text',
    action: 'duplicated',
    code: 'DUPLICATE',
    materialId: 'm-text-1',
    operatorUserId: 'YZ100238',
    draftSessionId: 'ds-20261217-0001',
    at: '2026-12-17 09:44',
    note: '中台超时重发，命中幂等键，未重复落库'
  },
  {
    id: 'log-3',
    callbackId: 'cb_20261217_000322',
    kind: 'image',
    action: 'failed',
    code: 'IMAGE_GEN_FAILED',
    operatorUserId: 'YZ100238',
    draftSessionId: 'ds-20261217-0005',
    at: '2026-12-17 10:12',
    note: '出图失败，提示员工重试'
  }
]

/* ------------------------------------------------------------------ *
 * 以下为原型侧操作（模拟中台 / CRM 各自的服务端行为）
 * ------------------------------------------------------------------ */

/** 回调函数只写入本表（模拟 CRM 侧待确认单表） */
export const harnessPendingFills: HarnessPendingFill[] = []

let callbackSeq = 330

/** 生成一个中台侧幂等唯一键（真实场景由中台生成并保证全局唯一） */
function nextCallbackId() {
  callbackSeq += 1
  return `cb_20261217_${String(callbackSeq).padStart(6, '0')}`
}

function nextSessionId() {
  return `ds-20261217-${String(harnessDraftSessions.length + 1).padStart(4, '0')}`
}

/** 取当前员工的会话列表（中台服务端按 userId 隔离） */
export function fetchHarnessDraftSessionsMock(userId: string) {
  return harnessDraftSessions.filter((s) => s.userId === userId)
}

/** 新建会话（关掉对话框再进来取同一条，保证内容不丢） */
export function createHarnessDraftSessionMock(input: {
  userId: string
  userName: string
  kind: HarnessMaterialKind
  title: string
}) {
  const existed = harnessDraftSessions.find(
    (s) => s.userId === input.userId && s.kind === input.kind && s.title === input.title
  )
  if (existed) {
    existed.restored = true
    return existed
  }
  const created: HarnessDraftSession = {
    draftSessionId: nextSessionId(),
    userId: input.userId,
    userName: input.userName,
    kind: input.kind,
    title: input.title,
    restored: false,
    updatedAt: '2026-12-17 10:20',
    turns: []
  }
  harnessDraftSessions.unshift(created)
  return created
}

/** 追加一轮对话并落盘（模拟每次发送都写中台服务端，故内容可保留） */
export function appendHarnessTurnMock(
  draftSessionId: string,
  turn: Omit<HarnessChatTurn, 'id'>
): HarnessDraftSession {
  const session = harnessDraftSessions.find((s) => s.draftSessionId === draftSessionId)
  if (!session) throw new Error('会话不存在或已过期')
  session.turns.push({ ...turn, id: `t-${session.turns.length + 1}` })
  session.updatedAt = '2026-12-17 10:25'
  return session
}

/** 员工确认候选结果 → 中台组装回调载荷（仅 5 个字段） */
export function buildHarnessCallbackPayloadMock(input: {
  draftSessionId: string
  kind: HarnessMaterialKind
  content: string
  operatorUserId: string
}): HarnessCallbackPayload {
  return {
    callbackId: nextCallbackId(),
    kind: input.kind,
    content: input.content,
    operatorUserId: input.operatorUserId,
    draftSessionId: input.draftSessionId
  }
}

/**
 * 记录一次回调处理结果。
 * created / duplicated / failed 三种结果都会写日志，便于开发联调核对幂等是否生效。
 */
export function logHarnessCallbackMock(row: Omit<HarnessCallbackLogRow, 'id'>) {
  const created: HarnessCallbackLogRow = { ...row, id: `log-${harnessCallbackLogs.length + 1}` }
  harnessCallbackLogs.unshift(created)
  return created
}

/** 幂等判定：同一 callbackId 是否已处理过（真实场景走唯一索引 + 事务） */
export function findHarnessCallbackMock(callbackId: string) {
  return harnessCallbackLogs.find(
    (row) => row.callbackId === callbackId && row.action !== 'failed'
  )
}

/**
 * 模拟 CRM 侧接收中台回调。
 * 注意：回调只建「待确认单」，不直接落素材表；
 * 素材入库以用户在预览表单里点保存为准。
 */
export function receiveHarnessCallbackMock(payload: HarnessCallbackPayload): HarnessCallbackResult {
  const hit = findHarnessCallbackMock(payload.callbackId)
  if (hit) {
    logHarnessCallbackMock({
      callbackId: payload.callbackId,
      kind: payload.kind,
      action: 'duplicated',
      code: 'DUPLICATE',
      materialId: hit.materialId,
      operatorUserId: payload.operatorUserId,
      draftSessionId: payload.draftSessionId,
      at: '2026-12-17 10:30',
      note: '命中幂等键，未重复建单（DUPLICATE 属成功语义，中台不应重试）'
    })
    return {
      code: 'DUPLICATE',
      materialId: hit.materialId,
      message: '该回调已处理过，未重复落库'
    }
  }

  const pending: HarnessPendingFill = {
    id: `pf-${harnessPendingFills.length + 1}`,
    callbackId: payload.callbackId,
    kind: payload.kind,
    content: payload.content,
    operatorUserId: payload.operatorUserId,
    draftSessionId: payload.draftSessionId,
    status: 'pending',
    createdAt: '2026-12-17 10:30',
    source: 'ai-harness'
  }
  harnessPendingFills.unshift(pending)

  logHarnessCallbackMock({
    callbackId: payload.callbackId,
    kind: payload.kind,
    action: 'created',
    code: 'SUCCESS',
    operatorUserId: payload.operatorUserId,
    draftSessionId: payload.draftSessionId,
    at: '2026-12-17 10:30',
    note: '首次回调，已建「AI 回填待确认单」，等待人工确认'
  })

  return {
    code: 'SUCCESS',
    pendingId: pending.id,
    message: '已建待确认单，等待人工确认后入库'
  }
}

/** 取当前员工的待确认回填单 */
export function fetchHarnessPendingFillsMock(userId: string) {
  return harnessPendingFills.filter((p) => p.operatorUserId === userId && p.status === 'pending')
}

/** 人工确认入库后，回写待确认单状态 */
export function consumeHarnessPendingFillMock(pendingId: string, materialId: string) {
  const row = harnessPendingFills.find((p) => p.id === pendingId)
  if (!row) return null
  row.status = 'consumed'
  row.materialId = materialId
  const log = harnessCallbackLogs.find(
    (l) => l.callbackId === row.callbackId && l.action === 'created'
  )
  if (log) log.materialId = materialId
  return row
}

/** 人工丢弃待确认单 */
export function discardHarnessPendingFillMock(pendingId: string) {
  const row = harnessPendingFills.find((p) => p.id === pendingId)
  if (!row) return null
  row.status = 'discarded'
  return row
}

