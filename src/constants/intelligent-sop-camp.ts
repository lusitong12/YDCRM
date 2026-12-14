/** 量化训练营 · 朋友圈运营样板（对齐整体规划 §九） */

export type CampPhaseKind = 'concept1' | 'concept_other' | 'sales' | 'rest'

export interface CampPhaseMeta {
  key: CampPhaseKind
  label: string
  hint: string
}

export const CAMP_PHASES: CampPhaseMeta[] = [
  { key: 'concept1', label: '理念1（D1）', hint: '三星策略 · 因子重要性 · 16 点直播' },
  { key: 'concept_other', label: '理念2～7 / 售卖', hint: '同有课日节奏 · 主题与分层阈值变化' },
  { key: 'sales', label: '售卖期', hint: '报价/未报价双版本 · 天擎转化' },
  { key: 'rest', label: '无课日', hint: '无 15:00～16:40 催课链' }
]

export interface CampRhythmSlot {
  time: string
  label: string
  audience: string
  /** 对应 mock 编排 id，空为仅示意 */
  orchId?: string
  phaseTags: CampPhaseKind[]
}

/** 有课日标准节奏（示意条） */
export const CAMP_DAY_RHYTHM: CampRhythmSlot[] = [
  { time: '08:00', label: '回放 / 早安 / 早评', audience: '全员', phaseTags: ['concept1', 'concept_other', 'sales'] },
  { time: '10:00', label: '理念灌输 / 引冒泡', audience: '全员 · 回复模板另库', orchId: 'orch-camp-10', phaseTags: ['concept1', 'concept_other'] },
  { time: '15:00', label: '看点 + 福利', audience: '全员', orchId: 'orch-camp-15', phaseTags: ['concept1', 'concept_other', 'sales'] },
  { time: '16:10', label: '开播提醒', audience: '未到课', orchId: 'orch-camp-1610', phaseTags: ['concept1', 'concept_other', 'sales'] },
  { time: '17:30', label: '用户分层 S/A/B/C', audience: '标签分层', orchId: 'orch-camp-1730s', phaseTags: ['concept1', 'concept_other', 'sales'] },
  { time: '19:10', label: '复播催课', audience: '分层 C 等', orchId: 'orch-camp-1910', phaseTags: ['concept1', 'concept_other'] },
  { time: '21:00', label: '回放 / 次日预告', audience: '全员', phaseTags: ['concept1', 'concept_other', 'sales'] }
]

export const CAMP_SCENE_SOP_ID = 'sop-camp'

export const CAMP_PROTO_IMAGE = '/sop-proto/intelligent-sop-camp-day-rhythm.png'