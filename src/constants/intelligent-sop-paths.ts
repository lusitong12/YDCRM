/** 消息触达一级菜单路由前缀（路径仍为 intelligent-sop） */
export const INTELLIGENT_SOP_BASE = '/intelligent-sop'

export const INTELLIGENT_SOP_OVERVIEW = `${INTELLIGENT_SOP_BASE}/overview`
export const INTELLIGENT_SOP_MATERIALS = `${INTELLIGENT_SOP_BASE}/materials`
/** 素材库 × AI 中台（Harness）对接 */
export const INTELLIGENT_SOP_HARNESS = `${INTELLIGENT_SOP_BASE}/harness`
export const INTELLIGENT_SOP_DEFINITION = `${INTELLIGENT_SOP_BASE}/sop`
export const INTELLIGENT_SOP_ORCHESTRATION = `${INTELLIGENT_SOP_BASE}/orchestration`
export const INTELLIGENT_SOP_PLANS = `${INTELLIGENT_SOP_BASE}/plans`
export const INTELLIGENT_SOP_EXECUTION = `${INTELLIGENT_SOP_BASE}/execution`
export const INTELLIGENT_SOP_REVIEW_SEND = `${INTELLIGENT_SOP_BASE}/review-send`
export const INTELLIGENT_SOP_REPORT = `${INTELLIGENT_SOP_BASE}/report`

export function intelligentSopExecutionBatchPath(id: string) {
  return `${INTELLIGENT_SOP_EXECUTION}/batch/${id}`
}