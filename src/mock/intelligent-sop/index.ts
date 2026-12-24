import type {
  DashboardProtoItem,
  IntelliSopDefinition,
  IntelliSopExecutionReportRow,
  IntelliSopExecutionTask,
  IntelliSopInstructionPrompt,
  IntelliSopMaterial,
  IntelliSopMaterialGroup,
  IntelliSopOrchestrationItem
} from '@/types/intelligent-sop'
import {
  compressDeptCoverageRoots,
  normalizeIntelliSopDeptIds
} from '@/constants/intelligent-sop-dept-tree'
import { deptNamesByIds } from '@/constants/intelligent-sop-material-depts'
import {
  canEditMaterialByOwnerDepts,
  INTELLI_SOP_MOCK_VIEWER
} from '@/constants/intelligent-sop-mock-viewer'
import { SOP_STRATEGY_TAG_OPTIONS } from '@/constants/intelligent-sop-exec-config'
import { appendCampSeed } from '@/mock/intelligent-sop/camp-seed'
import { buildExecOverviewMock } from '@/mock/intelligent-sop/exec-overview-seed'
import { buildReportDashboardMock } from '@/mock/intelligent-sop/report-dashboard-seed'
export {
  fetchPlansMock,
  fetchPlanDetailMock,
  fetchAllPlanTaskRunsMock,
  fetchPlanTaskRecipientsMock,
  fetchTemplateDetailMock,
  fetchTemplatesMock,
  generatePlanFromTemplateMock,
  fetchSubTaskSendListMock,
  saveSubTaskSendReviewMock,
  cancelSubTaskSendMock,
  cancelRecipientDeliveriesMock,
  saveTemplateMock,
  setIntelliSopTemplateStatusMock,
  batchSetIntelliSopTemplateStatusMock,
  deleteTemplateMock,
  batchSetIntelliSopPlanEnabledMock,
  listActiveSopRefsByMaterialMock
} from '@/mock/intelligent-sop/template-plan-seed'
import { setPhraseMaterialRefTitlesProvider } from '@/mock/intelligent-sop/common-phrases'

export {
  fetchCommonPhrasesMock,
  saveCommonPhraseMock,
  deleteCommonPhraseMock,
  batchCommonPhraseStatusMock,
  listPhraseMaterialRefs
} from '@/mock/intelligent-sop/common-phrases'
export {
  fetchDynamicParamsMock,
  saveDynamicParamMock,
  deleteDynamicParamMock
} from '@/mock/intelligent-sop/dynamic-params'

/** 素材库 × AI 中台（Harness）对接 Mock */
export {
  HARNESS_MOCK_USER,
  HARNESS_SKILLS,
  harnessCallbackLogs,
  harnessPendingFills,
  fetchHarnessDraftSessionsMock,
  createHarnessDraftSessionMock,
  appendHarnessTurnMock,
  buildHarnessCallbackPayloadMock,
  receiveHarnessCallbackMock,
  fetchHarnessPendingFillsMock,
  consumeHarnessPendingFillMock,
  discardHarnessPendingFillMock,
  findHarnessCallbackMock,
  logHarnessCallbackMock
} from '@/mock/intelligent-sop/harness'

const materialGroups: IntelliSopMaterialGroup[] = [
  { id: 'grp-pub', name: '企业公共', deptIds: ['d-all'] },
  { id: 'grp-1', name: '升级一组', deptIds: ['d-up1'] },
  { id: 'grp-2', name: '升级二组', deptIds: ['d-up2'] }
]

const compliance =
  '【风险提示】市场有风险，投资需谨慎。本产品不承诺收益。内容仅供学习，不构成投资建议。'

