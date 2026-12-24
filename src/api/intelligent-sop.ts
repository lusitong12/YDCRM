import request from '@/utils/http'
import {
  DASHBOARD_PROTOS,
  approveExecutionMock,
  aiEditMaterialImageMock,
  aiTuneMaterialTextMock,
  polishMaterialInstructionMock,
  duplicateMaterialMock,
  deleteMaterialGroupMock,
  deleteMaterialMock,
  batchMaterialStatusMock,
  saveMaterialGroupMock,
  addInstructionPromptMock,
  deleteInstructionPromptMock,
  fetchExecutionReportMock,
  fetchExecOverviewMock,
  fetchInstructionPromptsMock,
  fetchReportDashboardMock,
  fetchExecutionTasksMock,
  fetchMaterialGroupsMock,
  fetchMaterialsMock,
  fetchOrchestrationItemsMock,
  fetchSopDefinitionsMock,
  regenerateCopyMock,
  saveMaterialMock,
  saveOrchestrationItemMock,
  saveSopDefinitionMock,
  sendExecutionMock,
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
  fetchCommonPhrasesMock,
  saveCommonPhraseMock,
  deleteCommonPhraseMock,
  batchCommonPhraseStatusMock,
  listPhraseMaterialRefs,
  fetchDynamicParamsMock,
  saveDynamicParamMock,
  deleteDynamicParamMock,
  HARNESS_SKILLS,
  harnessCallbackLogs,
  fetchHarnessDraftSessionsMock,
  createHarnessDraftSessionMock,
  appendHarnessTurnMock,
  buildHarnessCallbackPayloadMock,
  receiveHarnessCallbackMock,
  fetchHarnessPendingFillsMock,
  consumeHarnessPendingFillMock,
  discardHarnessPendingFillMock
} from '@/mock/intelligent-sop'
import type {
  DashboardProtoItem,
  IntelliSopCommonPhrase,
  IntelliSopDynamicParam,
  IntelliSopDefinition,
  IntelliSopInstructionPrompt,
  IntelliSopExecutionReportRow,
  IntelliSopExecutionTask,
  IntelliSopMaterial,
  IntelliSopMaterialGroup,
  IntelliSopOrchestrationItem,
  IntelliSopPlanDetailResult,
  IntelliSopPlanInstance,
  IntelliSopPlanTaskRun,
  IntelliSopSubTaskSendRow,
  SopSendContentPiece,
  IntelliSopRecipientDelivery,
  SopRecipientCancelReason,
  IntelliSopTemplate,
  SopDefStatus,
  ImagePathKind,
  SopExecOverviewData,
  SopReportDashboardData
} from '@/types/intelligent-sop'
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

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

function mockResponse<T>(task: () => T) {
  return new Promise<{ code: number; data: T; message: string }>((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve({ code: 200, data: task(), message: 'success' })
      } catch (error) {
        reject(error)
      }
    }, 280)
  })
}

/** 素材分组 */
export function fetchIntelliSopMaterialGroups() {
  if (USE_MOCK) return mockResponse(() => fetchMaterialGroupsMock())
  return request.get<IntelliSopMaterialGroup[]>({ url: '/intelligent-sop/material-groups' })
}

/** 素材库列表 */
export function fetchIntelliSopMaterials() {
  if (USE_MOCK) return mockResponse(() => fetchMaterialsMock())
  return request.get<IntelliSopMaterial[]>({ url: '/intelligent-sop/materials' })
}

/** 保存素材 */
export function saveIntelliSopMaterial(payload: IntelliSopMaterial) {
  if (USE_MOCK) return mockResponse(() => saveMaterialMock(payload))
  return request.post<IntelliSopMaterial>({ url: '/intelligent-sop/materials/save', data: payload })
}

/** 复制素材（弹窗指定分组与标题） */
export function duplicateIntelliSopMaterial(
  id: string,
  opts?: { groupId?: string; title?: string }
) {
  if (USE_MOCK) return mockResponse(() => duplicateMaterialMock(id, opts))
  return request.post<IntelliSopMaterial>({
    url: '/intelligent-sop/materials/duplicate',
    data: { id, ...opts }
  })
}

