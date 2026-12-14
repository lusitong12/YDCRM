/** 企微侧-客响超时提醒示意类型 */

export type UrgeSource = 'system' | 'leader'
export type UrgeCardStatus = 'pending' | 'urged' | 'noNeed'
export type UrgeRecordStatus = 'sent' | 'noNeed'

export interface WecomTimeoutEmployee {
  name: string
  jobNo: string
  customerCount: number
  /** 是否仍有超时未回复（催办时判断） */
  hasTimeout: boolean
}

export interface WecomWaitingCustomer {
  nickname: string
  waitMinutes: number
}

export interface WecomLeaderCard {
  id: string
  /** 场景：员工数大于5 / 小于等于5 */
  scene: 'gt5' | 'lte5'
  employees: WecomTimeoutEmployee[]
  status: UrgeCardStatus
  pushTime: string
}

export interface WecomEmployeeUrgeMsg {
  id: string
  scene: 'gt5' | 'lte5'
  customers: WecomWaitingCustomer[]
  pushTime: string
}

export interface WecomUrgeRecord {
  id: number
  urgeBy: string
  employeeName: string
  employeeJobNo: string
  remindTime: string
  source: UrgeSource
  status: UrgeRecordStatus
}

export const URGE_SOURCE_LABEL: Record<UrgeSource, string> = {
  system: '系统自动',
  leader: '领导手动'
}

export const URGE_STATUS_LABEL: Record<UrgeRecordStatus, string> = {
  sent: '已催办',
  noNeed: '无需催办'
}

export const CARD_STATUS_LABEL: Record<UrgeCardStatus, string> = {
  pending: '立即催办',
  urged: '已催办',
  noNeed: '无需催办'
}

/** 领导卡片正文（PRD 文案规则） */
export function formatLeaderCardBody(card: WecomLeaderCard) {
  const total = card.employees.length
  const sorted = [...card.employees].sort((a, b) => b.customerCount - a.customerCount)
  const show = sorted.slice(0, 5)
  const list = show.map((e) => `${e.name}（${e.jobNo}） - ${e.customerCount}位客户`).join('、')
  if (total > 5) {
    return `【系统提醒】您团队有${total}位员工超时未回复。\n前5位员工为：${list}。`
  }
  return `【系统提醒】您团队有${total}位员工超时未回复。\n员工为：${list}。`
}

/** 员工催办正文（PRD 文案规则） */
export function formatEmployeeUrgeBody(customers: WecomWaitingCustomer[]) {
  const total = customers.length
  const sorted = [...customers].sort((a, b) => b.waitMinutes - a.waitMinutes)
  const show = sorted.slice(0, 5)
  const list = show.map((c) => `${c.nickname} - 等待 ${c.waitMinutes}分钟`).join('、')
  if (total > 5) {
    return `【领导催办】您有${total}位客户等待回复，请您尽快回复，避免长时间未回复降低客户满意度。\n前5位等待客户为：\n${list}。`
  }
  return `【领导催办】您有${total}位客户等待回复，请您尽快回复，避免长时间未回复降低客户满意度。\n等待客户为：\n${list}。`
}
