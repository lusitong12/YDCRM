import type { SopBehaviorItem } from '@/types/sop-behavior'

export const sopBehaviorDb: { list: SopBehaviorItem[] } = {
  list: [
    {
      id: 1,
      sort: 1,
      name: '外呼任务',
      handlerRole: 'manual',
      behaviorType: 'outbound_call',
      summary: '开课前对客户进行外呼确认到课意向，通话达标后自动完成任务。',
      status: 'enabled',
      metricType: 'call_duration',
      conditionRule: { operator: 'gte', offset: 60, unit: 'second' },
      referencedBySop: true,
      referencedByEnabledSop: true,
      updateBy: '鲁思彤',
      updateTime: '2026-07-20 10:00:00',
      createTime: '2026-07-12 09:00:00'
    },
    {
      id: 2,
      sort: 2,
      name: '逾期打标',
      handlerRole: 'system',
      behaviorType: 'overdue_tag',
      summary: '任务逾期后系统自动为原任务打上逾期标签。',
      status: 'enabled',
      metricType: 'tag_overdue',
      referencedBySop: false,
      referencedByEnabledSop: false,
      updateBy: '鲁思彤',
      updateTime: '2026-07-18 14:20:00',
      createTime: '2026-07-12 09:10:00'
    },
    {
      id: 3,
      sort: 3,
      name: '取消任务',
      handlerRole: 'system',
      behaviorType: 'cancel_task',
      summary: '超时未完成时系统自动取消原任务。',
      status: 'disabled',
      metricType: 'auto_cancel',
      referencedBySop: false,
      referencedByEnabledSop: false,
      updateBy: '任希永',
      updateTime: '2026-07-15 11:00:00',
      createTime: '2026-07-12 09:20:00'
    },
    {
      id: 4,
      sort: 4,
      name: '催课外呼',
      handlerRole: 'manual',
      behaviorType: 'outbound_call',
      summary: '直播当天催到课外呼，通话时长满足条件即完成。',
      status: 'disabled',
      metricType: 'call_duration',
      conditionRule: { operator: 'gte', offset: 10, unit: 'second' },
      referencedBySop: false,
      referencedByEnabledSop: false,
      updateBy: '鲁思彤',
      updateTime: '2026-07-16 16:40:00',
      createTime: '2026-07-13 10:00:00'
    },
    {
      id: 5,
      sort: 5,
      name: '答疑人工兜底',
      handlerRole: 'manual',
      behaviorType: 'outbound_call',
      summary: '答疑Agent失败后由销售人工外呼跟进客户问题。',
      status: 'enabled',
      metricType: 'call_duration',
      conditionRule: { operator: 'gte', offset: 30, unit: 'second' },
      referencedBySop: true,
      referencedByEnabledSop: true,
      updateBy: '鲁思彤',
      updateTime: '2026-07-20 14:30:00',
      createTime: '2026-07-07 10:30:00'
    }
  ]
}