/** 保存素材分组 */
export function saveIntelliSopMaterialGroup(payload: IntelliSopMaterialGroup) {
  if (USE_MOCK) return mockResponse(() => saveMaterialGroupMock(payload))
  return request.post<IntelliSopMaterialGroup>({
    url: '/intelligent-sop/material-groups/save',
    data: payload
  })
}

/** 删除素材分组 */
export function deleteIntelliSopMaterialGroup(id: string) {
  if (USE_MOCK) return mockResponse(() => deleteMaterialGroupMock(id))
  return request.post({ url: '/intelligent-sop/material-groups/delete', data: { id } })
}

/** 删除素材 */
export function deleteIntelliSopMaterial(id: string) {
  if (USE_MOCK) return mockResponse(() => deleteMaterialMock(id))
  return request.post({ url: '/intelligent-sop/materials/delete', data: { id } })
}

/** 批量启用/禁用素材 */
export function batchIntelliSopMaterialStatus(ids: string[], status: IntelliSopMaterial['status']) {
  if (USE_MOCK) return mockResponse(() => batchMaterialStatusMock(ids, status))
  return request.post({ url: '/intelligent-sop/materials/batch-status', data: { ids, status } })
}

/** 动态文案列表 */
export function fetchIntelliSopCommonPhrases() {
  if (USE_MOCK) return mockResponse(() => fetchCommonPhrasesMock())
  return request.get<IntelliSopCommonPhrase[]>({ url: '/intelligent-sop/common-phrases' })
}

/** 保存动态文案 */
export function saveIntelliSopCommonPhrase(payload: IntelliSopCommonPhrase) {
  if (USE_MOCK) return mockResponse(() => saveCommonPhraseMock(payload))
  return request.post<IntelliSopCommonPhrase>({
    url: '/intelligent-sop/common-phrases/save',
    data: payload
  })
}

/** 删除动态文案 */
export function deleteIntelliSopCommonPhrase(id: string) {
  if (USE_MOCK) return mockResponse(() => deleteCommonPhraseMock(id))
  return request.post({ url: '/intelligent-sop/common-phrases/delete', data: { id } })
}

/** 动态文案被素材引用情况（返回引用该文案的素材标题） */
export function listIntelliSopPhraseRefMaterials(title: string) {
  if (USE_MOCK) return mockResponse(() => listPhraseMaterialRefs(title))
  return request.get<string[]>({
    url: '/intelligent-sop/common-phrases/refs',
    params: { title }
  })
}

/** 批量启用/禁用动态文案 */
export function batchIntelliSopCommonPhraseStatus(
  ids: string[],
  status: IntelliSopCommonPhrase['status']
) {
  if (USE_MOCK) return mockResponse(() => batchCommonPhraseStatusMock(ids, status))
  return request.post({
    url: '/intelligent-sop/common-phrases/batch-status',
    data: { ids, status }
  })
}

/** 动态参数列表 */
export function fetchIntelliSopDynamicParams() {
  if (USE_MOCK) return mockResponse(() => fetchDynamicParamsMock())
  return request.get<IntelliSopDynamicParam[]>({ url: '/intelligent-sop/dynamic-params' })
}

/** 保存动态参数 */
export function saveIntelliSopDynamicParam(
  payload: Partial<IntelliSopDynamicParam> & { name: string; value: string }
) {
  if (USE_MOCK) return mockResponse(() => saveDynamicParamMock(payload))
  return request.post<IntelliSopDynamicParam>({
    url: '/intelligent-sop/dynamic-params/save',
    data: payload
  })
}

/** 删除动态参数 */
export function deleteIntelliSopDynamicParam(id: string) {
  if (USE_MOCK) return mockResponse(() => deleteDynamicParamMock(id))
  return request.post({ url: '/intelligent-sop/dynamic-params/delete', data: { id } })
}

/** 一句指令 · 常用提示词列表 */
export function fetchIntelliSopInstructionPrompts() {
  if (USE_MOCK) return mockResponse(() => fetchInstructionPromptsMock())
  return request.get<IntelliSopInstructionPrompt[]>({ url: '/intelligent-sop/instruction-prompts' })
}