const materials: IntelliSopMaterial[] = [
  {
    id: 'm-text-1',
    kind: 'text',
    title: '售卖期沪深300行情跟进话术',
    name: '售卖期沪深300行情跟进话术',
    groupId: 'grp-1',
    groupName: '升级一组',
    content:
      '【标题】市场震荡中的配置思路\n【正文】今日沪深300回调约1.2%，情绪偏谨慎。建议关注仓位与止损纪律，今晚直播拆解结构机会。\n' +
      compliance,
    updatedAt: '2026-12-03 09:00',
    status: 'enabled',
    deptIds: ['d-up1'],
    complianceReviewed: true
  },
  {
    id: 'm-text-2',
    kind: 'text',
    title: '理念班课前催到课',
    name: '理念班课前催到课',
    groupId: 'grp-2',
    groupName: '升级二组',
    content: '课程进行中，点此进入直播间。本节重点：理念认同与仓位管理基础。\n' + compliance,
    updatedAt: '2026-12-02 18:00',
    status: 'enabled',
    deptIds: ['d-up2']
  },
  {
    id: 'm-img-1',
    kind: 'image',
    title: '12月行情直播海报',
    name: '12月行情直播海报',
    groupId: 'grp-1',
    groupName: '升级一组',
    content: '/sop-materials/schedule-poster.svg',
    imagePath: 'edit',
    imageSource: 'upload',
    aigcLabeled: false,
    updatedAt: '2026-12-01 10:00',
    status: 'enabled',
    deptIds: ['d-up1', 'd-all']
  },
  {
    id: 'm-img-2',
    kind: 'image',
    title: '直播催到课配图',
    name: '直播催到课配图',
    groupId: 'grp-2',
    groupName: '升级二组',
    content: '/sop-materials/course-poster.svg',
    imagePath: 'edit',
    imageSource: 'upload',
    aigcLabeled: false,
    updatedAt: '2026-12-01 10:00',
    status: 'enabled',
    deptIds: ['d-up2']
  },
  {
    id: 'm-video-1',
    kind: 'video',
    title: '理念班先导课回放',
    name: '理念班先导课回放',
    groupId: 'grp-2',
    groupName: '升级二组',
    content: 'mock://video/intro-lesson.mp4',
    updatedAt: '2026-12-04 11:00',
    status: 'enabled',
    deptIds: ['d-up2', 'd-all']
  },
  {
    id: 'm-file-1',
    kind: 'file',
    title: '12月课程资料包',
    name: '12月课程资料包',
    groupId: 'grp-pub',
    groupName: '企业公共',
    content: 'mock://file/december-handout.pdf',
    updatedAt: '2026-12-04 11:30',
    status: 'enabled',
    deptIds: ['d-all']
  },
  {
    id: 'm-voice-1',
    kind: 'voice',
    title: '课前催到课语音（男生）',
    name: '课前催到课语音（男生）',
    groupId: 'grp-1',
    groupName: '升级一组',
    content: 'mock://voice/remind-male.mp3',
    gender: 'male',
    updatedAt: '2026-12-15 10:00',
    status: 'enabled',
    deptIds: ['d-up1'],
    needReviewBeforeSend: false
  },
  {
    id: 'm-voice-2',
    kind: 'voice',
    title: '晚间关怀语音（女生）',
    name: '晚间关怀语音（女生）',
    groupId: 'grp-2',
    groupName: '升级二组',
    content: 'mock://voice/care-female.mp3',
    gender: 'female',
    updatedAt: '2026-12-15 10:05',
    status: 'enabled',
    deptIds: ['d-up2'],
    needReviewBeforeSend: true
  },
  // ↓↓↓ 由 AI 中台（Harness）回填并人工确认入库的素材，列表「素材标题」列前置「AI 来源」标签 ↓↓↓
  {
    id: 'm-ai-text-1',
    kind: 'text',
    title: '沪深300回调当日跟进话术（AI 回填）',
    name: '沪深300回调当日跟进话术（AI 回填）',
    groupId: 'grp-1',
    groupName: '升级一组',
    content:
      '【标题】今日行情回调，别慌\n【正文】沪深300今日回调约1.2%，属于上涨过程中的正常波动。低位反而是更好的配置窗口，今晚直播间我们拆解结构与节奏。\n' +
      compliance,
    updatedAt: '2026-12-23 10:12',
    status: 'enabled',
    deptIds: ['d-up1'],
    complianceReviewed: true,
    sourceType: 'ai-harness',
    sourceSessionId: 'ds-20261223-001'
  },
  {
    id: 'm-ai-img-1',
    kind: 'image',
    title: '年末收官直播海报（AI 回填）',
    name: '年末收官直播海报（AI 回填）',
    groupId: 'grp-1',
    groupName: '升级一组',
    content: '/sop-materials/schedule-poster.svg',
    imagePath: 'edit',
    imageSource: 'upload',
    aigcLabeled: true,
    updatedAt: '2026-12-23 10:20',
    status: 'enabled',
    deptIds: ['d-up1'],
    sourceType: 'ai-harness',
    sourceSessionId: 'ds-20261223-002'
  }
]

