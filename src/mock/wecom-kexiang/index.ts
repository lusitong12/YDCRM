/**
 * 企微侧-客响超时提醒 Mock
 */

import type { WecomEmployeeUrgeMsg, WecomLeaderCard, WecomUrgeRecord } from '@/types/wecom-kexiang'

function nowStr() {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

const leaderCards: WecomLeaderCard[] = [
  {
    id: 'leader-gt5',
    scene: 'gt5',
    status: 'pending',
    pushTime: '2026-08-12 10:00:00',
    employees: [
      { name: '张三', jobNo: '10001', customerCount: 8, hasTimeout: true },
      { name: '李四', jobNo: '10002', customerCount: 6, hasTimeout: true },
      { name: '王五', jobNo: '10003', customerCount: 5, hasTimeout: true },
      { name: '赵六', jobNo: '10004', customerCount: 4, hasTimeout: true },
      { name: '钱七', jobNo: '10005', customerCount: 3, hasTimeout: true },
      { name: '孙八', jobNo: '10006', customerCount: 2, hasTimeout: true }
    ]
  },
  {
    id: 'leader-lte5',
    scene: 'lte5',
    status: 'pending',
    pushTime: '2026-08-12 10:05:00',
    employees: [
      { name: '周九', jobNo: '10007', customerCount: 3, hasTimeout: true },
      { name: '吴十', jobNo: '10008', customerCount: 2, hasTimeout: true },
      { name: '郑十一', jobNo: '10009', customerCount: 1, hasTimeout: true }
    ]
  },
  {
    id: 'leader-empty',
    scene: 'lte5',
    status: 'pending',
    pushTime: '2026-08-12 10:10:00',
    employees: [{ name: '冯十二', jobNo: '10010', customerCount: 0, hasTimeout: false }]
  }
]

const employeeMsgs: WecomEmployeeUrgeMsg[] = [
  {
    id: 'emp-gt5',
    scene: 'gt5',
    pushTime: '2026-08-12 10:01:00',
    customers: [
      { nickname: '张三', waitMinutes: 12 },
      { nickname: '李四', waitMinutes: 11 },
      { nickname: '王五', waitMinutes: 6 },
      { nickname: '赵六', waitMinutes: 5 },
      { nickname: '钱七', waitMinutes: 2 },
      { nickname: '孙八', waitMinutes: 1 }
    ]
  },
  {
    id: 'emp-lte5',
    scene: 'lte5',
    pushTime: '2026-08-12 10:06:00',
    customers: [
      { nickname: '小明', waitMinutes: 18 },
      { nickname: '小红', waitMinutes: 9 },
      { nickname: '小刚', waitMinutes: 4 }
    ]
  }
]

let urgeRecords: WecomUrgeRecord[] = [
  {
    id: 1,
    urgeBy: '系统自动提醒',
    employeeName: '张三',
    employeeJobNo: '10001',
    remindTime: '2026-08-12 09:30:00',
    source: 'system',
    status: 'sent'
  }
]

let nextRecordId = 2

/** 获取领导卡片列表 */
export function getWecomLeaderCardsMock() {
  return leaderCards.map((c) => ({
    ...c,
    employees: c.employees.map((e) => ({ ...e }))
  }))
}

/** 获取员工催办消息列表 */
export function getWecomEmployeeMsgsMock() {
  return employeeMsgs.map((m) => ({
    ...m,
    customers: m.customers.map((c) => ({ ...c }))
  }))
}

/** 获取催办记录 */
export function getWecomUrgeRecordsMock() {
  return [...urgeRecords].sort((a, b) => (a.remindTime < b.remindTime ? 1 : -1))
}

/**
 * 领导立即催办
 * @returns 更新后的卡片与是否真正发出催办
 */
export function urgeFromLeaderCardMock(cardId: string) {
  const card = leaderCards.find((c) => c.id === cardId)
  if (!card) throw new Error('卡片不存在')
  if (card.status !== 'pending') throw new Error('该卡片已处理')

  const targets = card.employees.filter((e) => e.hasTimeout && e.customerCount > 0)
  const time = nowStr()

  if (!targets.length) {
    card.status = 'noNeed'
    urgeRecords.push({
      id: nextRecordId++,
      urgeBy: '王领导',
      employeeName: card.employees.map((e) => e.name).join('、') || '-',
      employeeJobNo: '-',
      remindTime: time,
      source: 'leader',
      status: 'noNeed'
    })
    return { card: { ...card, employees: card.employees.map((e) => ({ ...e })) }, sent: false }
  }

  card.status = 'urged'
  targets.forEach((e) => {
    urgeRecords.push({
      id: nextRecordId++,
      urgeBy: '王领导',
      employeeName: e.name,
      employeeJobNo: e.jobNo,
      remindTime: time,
      source: 'leader',
      status: 'sent'
    })
  })

  return { card: { ...card, employees: card.employees.map((e) => ({ ...e })) }, sent: true }
}

/** 重置示意数据（演示用） */
export function resetWecomKexiangMock() {
  leaderCards.forEach((c) => {
    c.status = 'pending'
  })
  urgeRecords = [
    {
      id: 1,
      urgeBy: '系统自动提醒',
      employeeName: '张三',
      employeeJobNo: '10001',
      remindTime: '2026-08-12 09:30:00',
      source: 'system',
      status: 'sent'
    }
  ]
  nextRecordId = 2
}