/** 新增常用提示词 */
export function addIntelliSopInstructionPrompt(text: string) {
  if (USE_MOCK) return mockResponse(() => addInstructionPromptMock(text))
  return request.post<IntelliSopInstructionPrompt>({
    url: '/intelligent-sop/instruction-prompts',
    data: { text }
  })
}

/** 删除常用提示词 */
export function deleteIntelliSopInstructionPrompt(id: string) {
  if (USE_MOCK) return mockResponse(() => deleteInstructionPromptMock(id))
  return request.post({ url: '/intelligent-sop/instruction-prompts/delete', data: { id } })
}

/** 素材修改指令润色 */
export function polishIntelliSopMaterialInstruction(instruction: string, kind: 'text' | 'image') {
  if (USE_MOCK) return mockResponse(() => polishMaterialInstructionMock(instruction, kind))
  return request.post<{ instruction: string }>({
    url: '/intelligent-sop/materials/polish-instruction',
    data: { instruction, kind }
  })
}

/** 文本素材：一句指令 AI 调优（合规骨架不变） */
export function aiTuneIntelliSopMaterialText(id: string, instruction: string) {
  if (USE_MOCK) return mockResponse(() => aiTuneMaterialTextMock(id, instruction))
  return request.post<{ content: string; highlight: string }>({
    url: '/intelligent-sop/materials/ai-text',
    data: { id, instruction }
  })
}

/** 图片素材：按路径 AI 编辑/生成 */
export function aiEditIntelliSopMaterialImage(
  id: string,
  instruction: string,
  path: ImagePathKind
) {
  if (USE_MOCK) return mockResponse(() => aiEditMaterialImageMock(id, instruction, path))
  return request.post<{ content: string; message: string }>({
    url: '/intelligent-sop/materials/ai-image',
    data: { id, instruction, path }
  })
}

/** SOP 定义列表 */
export function fetchIntelliSopDefinitions() {
  if (USE_MOCK) return mockResponse(() => fetchSopDefinitionsMock())
  return request.get<IntelliSopDefinition[]>({ url: '/intelligent-sop/sops' })
}

/** 新增/编辑 SOP */
export function saveIntelliSopDefinition(payload: IntelliSopDefinition) {
  if (USE_MOCK) return mockResponse(() => saveSopDefinitionMock(payload))
  return request.post<IntelliSopDefinition>({ url: '/intelligent-sop/sops/save', data: payload })
}

/** SOP 编排列表 */
export function fetchIntelliSopOrchestrations() {
  if (USE_MOCK) return mockResponse(() => fetchOrchestrationItemsMock())
  return request.get<IntelliSopOrchestrationItem[]>({ url: '/intelligent-sop/orchestrations' })
}

/** 保存编排 */
export function saveIntelliSopOrchestration(payload: IntelliSopOrchestrationItem) {
  if (USE_MOCK) return mockResponse(() => saveOrchestrationItemMock(payload))
  return request.post<IntelliSopOrchestrationItem>({
    url: '/intelligent-sop/orchestrations/save',
    data: payload
  })
}

/** 策略执行任务（提醒时刻生成） */
export function fetchIntelliSopExecutions() {
  if (USE_MOCK) return mockResponse(() => fetchExecutionTasksMock())
  return request.get<IntelliSopExecutionTask[]>({ url: '/intelligent-sop/executions' })
}

/** 审核通过 */
export function approveIntelliSopExecution(id: string, copyDraft?: string) {
  if (USE_MOCK) return mockResponse(() => approveExecutionMock(id, copyDraft))
  return request.post({ url: '/intelligent-sop/execution/approve', data: { id, copyDraft } })
}

/** 一键发送 */
export function sendIntelliSopExecution(id: string, copyDraft?: string) {
  if (USE_MOCK) return mockResponse(() => sendExecutionMock(id, copyDraft))
  return request.post({ url: '/intelligent-sop/execution/send', data: { id, copyDraft } })
}