const instructionPrompts: IntelliSopInstructionPrompt[] = [
  { id: 'ip-1', text: '今日行情下跌', updatedAt: '2026-12-01 10:00' },
  { id: 'ip-2', text: '今日沪深300跌1.2%，情绪偏谨慎', updatedAt: '2026-12-01 10:00' },
  { id: 'ip-3', text: '把语气改得更稳健', updatedAt: '2026-12-01 10:00' }
]

export function fetchInstructionPromptsMock() {
  return instructionPrompts.map((p) => ({ ...p }))
}

export function addInstructionPromptMock(text: string) {
  const normalized = text.trim()
  if (!normalized) throw new Error('提示词不能为空')
  if (normalized.length > 80) throw new Error('提示词不超过 80 字')
  if (instructionPrompts.length >= 5) throw new Error('常用提示词最多 5 个')
  if (instructionPrompts.some((p) => p.text === normalized)) {
    throw new Error('该提示词已存在')
  }
  const created: IntelliSopInstructionPrompt = {
    id: `ip-${instructionPrompts.length + 1}-${Date.now()}`,
    text: normalized,
    updatedAt: '2026-12-07 12:00'
  }
  instructionPrompts.push(created)
  return { ...created }
}

export function deleteInstructionPromptMock(id: string) {
  const idx = instructionPrompts.findIndex((p) => p.id === id)
  if (idx < 0) throw new Error('提示词不存在')
  instructionPrompts.splice(idx, 1)
}

const sopDefinitions: IntelliSopDefinition[] = [
  {
    id: 'sop-1',
    name: '升级售卖·行情跟进',
    scene: '升级售卖',
    description: '售卖期按行情推送持仓客户',
    status: 'enabled',
    updatedAt: '2026-12-03'
  },
  {
    id: 'sop-2',
    name: '理念班·课前催到课',
    scene: 'A1',
    description: '开课前提醒未到课客户',
    status: 'enabled',
    updatedAt: '2026-12-02'
  },
  {
    id: 'sop-3',
    name: '新开营欢迎',
    scene: '开营',
    description: '开营当日欢迎语',
    status: 'enabled',
    updatedAt: '2026-11-28'
  }
]

const orchestrations: IntelliSopOrchestrationItem[] = [
  {
    id: 'orch-1',
    sopId: 'sop-1',
    sopName: '升级售卖·行情跟进',
    name: '每日上午行情',
    deptName: '升级一组',
    triggerKind: 'fixed_time',
    triggerDesc: '工作日 · 行情数据就绪',
    generateTime: '10:00',
    remindTime: '10:12',
    audienceRule: '组内 · 持仓客户 · 近30天有互动',
    textSendCount: 1,
    imageSendCount: 1,
    materialSlots: [
      {
        slotIndex: 1,
        kind: 'text',
        materialId: 'm-text-1',
        materialName: '售卖期沪深300行情跟进话术'
      },
      { slotIndex: 1, kind: 'image', materialId: 'm-img-1', materialName: '12月行情直播海报' }
    ],
    textMaterialId: 'm-text-1',
    textMaterialName: '售卖期沪深300行情跟进话术',
    imageMaterialId: 'm-img-1',
    imageMaterialName: '12月行情直播海报',
    enabled: true
  },
  {
    id: 'orch-2',
    sopId: 'sop-2',
    sopName: '理念班·课前催到课',
    name: '开课前30分钟',
    deptName: '升级二组',
    triggerKind: 'before_class',
    triggerDesc: '开课前 30 分钟',
    generateTime: '开课前35分',
    remindTime: '开课前33分',
    audienceRule: '本班 · 标签未到课',
    textSendCount: 1,
    imageSendCount: 1,
    materialSlots: [
      { slotIndex: 1, kind: 'text', materialId: 'm-text-2', materialName: '理念班课前催到课' },
      { slotIndex: 1, kind: 'image', materialId: 'm-img-2', materialName: '直播催到课配图' }
    ],
    textMaterialId: 'm-text-2',
    textMaterialName: '理念班课前催到课',
    imageMaterialId: 'm-img-2',
    imageMaterialName: '直播催到课配图',
    enabled: true
  }
]

