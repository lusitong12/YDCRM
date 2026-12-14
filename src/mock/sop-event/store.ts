import type { SopEventItem } from '@/types/sop-event'

export const sopEventDb: { list: SopEventItem[] } = {
  list: [
    {
      id: 1,
      name: '开课前2小时',
      eventType: 'time',
      summary: '第1节开课时间前2小时触发，用于约课外呼。',
      status: 'enabled',
      trigger: {
        timeAnchor: 'lesson1_start',
        timeMode: 'before',
        timeOffset: 2,
        timeUnit: 'hour'
      },
      triggerSummary: '第1节开课时间前2小时',
      referencedBySop: true,
      referencedByEnabledSop: true,
      updateBy: '鲁思彤',
      updateTime: '2026-07-20 10:00:00',
      createTime: '2026-07-12 09:00:00'
    },
    {
      id: 2,
      name: '外呼任务完成',
      eventType: 'task_status',
      summary: '关联外呼行为完成时触发。',
      status: 'enabled',
      trigger: { taskStatus: 'completed' },
      triggerSummary: '任务完成',
      referencedBySop: false,
      referencedByEnabledSop: false,
      updateBy: '鲁思彤',
      updateTime: '2026-07-19 11:00:00',
      createTime: '2026-07-12 09:10:00'
    },
    {
      id: 3,
      name: '退出直播间30分钟',
      eventType: 'live_room',
      summary: '客户离开直播间30分钟后触发催回。',
      status: 'disabled',
      trigger: {
        liveLesson: 'lesson1',
        liveAction: 'exit',
        liveOffset: 30,
        liveUnit: 'minute'
      },
      triggerSummary: '第一节课·退出直播间30分',
      referencedBySop: false,
      referencedByEnabledSop: false,
      updateBy: '任希永',
      updateTime: '2026-07-16 15:00:00',
      createTime: '2026-07-13 10:00:00'
    },
    {
      id: 4,
      name: '表达对高精尖因子认可',
      eventType: 'ai_capture',
      summary: 'AI捕捉到客户表达认可时触发。',
      status: 'enabled',
      trigger: { aiAction: '表达对高精尖因子认可' },
      triggerSummary: '表达对高精尖因子认可',
      referencedBySop: false,
      referencedByEnabledSop: false,
      updateBy: '鲁思彤',
      updateTime: '2026-07-18 09:30:00',
      createTime: '2026-07-14 10:00:00'
    },
    {
      id: 5,
      name: '答疑Agent失败兜底',
      eventType: 'agent',
      summary: '答疑Agent处理失败时生成人工待办，推送给对应销售。',
      status: 'enabled',
      trigger: { agentAction: 'qa_agent_fail' },
      triggerSummary: '答疑agent处理失败',
      referencedBySop: true,
      referencedByEnabledSop: true,
      updateBy: '鲁思彤',
      updateTime: '2026-07-20 14:00:00',
      createTime: '2026-07-07 10:00:00'
    },
    {
      id: 6,
      name: '第一节课未到课',
      eventType: 'course',
      summary: '第一节课未到课时触发跟进。',
      status: 'enabled',
      trigger: {
        courseLesson: 'lesson1',
        courseStatusKind: 'attend',
        courseStatusValue: 'not_attended'
      },
      triggerSummary: '第一节课·未到课',
      referencedBySop: false,
      referencedByEnabledSop: false,
      updateBy: '鲁思彤',
      updateTime: '2026-07-21 10:00:00',
      createTime: '2026-07-15 09:00:00'
    },
    {
      id: 7,
      name: '指标全部未领',
      eventType: 'claim_indicator',
      summary: '指定指标全部未领取时触发提醒。',
      status: 'enabled',
      trigger: {
        indicatorIds: ['ind_1', 'ind_3'],
        indicatorNames: ['指标1', '量化掘金体验指标'],
        claimStatus: 'all_unclaimed'
      },
      triggerSummary: '指标1、量化掘金体验指标（全部未领）',
      referencedBySop: false,
      referencedByEnabledSop: false,
      updateBy: '鲁思彤',
      updateTime: '2026-07-21 11:00:00',
      createTime: '2026-07-15 09:30:00'
    }
  ]
}

/** 可赠送指标 Mock */
export const indicatorOptions = [
  { id: 'ind_1', name: '指标1' },
  { id: 'ind_2', name: '指标2' },
  { id: 'ind_3', name: '量化掘金体验指标' }
]
