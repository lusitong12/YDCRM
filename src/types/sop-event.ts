/** 销售 SOP · 事件配置 */

export type SopEnableStatus = 'enabled' | 'disabled'

export type SopEventType =
  | 'task_status'
  | 'time'
  | 'live_room'
  | 'course'
  | 'claim_indicator'
  | 'ai_capture'
  | 'agent'

/** Agent 事件触发条件（可扩展） */
export type AgentFailAction = 'qa_agent_fail'

export type TaskStatusTrigger = 'completed' | 'incomplete'

export type TimeAnchor =
  | 'after_task'
  | 'lesson1_start'
  | 'lesson2_start'
  | 'lesson1_end'
  | 'lesson2_end'
  | 'daily_fixed'

export type TimeOffsetMode = 'before' | 'after' | 'now'

export type TimeUnit = 'second' | 'minute' | 'hour' | 'day'

export type LiveLesson = 'lesson1' | 'lesson2'
export type LiveAction = 'exit' | 'enter' | 'not_enter'

export type CourseStatusKind = 'attend' | 'book' | 'homework'
export type CourseStatusValue =
  | 'attended'
  | 'not_attended'
  | 'booked'
  | 'not_booked'
  | 'done'
  | 'not_done'

export type ClaimStatus = 'all_claimed' | 'all_unclaimed' | 'partial'

export interface SopEventTrigger {
  /** 任务状态 */
  taskStatus?: TaskStatusTrigger
  overdueEnabled?: boolean
  overdueOffset?: number
  overdueUnit?: TimeUnit
  /** 时间类 */
  timeAnchor?: TimeAnchor
  timeMode?: TimeOffsetMode
  timeOffset?: number
  timeUnit?: TimeUnit
  dailyTime?: string
  /** 直播间 */
  liveLesson?: LiveLesson
  liveAction?: LiveAction
  liveOffset?: number
  liveUnit?: TimeUnit
  /** 课程相关 */
  courseLesson?: LiveLesson
  courseStatusKind?: CourseStatusKind
  courseStatusValue?: CourseStatusValue
  /** 领指标 */
  indicatorIds?: string[]
  indicatorNames?: string[]
  claimStatus?: ClaimStatus
  /** AI 捕捉 */
  aiAction?: string
  /** Agent 事件 */
  agentAction?: AgentFailAction
}

export interface SopEventItem {
  id: number
  name: string
  eventType: SopEventType
  summary: string
  status: SopEnableStatus
  trigger: SopEventTrigger
  triggerSummary: string
  referencedBySop: boolean
  referencedByEnabledSop: boolean
  updateBy: string
  updateTime: string
  createTime: string
}

export const EVENT_TYPE_LABEL: Record<SopEventType, string> = {
  task_status: '任务状态事件',
  time: '时间类事件',
  live_room: '直播间相关事件',
  course: '课程相关事件',
  claim_indicator: '领指标事件',
  ai_capture: 'AI行为捕捉事件',
  agent: 'Agent事件'
}

export const AGENT_ACTION_LABEL: Record<AgentFailAction, string> = {
  qa_agent_fail: '答疑agent处理失败'
}

export const EVENT_TYPE_ORDER: SopEventType[] = [
  'task_status',
  'time',
  'live_room',
  'course',
  'claim_indicator',
  'ai_capture',
  'agent'
]

const UNIT_LABEL: Record<TimeUnit, string> = {
  second: '秒',
  minute: '分',
  hour: '小时',
  day: '天'
}

const ANCHOR_LABEL: Record<TimeAnchor, string> = {
  after_task: '任务触发后',
  lesson1_start: '第1节开课时间',
  lesson2_start: '第2节开课时间',
  lesson1_end: '第1节结课时间',
  lesson2_end: '第2节结课时间',
  daily_fixed: '每天固定时间'
}

/** 生成触发条件摘要文案 */
export function summarizeEventTrigger(
  eventType: SopEventType,
  trigger: SopEventTrigger
): string {
  if (eventType === 'task_status') {
    if (trigger.taskStatus === 'completed') return '任务完成'
    if (trigger.taskStatus === 'incomplete') {
      if (trigger.overdueEnabled && trigger.overdueOffset != null && trigger.overdueUnit) {
        return `任务未完成（逾期：触发任务后${trigger.overdueOffset}${UNIT_LABEL[trigger.overdueUnit]}）`
      }
      return '任务未完成'
    }
  }
  if (eventType === 'time') {
    if (trigger.timeAnchor === 'daily_fixed') {
      return `每天固定时间 ${trigger.dailyTime || ''}`
    }
    const anchor = trigger.timeAnchor ? ANCHOR_LABEL[trigger.timeAnchor] : ''
    if (trigger.timeMode === 'now') return `${anchor}此刻`
    const mode = trigger.timeMode === 'before' ? '前' : '后'
    return `${anchor}${mode}${trigger.timeOffset ?? ''}${trigger.timeUnit ? UNIT_LABEL[trigger.timeUnit] : ''}`
  }
  if (eventType === 'live_room') {
    const lesson = trigger.liveLesson === 'lesson2' ? '第二节课' : '第一节课'
    if (trigger.liveAction === 'enter') return `${lesson}·进入直播间`
    if (trigger.liveAction === 'not_enter') return `${lesson}·未进入直播间`
    return `${lesson}·退出直播间${trigger.liveOffset ?? ''}${trigger.liveUnit ? UNIT_LABEL[trigger.liveUnit] : ''}`
  }
  if (eventType === 'course') {
    const lesson = trigger.courseLesson === 'lesson2' ? '第二节课' : '第一节课'
    const map: Record<string, string> = {
      attended: '已到课',
      not_attended: '未到课',
      booked: '已约课',
      not_booked: '未约课',
      done: '已作业',
      not_done: '未作业'
    }
    return `${lesson}·${map[trigger.courseStatusValue || ''] || ''}`
  }
  if (eventType === 'claim_indicator') {
    const names = (trigger.indicatorNames || []).join('、')
    const st =
      trigger.claimStatus === 'all_claimed'
        ? '全部已领'
        : trigger.claimStatus === 'all_unclaimed'
          ? '全部未领'
          : '部分领取'
    return `${names}（${st}）`
  }
  if (eventType === 'ai_capture') return trigger.aiAction || ''
  if (eventType === 'agent') {
    return trigger.agentAction ? AGENT_ACTION_LABEL[trigger.agentAction] : ''
  }
  return '未配置'
}