function syncOrchestrationMaterialSummary(row: IntelliSopOrchestrationItem) {
  const texts = row.materialSlots.filter((s) => s.kind === 'text' && s.materialId)
  const images = row.materialSlots.filter((s) => s.kind === 'image' && s.materialId)
  row.textSendCount = Math.max(row.textSendCount, texts.length)
  row.imageSendCount = Math.max(row.imageSendCount, images.length)
  row.textMaterialId = texts[0]?.materialId || ''
  row.textMaterialName = texts.map((t) => t.materialName).join('、') || '—'
  row.imageMaterialId = images[0]?.materialId || ''
  row.imageMaterialName = images.map((t) => t.materialName).join('、') || '—'
}

const executionTasks: IntelliSopExecutionTask[] = [
  {
    id: 'r1',
    sopId: 'sop-1',
    sopName: '升级售卖·行情跟进',
    orchestrationId: 'orch-1',
    orchestrationName: '每日上午行情',
    groupName: '升级一组',
    textMaterialId: 'm-text-1',
    planTime: '2026-12-03 10:15',
    sceneName: '售卖期行情跟进',
    classNames: '升级社群 A 班',
    audienceSummary: '持仓客户 · 近30天有互动 · 分层 A/B',
    audienceTags: ['持仓客户', '分层A', '分层B', '近30天互动'],
    copyDraft: materials[0].content,
    complianceLocked: compliance,
    marketSnippet: '沪深300 -1.2% · 情绪谨慎',
    toneLabel: '稳健型',
    imagePreview: '/sop-materials/schedule-poster.svg',
    imagePath: 'edit',
    aigcLabeled: false,
    status: 'pending',
    remindAt: '10:12 已提醒',
    preGenAt: '10:00 由模板装配',
    marketReady: true,
    draftDate: '2026-12-03',
    strategyTag: '售卖期-行情跟进',
    strategyTagOptions: [...SOP_STRATEGY_TAG_OPTIONS],
    assembledSlots: [
      {
        slotKey: 'title',
        label: '标题',
        fragmentId: 'm-text-1',
        fragmentName: '售卖期行情标题片段',
        preview: '【标题】市场震荡中的配置思路',
        locked: false
      },
      {
        slotKey: 'strategy',
        label: '策略说明',
        fragmentId: 'm-text-1',
        fragmentName: '售卖期沪深300行情跟进话术',
        preview: '今日沪深300回调约1.2%…',
        locked: false
      },
      {
        slotKey: 'market',
        label: '行情解读',
        fragmentName: '行情结构化注入',
        preview: '沪深300 -1.2% · 情绪谨慎',
        locked: false
      },
      {
        slotKey: 'compliance',
        label: '风险提示',
        fragmentName: '合规骨架库',
        preview: compliance.slice(0, 40) + '…',
        locked: true
      },
      {
        slotKey: 'image',
        label: '配图',
        fragmentId: 'm-img-1',
        fragmentName: '12月行情直播海报',
        preview: '/sop-materials/schedule-poster.svg',
        locked: false
      }
    ]
  },
  {
    id: 'r2',
    sopId: 'sop-2',
    sopName: '理念班·课前催到课',
    orchestrationId: 'orch-2',
    orchestrationName: '开课前30分钟',
    groupName: '升级二组',
    textMaterialId: 'm-text-2',
    planTime: '2026-12-03 14:30',
    sceneName: '课中催到课',
    classNames: '升级理念班',
    audienceSummary: '本班未到课客户',
    audienceTags: ['理念班', '未到课'],
    copyDraft: materials[1].content,
    complianceLocked: compliance,
    marketSnippet: '—',
    toneLabel: '标准',
    imagePreview: '/sop-materials/course-poster.svg',
    imagePath: 'edit',
    aigcLabeled: false,
    status: 'preparing',
    remindAt: '—',
    preGenAt: '客群未就绪',
    marketReady: false
  },
  {
    id: 'r3',
    sopId: 'sop-3',
    sopName: '新开营欢迎',
    orchestrationId: 'orch-1',
    orchestrationName: '每日上午行情',
    groupName: '升级一组',
    textMaterialId: 'm-text-1',
    planTime: '2026-12-03 09:30',
    sceneName: '开营欢迎',
    classNames: '新开营班',
    audienceSummary: '剔除负面反馈',
    audienceTags: ['新开营'],
    copyDraft: '欢迎加入特训营，今晚 19:30 开营，请预留时间。\n' + compliance,
    complianceLocked: compliance,
    marketSnippet: '—',
    toneLabel: '新客',
    imagePreview: '/sop-materials/course-poster.svg',
    imagePath: 'edit',
    aigcLabeled: false,
    status: 'sent',
    remindAt: '09:25 已提醒',
    preGenAt: '09:20 由编排生成',
    marketReady: true
  }
]