/** 一句指令修订文案 */
export function regenerateIntelliSopCopy(instruction: string, textMaterialId: string) {
  if (USE_MOCK) return mockResponse(() => regenerateCopyMock(instruction, textMaterialId))
  return request.post<string>({
    url: '/intelligent-sop/copy/regenerate',
    data: { instruction, textMaterialId }
  })
}

/** 执行总览：今日落点卡片 + 期次累计明细 */
export function fetchIntelliSopExecOverview() {
  if (USE_MOCK) return mockResponse(() => fetchExecOverviewMock())
  return request.get<SopExecOverviewData>({ url: '/intelligent-sop/exec-overview' })
}

/** 执行情况报表 */
export function fetchIntelliSopExecutionReport() {
  if (USE_MOCK) return mockResponse(() => fetchExecutionReportMock())
  return request.get<IntelliSopExecutionReportRow[]>({ url: '/intelligent-sop/execution-report' })
}

/**
 * 执行报表中心 · 模板执行层 + 内容装配层汇总（Mock 原型）
 */
export function fetchIntelliSopReportDashboard() {
  if (USE_MOCK) return mockResponse(() => fetchReportDashboardMock())
  return request.get<SopReportDashboardData>({ url: '/intelligent-sop/report-dashboard' })
}

/** 看板原型结构（静态） */
export function fetchDashboardProtos() {
  if (USE_MOCK) return mockResponse(() => DASHBOARD_PROTOS)
  return request.get<DashboardProtoItem[]>({ url: '/intelligent-sop/dashboard-protos' })
}

/** 句子式 SOP 模板列表 */
export function fetchIntelliSopTemplates() {
  if (USE_MOCK) return mockResponse(() => fetchTemplatesMock())
  return request.get<IntelliSopTemplate[]>({ url: '/intelligent-sop/templates' })
}

/** 模板详情（含天/子任务） */
export function fetchIntelliSopTemplateDetail(id: string) {
  if (USE_MOCK) return mockResponse(() => fetchTemplateDetailMock(id))
  return request.get<IntelliSopTemplate>({ url: `/intelligent-sop/templates/${id}` })
}

/** 保存模板（含子任务树） */
export function saveIntelliSopTemplate(payload: IntelliSopTemplate) {
  if (USE_MOCK) return mockResponse(() => saveTemplateMock(payload))
  return request.post<IntelliSopTemplate>({ url: '/intelligent-sop/templates/save', data: payload })
}

/** 启用 / 禁用 SOP 模板 */
export function updateIntelliSopTemplateStatus(id: string, status: SopDefStatus) {
  if (USE_MOCK) return mockResponse(() => setIntelliSopTemplateStatusMock(id, status))
  return request.post<IntelliSopTemplate>({
    url: '/intelligent-sop/templates/status',
    data: { id, status }
  })
}

/** 批量启用 / 禁用 SOP 模板 */
export function batchUpdateIntelliSopTemplateStatus(ids: string[], status: SopDefStatus) {
  if (USE_MOCK) return mockResponse(() => batchSetIntelliSopTemplateStatusMock(ids, status))
  return request.post<IntelliSopTemplate[]>({
    url: '/intelligent-sop/templates/batch-status',
    data: { ids, status }
  })
}

/** 删除 SOP 模板（仅禁用且无生成任务可删） */
export function deleteIntelliSopTemplate(id: string) {
  if (USE_MOCK) return mockResponse(() => deleteTemplateMock(id))
  return request.post({ url: '/intelligent-sop/templates/delete', data: { id } })
}

/** 批量启用 / 禁用 SOP 实例（禁用后不再自动生成子任务） */
export function batchUpdateIntelliSopPlanEnabled(ids: string[], enabled: boolean) {
  if (USE_MOCK) return mockResponse(() => batchSetIntelliSopPlanEnabledMock(ids, enabled))
  return request.post<IntelliSopPlanInstance[]>({
    url: '/intelligent-sop/plans/batch-enabled',
    data: { ids, enabled }
  })
}

/** 从模板生成 SOP 实例（群发计划） */
export function generateIntelliSopPlan(templateId: string, name: string, startAt: string) {
  if (USE_MOCK) return mockResponse(() => generatePlanFromTemplateMock(templateId, name, startAt))
  return request.post<IntelliSopPlanInstance>({
    url: '/intelligent-sop/plans/generate',
    data: { templateId, name, startAt }
  })
}

