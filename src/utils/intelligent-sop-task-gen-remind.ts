import dayjs from 'dayjs'
import { normalizeTaskGenRemindConfig } from '@/constants/intelligent-sop-task-gen-remind'
import type { SopTaskGenRemindConfig, SopTemplateTaskSchedule } from '@/types/intelligent-sop'
import { normalizeTagTimeOffsetUnit } from '@/utils/intelligent-sop-schedule'

/** 从子任务调度解析当日发送时刻（Mock：固定时间取 clockTime） */
export function resolveTaskSendDateTime(serviceDate: string, schedule: SopTemplateTaskSchedule) {
  const date = serviceDate.slice(0, 10)
  if (schedule.anchor === 'plan_start') {
    const t = schedule.clockTime || '10:00:00'
    return dayjs(`${date} ${t}`)
  }
  if (schedule.anchor === 'tag_time') {
    const v = Math.max(0, schedule.tagTimeOffsetValue ?? 0)
    const unit = normalizeTagTimeOffsetUnit(schedule.tagTimeOffsetUnit)
    // Mock：打标签时刻按服务日 00:00，再叠加「后 x 秒/分/小时」
    const base = dayjs(`${date} 00:00:00`)
    if (unit === 'second') return base.add(v, 'second')
    if (unit === 'hour') return base.add(v, 'hour')
    return base.add(v, 'minute')
  }
  const base = dayjs(`${date} 14:00:00`)
  const offset = schedule.courseOffsetMinutes ?? 0
  return base.add(offset, 'minute')
}

/** 计算「子任务内容生成提醒」时刻 */
export function computeContentGenRemindAt(
  remindConfig: SopTaskGenRemindConfig | undefined,
  sendAt: dayjs.Dayjs
) {
  const cfg = normalizeTaskGenRemindConfig(remindConfig)
  if (cfg.mode === 'daily_fixed') {
    const clock = cfg.dailyClock || '09:00:00'
    return dayjs(`${sendAt.format('YYYY-MM-DD')} ${clock}`)
  }
  const amount = cfg.offsetValue ?? 2
  const unit = cfg.offsetUnit === 'minute' ? 'minute' : 'hour'
  return sendAt.subtract(amount, unit)
}

export function formatDateTime(d: dayjs.Dayjs) {
  return d.format('YYYY-MM-DD HH:mm')
}