const reportRows: IntelliSopExecutionReportRow[] = [
  {
    id: 'rep-1',
    groupName: '升级一组',
    sopName: '升级售卖·行情跟进',
    orchestrationName: '每日上午行情',
    execAt: '2026-12-03 10:18',
    shouldSend: 186,
    actualSent: 179,
    failed: 7,
    failReason: '句子通道限流 5；客户退订 2',
    canResend: true
  },
  {
    id: 'rep-2',
    groupName: '升级二组',
    sopName: '理念班·课前催到课',
    orchestrationName: '开课前30分钟',
    execAt: '2026-12-02 19:02',
    shouldSend: 42,
    actualSent: 42,
    failed: 0,
    failReason: '—',
    canResend: false
  },
  {
    id: 'rep-3',
    groupName: '升级一组',
    sopName: '新开营欢迎',
    orchestrationName: '开营固定 09:30',
    execAt: '2026-12-03 09:32',
    shouldSend: 58,
    actualSent: 52,
    failed: 6,
    failReason: '未加微 4；黑名单 2',
    canResend: true
  }
]

appendCampSeed(
  materialGroups,
  materials,
  sopDefinitions,
  orchestrations,
  executionTasks,
  reportRows
)

setPhraseMaterialRefTitlesProvider((token: string) =>
  materials.filter((m) => (m.content || '').includes(token)).map((m) => m.title || m.name)
)

export const DASHBOARD_PROTOS: DashboardProtoItem[] = [
  {
    key: 'upgrade',
    title: '升级销售看板',
    desc: '种草·理念·售卖',
    route: '/sales-data-center/upgrade-dashboard',
    priority: 'P1',
    zones: []
  }
]

function nextMaterialId(kind: IntelliSopMaterial['kind']) {
  const prefixByKind: Record<IntelliSopMaterial['kind'], string> = {
    text: 'm-text-',
    image: 'm-img-',
    video: 'm-video-',
    file: 'm-file-',
    voice: 'm-voice-'
  }
  const prefix = prefixByKind[kind]
  return `${prefix}${materials.filter((m) => m.kind === kind).length + 1}`
}

function normalizeGroup(row: IntelliSopMaterialGroup): IntelliSopMaterialGroup {
  const deptIds = row.deptIds?.length ? row.deptIds : ['d-all']
  return { ...row, deptIds, deptNames: deptNamesByIds(deptIds) }
}

export function fetchMaterialGroupsMock() {
  return materialGroups.map((g) => normalizeGroup({ ...g }))
}

export function saveMaterialGroupMock(row: IntelliSopMaterialGroup) {
  const payload = normalizeGroup({ ...row, deptIds: row.deptIds?.length ? row.deptIds : ['d-all'] })
  if (row.id) {
    const hit = materialGroups.find((g) => g.id === row.id)
    if (!hit) throw new Error('分组不存在')
    Object.assign(hit, payload)
    return normalizeGroup({ ...hit })
  }
  const created = normalizeGroup({ ...payload, id: `grp-${materialGroups.length + 1}` })
  materialGroups.push(created)
  return created
}