/** SOP 实例列表（含发送统计汇总） */
export function fetchIntelliSopPlans() {
  if (USE_MOCK) return mockResponse(() => fetchPlansMock())
  return request.get<IntelliSopPlanInstance[]>({ url: '/intelligent-sop/plans' })
}

/** SOP 发送任务（子任务维度） */
export function fetchIntelliSopSubTaskSendList() {
  if (USE_MOCK) return mockResponse(() => fetchSubTaskSendListMock())
  return request.get<IntelliSopSubTaskSendRow[]>({ url: '/intelligent-sop/sub-task-sends' })
}

/** 审核发送内容并写回本任务 */
export function saveIntelliSopSubTaskReview(id: string, contents: SopSendContentPiece[]) {
  if (USE_MOCK) return mockResponse(() => saveSubTaskSendReviewMock(id, contents))
  return request.post<{ reviewedAt: string; sendContents?: SopSendContentPiece[] }>({
    url: '/intelligent-sop/sub-task-sends/review',
    data: { id, contents }
  })
}

/** 取消发送（支持聚合行 id，可批量）· 取消原因分类必填，原因说明选填（留空回退为分类文案） */
export function cancelIntelliSopSubTaskSend(
  ids: string[],
  reason: string,
  reasonType?: SopRecipientCancelReason
) {
  if (USE_MOCK) return mockResponse(() => cancelSubTaskSendMock(ids, { reason, reasonType }))
  return request.post<{ cancelled: number; cancelledAt: string }>({
    url: '/intelligent-sop/sub-task-sends/cancel',
    data: { ids, reason, reasonType }
  })
}

/** 客户明细 · 批量取消发送（按客户明细 id）· 取消原因分类必填，原因说明选填（留空回退为分类文案） */
export function cancelIntelliSopRecipientDeliveries(
  ids: string[],
  reason: string,
  reasonType?: SopRecipientCancelReason
) {
  if (USE_MOCK)
    return mockResponse(() => cancelRecipientDeliveriesMock(ids, { reason, reasonType }))
  return request.post<{ cancelled: number; cancelledAt: string }>({
    url: '/intelligent-sop/recipients/cancel',
    data: { ids, reason, reasonType }
  })
}

/** 实例详情：子任务执行统计 + 模板预览 */
export function fetchIntelliSopPlanDetail(id: string) {
  if (USE_MOCK) return mockResponse(() => fetchPlanDetailMock(id))
  return request.get<IntelliSopPlanDetailResult>({ url: `/intelligent-sop/plans/${id}` })
}

/** 执行报表 · 任务明细行（按 SOP+任务聚合，可含多期次） */
export type IntelliSopTaskReportRow = IntelliSopPlanTaskRun & {
  planName: string
  termName: string
  termNames?: string[]
  planIds?: string[]
  runIds?: string[]
  /** 适用部门（学员负责销售所属） */
  deptNames?: string
  deptNameList?: string[]
  /** 本行负责的单个部门（多部门拆行） */
  deptScope?: string
}

/** 执行报表 · 全量任务明细 */
export function fetchIntelliSopAllPlanTaskRuns() {
  if (USE_MOCK) return mockResponse<IntelliSopTaskReportRow[]>(() => fetchAllPlanTaskRunsMock())
  return request.get<IntelliSopTaskReportRow[]>({ url: '/intelligent-sop/plans/task-runs' })
}

/**
 * 某一子任务下每位客户的发送情况。
 * @param runIds 聚合行可传入多个底层 taskRun id，合并客户明细
 */
export function fetchIntelliSopPlanTaskRecipients(
  planId: string,
  taskRunId: string,
  runIds?: string[],
  /** 聚合行按执行组拆行时传入部门，明细随之收敛，与行「目标客户数」一致 */
  dept?: string
) {
  if (USE_MOCK) return mockResponse(() => fetchPlanTaskRecipientsMock(planId, taskRunId, runIds, dept))
  return request.get<IntelliSopRecipientDelivery[]>({
    url: `/intelligent-sop/plans/${planId}/tasks/${taskRunId}/recipients`,
    params: {
      ...(runIds?.length ? { runIds: runIds.join(',') } : {}),
      ...(dept ? { dept } : {})
    }
  })
}

