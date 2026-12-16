/**
 * 企微侧 · SOP 素材变更提醒 Mock
 */

import type {
  WecomSopContentAuditCard,
  WecomSopContentAuditRecord,
  WecomSopMaterialNotifyCard,
  WecomSopMaterialNotifyRecord
} from '@/types/wecom-sop-material'

const seedCards: WecomSopMaterialNotifyCard[] = [
  {
    id: 'mat-notify-multi',
    sopName: '售后回访-私聊SOP',
    remindTo: 'SOP提醒人 · 李主管',
    status: 'pending',
    pushTime: '2026-12-15 14:20:00',
    changes: [
      {
        taskName: 'Day1 欢迎话术',
        materialTitle: '售后欢迎文本-通用版',
        materialKindLabel: '文本'
      },
      {
        taskName: 'Day1 欢迎话术',
        materialTitle: '欢迎配图-蓝色',
        materialKindLabel: '图片'
      },
      {
        taskName: 'Day3 跟进提醒',
        materialTitle: '跟进话术-标准',
        materialKindLabel: '文本'
      },
      {
        taskName: 'Day5 满意度问卷',
        materialTitle: '问卷引导语音-女声',
        materialKindLabel: '语音'
      },
      {
        taskName: 'Day7 结案话术',
        materialTitle: '结案感谢文本',
        materialKindLabel: '文本'
      },
      {
        taskName: 'Day7 结案话术',
        materialTitle: '结案配图',
        materialKindLabel: '图片'
      }
    ]
  },
  {
    id: 'mat-notify-few',
    sopName: '新客转化-私聊SOP',
    remindTo: 'SOP提醒人 · 王经理',
    status: 'pending',
    pushTime: '2026-12-15 15:05:00',
    changes: [
      {
        taskName: '开场破冰',
        materialTitle: '破冰话术-A',
        materialKindLabel: '文本'
      },
      {
        taskName: '产品亮点介绍',
        materialTitle: '亮点卡片图',
        materialKindLabel: '图片'
      },
      {
        taskName: '预约回电',
        materialTitle: '预约引导语音-男声',
        materialKindLabel: '语音'
      }
    ]
  },
  {
    id: 'mat-notify-one',
    sopName: '售后服务一部-独立SOP',
    remindTo: 'SOP提醒人 · 赵组长',
    status: 'pending',
    pushTime: '2026-12-15 16:00:00',
    changes: [
      {
        taskName: '异常安抚',
        materialTitle: '安抚话术-一部专用',
        materialKindLabel: '文本'
      }
    ]
  }
]

const seedRecords: WecomSopMaterialNotifyRecord[] = [
  {
    id: 1,
    sopName: '售后回访-私聊SOP',
    remindTo: '李主管',
    taskNames: 'Day1 欢迎话术、Day3 跟进提醒',
    materialTitles: '售后欢迎文本-通用版',
    pushTime: '2026-12-14 10:00:00',
    status: 'viewed'
  }
]

let cards: WecomSopMaterialNotifyCard[] = seedCards.map(cloneCard)
let records: WecomSopMaterialNotifyRecord[] = seedRecords.map((r) => ({ ...r }))
let nextRecordId = 2

function cloneCard(c: WecomSopMaterialNotifyCard): WecomSopMaterialNotifyCard {
  return {
    ...c,
    changes: c.changes.map((x) => ({ ...x }))
  }
}

/** 提醒卡片列表 */
export function getSopMaterialNotifyCardsMock() {
  return cards.map(cloneCard)
}

/** 推送记录 */
export function getSopMaterialNotifyRecordsMock() {
  return records.map((r) => ({ ...r }))
}

/** 点击「查看SOP」 */
export function viewSopMaterialNotifyMock(cardId: string) {
  const card = cards.find((c) => c.id === cardId)
  if (!card) throw { code: 404, message: '卡片不存在' }
  if (card.status === 'viewed') {
    return { cardId, status: 'viewed' as const }
  }
  card.status = 'viewed'
  records = [
    {
      id: nextRecordId++,
      sopName: card.sopName,
      remindTo: card.remindTo.replace(/^SOP提醒人\s*·\s*/, ''),
      taskNames: [...new Set(card.changes.map((c) => c.taskName))].join('、'),
      materialTitles: [...new Set(card.changes.map((c) => c.materialTitle))].join('、'),
      pushTime: card.pushTime,
      status: 'viewed'
    },
    ...records
  ]
  return { cardId, status: 'viewed' as const }
}

/** 重置示意数据 */
export function resetSopMaterialNotifyMock() {
  cards = seedCards.map(cloneCard)
  records = seedRecords.map((r) => ({ ...r }))
  nextRecordId = 2
  auditCards = seedAuditCards.map(cloneAuditCard)
  auditRecords = seedAuditRecords.map((r) => ({ ...r }))
  nextAuditRecordId = 2
  return true
}

const seedAuditCards: WecomSopContentAuditCard[] = [
  {
    id: 'audit-pending-1',
    sopName: '售后回访-私聊SOP',
    taskName: 'Day1 欢迎话术',
    executorName: '张三',
    auditorName: '李主管',
    planSendAt: '2026-12-15 18:00:00',
    status: 'pending',
    pushTime: '2026-12-15 17:30:00'
  },
  {
    id: 'audit-pending-2',
    sopName: '新客转化-私聊SOP',
    taskName: '开场破冰',
    executorName: '王五',
    auditorName: '王经理',
    planSendAt: '2026-12-15 19:00:00',
    status: 'pending',
    pushTime: '2026-12-15 17:45:00'
  },
  {
    id: 'audit-pending-3',
    sopName: '售后服务一部-独立SOP',
    taskName: '异常安抚',
    executorName: '赵六',
    auditorName: '赵组长',
    planSendAt: '2026-12-16 09:30:00',
    status: 'pending',
    pushTime: '2026-12-15 18:10:00'
  }
]

const seedAuditRecords: WecomSopContentAuditRecord[] = [
  {
    id: 1,
    sopName: '售后回访-私聊SOP',
    taskName: 'Day3 跟进提醒',
    auditorName: '李主管',
    pushTime: '2026-12-14 16:20:00',
    status: 'done'
  }
]

let auditCards: WecomSopContentAuditCard[] = seedAuditCards.map(cloneAuditCard)
let auditRecords: WecomSopContentAuditRecord[] = seedAuditRecords.map((r) => ({ ...r }))
let nextAuditRecordId = 2

function cloneAuditCard(c: WecomSopContentAuditCard): WecomSopContentAuditCard {
  return { ...c }
}

/** 内容审核卡片 */
export function getSopContentAuditCardsMock() {
  return auditCards.map(cloneAuditCard)
}

/** 内容审核推送记录 */
export function getSopContentAuditRecordsMock() {
  return auditRecords.map((r) => ({ ...r }))
}

/** 去审核（示意） */
export function handleSopContentAuditMock(cardId: string) {
  const card = auditCards.find((c) => c.id === cardId)
  if (!card) throw { code: 404, message: '卡片不存在' }
  if (card.status === 'done') {
    return { cardId, status: 'done' as const }
  }
  card.status = 'done'
  auditRecords = [
    {
      id: nextAuditRecordId++,
      sopName: card.sopName,
      taskName: card.taskName,
      auditorName: card.auditorName,
      pushTime: card.pushTime,
      status: 'done'
    },
    ...auditRecords
  ]
  return { cardId, status: 'done' as const }
}