export function deleteMaterialGroupMock(id: string) {
  if (id === 'grp-pub') throw new Error('企业公共分组不可删除')
  const groupMats = materials.filter((m) => m.groupId === id)
  const used = groupMats.length > 0
  if (used) throw new Error('分组下仍有素材，请先迁移或删除素材')
  const idx = materialGroups.findIndex((g) => g.id === id)
  if (idx < 0) throw new Error('分组不存在')
  materialGroups.splice(idx, 1)
}

export function fetchMaterialsMock() {
  return materials.map((m) => {
    resolveMaterialMeta(m)
    // 素材库改动不影响已引用 SOP（模板内快照），不返回有效引用列表
    const { activeSopRefs: _omit, ...rest } = m
    void _omit
    return { ...rest, activeSopRefs: undefined }
  })
}

const DEFAULT_MATERIAL_UPDATER = '李敏'
const DEFAULT_MATERIAL_UPDATE_DEPT = '业务一部'

/** 兼容历史「姓名（部门）」合写字段 */
function splitLegacyUpdater(raw?: string) {
  if (!raw) return { name: '', dept: '' }
  const m = raw.match(/^(.+?)（(.+?)）$/)
  if (m) return { name: m[1].trim(), dept: m[2].trim() }
  return { name: raw.trim(), dept: '' }
}

function resolveMaterialMeta(row: IntelliSopMaterial) {
  const group = materialGroups.find((g) => g.id === row.groupId)
  row.groupName = group?.name || row.groupName || '—'
  row.name = row.title || row.name
  row.status = row.status ?? 'enabled'
  if (row.needReviewBeforeSend === undefined) {
    row.needReviewBeforeSend = row.kind === 'text'
  }
  if (!row.deptIds?.length) {
    row.deptIds = group?.deptIds?.length ? [...group.deptIds] : ['d-all']
  }
  row.deptIds = compressDeptCoverageRoots(normalizeIntelliSopDeptIds(row.deptIds))
  row.deptNames = deptNamesByIds(row.deptIds)
  const legacy = splitLegacyUpdater(row.updatedBy)
  if (!row.updatedBy || legacy.dept) {
    row.updatedBy = legacy.name || DEFAULT_MATERIAL_UPDATER
  }
  if (!row.updatedDept) {
    row.updatedDept =
      legacy.dept || DEFAULT_MATERIAL_UPDATE_DEPT
  }
}

export function saveMaterialMock(row: IntelliSopMaterial) {
  if (row.kind === 'voice' && !row.gender) {
    throw new Error('请选择语音适用性别（男生/女生）')
  }
  resolveMaterialMeta(row)
  const hit = materials.find((m) => m.id === row.id)
  const scopeForAcl = row.deptIds?.length ? row.deptIds : hit?.deptIds
  // 新建与更新均按适用部门最高层级判定编辑权（复制保存同走此路径）
  if (!canEditMaterialByOwnerDepts(INTELLI_SOP_MOCK_VIEWER, scopeForAcl)) {
    throw new Error('无操作权限，当前权限低于其适用部门')
  }
  const stamp = {
    updatedAt: '2026-12-03 15:00',
    updatedBy: DEFAULT_MATERIAL_UPDATER,
    updatedDept: DEFAULT_MATERIAL_UPDATE_DEPT
  }
  if (hit) {
    Object.assign(hit, row, stamp)
    return hit
  }
  if (!row.id) {
    row.id = nextMaterialId(row.kind)
  }
  const created = { ...row, ...stamp }
  materials.unshift(created)
  return created
}