/* ------------------------------------------------------------------ *
 * 素材库 × AI 中台（Harness）对接
 * ------------------------------------------------------------------ */

/** 当前员工在中台的草稿会话列表（中台服务端按 userId 隔离） */
export function fetchHarnessDraftSessions(userId: string) {
  if (USE_MOCK) return mockResponse(() => fetchHarnessDraftSessionsMock(userId))
  return request.get<HarnessDraftSession[]>({ url: '/intelligent-sop/harness/draft-sessions', params: { userId } })
}

/** 新建 / 复用一条草稿会话 */
export function createHarnessDraftSession(input: {
  userId: string
  userName: string
  kind: HarnessMaterialKind
  title: string
}) {
  if (USE_MOCK) return mockResponse(() => createHarnessDraftSessionMock(input))
  return request.post<HarnessDraftSession>({ url: '/intelligent-sop/harness/draft-sessions', data: input })
}

/** 追加一轮对话（每次发送都写中台服务端，故关掉对话框内容仍在） */
export function appendHarnessTurn(draftSessionId: string, turn: Omit<HarnessChatTurn, 'id'>) {
  if (USE_MOCK) return mockResponse(() => appendHarnessTurnMock(draftSessionId, turn))
  return request.post<HarnessDraftSession>({
    url: `/intelligent-sop/harness/draft-sessions/${draftSessionId}/turns`,
    data: turn
  })
}

/** 中台组装回调载荷（仅 5 个字段） */
export function buildHarnessCallbackPayload(input: {
  draftSessionId: string
  kind: HarnessMaterialKind
  content: string
  operatorUserId: string
}) {
  if (USE_MOCK) return mockResponse(() => buildHarnessCallbackPayloadMock(input))
  return request.post<HarnessCallbackPayload>({
    url: '/intelligent-sop/harness/build-callback',
    data: input
  })
}

/** CRM 侧接收中台回调：仅建「待确认单」，不直接落素材表 */
export function receiveHarnessCallback(payload: HarnessCallbackPayload) {
  if (USE_MOCK) return mockResponse(() => receiveHarnessCallbackMock(payload))
  return request.post<HarnessCallbackResult>({
    url: '/intelligent-sop/harness/callback',
    data: payload
  })
}

/** 当前员工的待确认回填单 */
export function fetchHarnessPendingFills(userId: string) {
  if (USE_MOCK) return mockResponse(() => fetchHarnessPendingFillsMock(userId))
  return request.get<HarnessPendingFill[]>({ url: '/intelligent-sop/harness/pending-fills', params: { userId } })
}

/** 人工确认入库后回写待确认单 */
export function consumeHarnessPendingFill(pendingId: string, materialId: string) {
  if (USE_MOCK) return mockResponse(() => consumeHarnessPendingFillMock(pendingId, materialId))
  return request.post<HarnessPendingFill | null>({
    url: `/intelligent-sop/harness/pending-fills/${pendingId}/consume`,
    data: { materialId }
  })
}

/** 人工丢弃待确认单 */
export function discardHarnessPendingFill(pendingId: string) {
  if (USE_MOCK) return mockResponse(() => discardHarnessPendingFillMock(pendingId))
  return request.post<HarnessPendingFill | null>({
    url: `/intelligent-sop/harness/pending-fills/${pendingId}/discard`
  })
}

/** 回调日志（开发联调核对幂等） */
export function fetchHarnessCallbackLogs() {
  if (USE_MOCK) return mockResponse(() => [...harnessCallbackLogs])
  return request.get<HarnessCallbackLogRow[]>({ url: '/intelligent-sop/harness/callback-logs' })
}

/** Skill 两层清单 */
export function fetchHarnessSkills() {
  if (USE_MOCK) return mockResponse(() => [...HARNESS_SKILLS])
  return request.get<HarnessSkillItem[]>({ url: '/intelligent-sop/harness/skills' })
}