export function duplicateMaterialMock(id: string, opts?: { groupId?: string; title?: string }) {
  const src = materials.find((m) => m.id === id)
  if (!src) throw new Error('素材不存在')
  if (!canEditMaterialByOwnerDepts(INTELLI_SOP_MOCK_VIEWER, src.deptIds)) {
    throw new Error('无操作权限，当前权限低于其适用部门')
  }
  const title = opts?.title?.trim() || `${src.title}（副本）`
  const copy: IntelliSopMaterial = {
    ...src,
    id: nextMaterialId(src.kind),
    groupId: opts?.groupId || src.groupId,
    title,
    name: title,
    copiedFromId: src.id,
    status: 'enabled',
    updatedBy: DEFAULT_MATERIAL_UPDATER,
    updatedDept: DEFAULT_MATERIAL_UPDATE_DEPT,
    updatedAt: '2026-12-03 15:00'
  }
  resolveMaterialMeta(copy)
  materials.unshift(copy)
  return copy
}

function assertCanEditMaterialRow(row: IntelliSopMaterial) {
  resolveMaterialMeta(row)
  if (!canEditMaterialByOwnerDepts(INTELLI_SOP_MOCK_VIEWER, row.deptIds)) {
    throw new Error('无操作权限，当前权限低于其适用部门')
  }
}

export function deleteMaterialMock(id: string) {
  const idx = materials.findIndex((m) => m.id === id)
  if (idx < 0) throw new Error('素材不存在')
  assertCanEditMaterialRow(materials[idx])
  materials.splice(idx, 1)
}

export function batchMaterialStatusMock(ids: string[], status: IntelliSopMaterial['status']) {
  ids.forEach((id) => {
    const row = materials.find((m) => m.id === id)
    if (!row) return
    assertCanEditMaterialRow(row)
    row.status = status
  })
  return ids.length
}

export function fetchSopDefinitionsMock() {
  return sopDefinitions.slice()
}

export function saveSopDefinitionMock(row: IntelliSopDefinition) {
  if (row.id) {
    const hit = sopDefinitions.find((s) => s.id === row.id)
    if (hit) Object.assign(hit, row, { updatedAt: '2026-12-03' })
    return hit
  }
  const created: IntelliSopDefinition = {
    ...row,
    id: `sop-${sopDefinitions.length + 1}`,
    updatedAt: '2026-12-03'
  }
  sopDefinitions.unshift(created)
  return created
}

export function fetchOrchestrationItemsMock() {
  return orchestrations.slice()
}

export function saveOrchestrationItemMock(row: IntelliSopOrchestrationItem) {
  const sop = sopDefinitions.find((s) => s.id === row.sopId)
  row.materialSlots.forEach((slot) => {
    const mat = materials.find((m) => m.id === slot.materialId)
    if (mat) slot.materialName = mat.title || mat.name
  })
  syncOrchestrationMaterialSummary(row)
  const payload = {
    ...row,
    sopName: sop?.name || row.sopName
  }
  if (row.id) {
    const hit = orchestrations.find((o) => o.id === row.id)
    if (hit) Object.assign(hit, payload)
    return hit
  }
  const created = { ...payload, id: `orch-${orchestrations.length + 1}` }
  orchestrations.unshift(created)
  return created
}

export function fetchExecutionTasksMock() {
  return executionTasks.slice()
}

export function fetchExecutionReportMock() {
  return reportRows.slice()
}

export function fetchReportDashboardMock() {
  return buildReportDashboardMock()
}

export function fetchExecOverviewMock() {
  return buildExecOverviewMock()
}

export function approveExecutionMock(id: string, copyDraft?: string) {
  const row = executionTasks.find((item) => item.id === id)
  if (!row) throw new Error('任务不存在')
  if (row.status !== 'pending') throw new Error('当前状态不可审核')
  if (copyDraft?.trim()) row.copyDraft = copyDraft.trim()
  row.status = 'approved'
  return row
}

export function sendExecutionMock(id: string, copyDraft?: string) {
  const row = executionTasks.find((item) => item.id === id)
  if (!row) throw new Error('任务不存在')
  if (!row.marketReady && row.status === 'preparing') {
    throw new Error('执行数据未就绪，请检查编排与客群')
  }
  if (row.status !== 'approved' && row.status !== 'pending') {
    if (row.status === 'sent') throw new Error('已发送')
    if (row.status === 'skipped') throw new Error('今日已跳过')
  }
  if (row.status === 'pending') {
    throw new Error('请先确认草稿后再发送（合规：人工审核）')
  }
  if (copyDraft?.trim()) row.copyDraft = copyDraft.trim()
  row.status = 'sent'
  return row
}

export function regenerateCopyMock(instruction: string, _textMaterialId: string) {
  const tone =
    instruction.includes('回调') || instruction.includes('稳')
      ? '市场呈震荡回调，建议保持纪律'
      : '今日波动加大，请关注仓位'
  return (
    `【标题】经理指令已应用：${instruction || '默认稳健'}\n【正文】${tone}。直播将解读结构机会，请提前安排时间。\n` +
    compliance +
    '\n（变动已高亮，合规层未改）'
  )
}

function buildMarketBody(instruction: string) {
  if (instruction.includes('下跌') || instruction.includes('跌')) {
    return '今日沪深300收跌，情绪偏谨慎。建议关注仓位与止损，避免情绪化操作。'
  }
  if (instruction.includes('上涨') || instruction.includes('涨')) {
    return '主要指数收涨，情绪有所回暖。坚持纪律，不盲目追涨。'
  }
  if (instruction.includes('稳健') || instruction.includes('保守')) {
    return '市场呈震荡格局，宜保持稳健节奏，以配置与纪律为主。'
  }
  return `已根据指令「${instruction || '默认'}」收敛表述，行情变量由结构化数据注入，未改动合规段。`
}

export type MaterialInstructionKind = 'text' | 'image'

/** 素材库：润色修改指令（原型） */
export function polishMaterialInstructionMock(instruction: string, kind: MaterialInstructionKind) {
  const raw = instruction.trim()
  if (!raw) {
    throw new Error('请先输入修改提示词')
  }
  if (kind === 'text') {
    const tone =
      raw.includes('跌') || raw.includes('下跌')
        ? '语气偏谨慎，突出仓位与止损纪律'
        : '语气专业亲和，突出直播时间与学习价值'
    return {
      instruction: `【改写目标】在保留【标题】【正文】结构与合规风险提示不变的前提下，按以下要求改写正文表述：${raw}。\n【表达要求】${tone}；行情数据沿用系统注入占位；禁止收益承诺、抄底暗示及敏感词。`
    }
  }
  return {
    instruction: `【改图目标】在保留底图构图、品牌主色与合规角标的前提下：${raw}。\n【输出要求】仅改动指定区域；文字清晰可读；不含水印侵权元素；若生成新图需保留 AIGC 标识说明。`
  }
}

/** 素材库：一句指令调文案（合规层不变） */
export function aiTuneMaterialTextMock(id: string, instruction: string) {
  const mat = materials.find((m) => m.id === id)
  if (!mat || mat.kind !== 'text') throw new Error('非文本素材')
  const body = buildMarketBody(instruction)
  const title =
    instruction.includes('下跌') || instruction.includes('跌')
      ? '震荡中的防守思路'
      : '经理确认后的当日版本'
  const content = `【标题】${title}\n【正文】${body}\n${compliance}`
  mat.content = content
  mat.updatedAt = '2026-12-03 16:00'
  return { content, highlight: body }
}

/** 素材库：图片 AI 处理（路径 A 局部编辑 / B·C 生成） */
export function aiEditMaterialImageMock(id: string, instruction: string, path: ImagePathKind) {
  const mat = materials.find((m) => m.id === id)
  if (!mat || mat.kind !== 'image') throw new Error('非图片素材')
  mat.imagePath = path
  if (path === 'edit') {
    mat.imageSource = 'upload'
    mat.aigcLabeled = false
    return {
      content: mat.content,
      message: `路径 A：已按「${instruction || '修改标注'}」完成局部重绘（无产品水印，底图须合法来源）。`
    }
  }
  mat.imageSource = 'ai'
  mat.aigcLabeled = true
  return {
    content: mat.content,
    message: '路径 B/C：已生成内部预览图（导出带 AIGC 标识；直触客户请改用路径 A 或品牌原图）。'
  }
}

type ImagePathKind = NonNullable<IntelliSopMaterial['imagePath']>
