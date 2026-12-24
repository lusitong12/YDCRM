import dayjs from 'dayjs'
import type {
  IntelliSopPlanInstance,
  IntelliSopPlanTaskRun,
  SopSendContentPiece,
  IntelliSopRecipientDelivery,
  IntelliSopSubTaskSendRow,
  IntelliSopTemplate,
  SopRecipientCancelReason,
  SopTemplateDay,
  SopTemplateTask
} from '@/types/intelligent-sop'
import { SOP_RECIPIENT_CANCEL_REASON_LABEL } from '@/types/intelligent-sop'
import {
  canLeaderViewTemplateByStaffDepts,
  INTELLI_SOP_MOCK_VIEWER
} from '@/constants/intelligent-sop-mock-viewer'
import {
  defaultTemplateScope,
  normalizeTemplateScope,
  SOP_TEMPLATE_TERM_OPTIONS,
  termOptionMatchesTermTypes
} from '@/constants/intelligent-sop-template-scope'
import {
  execGroupFullLabel,
  expandCoverageToExecGroups
} from '@/constants/intelligent-sop-dept-tree'
import { isTermCompleted, isTermInProgress } from '@/constants/intelligent-sop-term-calendar'
import {
  defaultTaskGenRemindConfig,
  normalizeTaskGenRemindConfig
} from '@/constants/intelligent-sop-task-gen-remind'
import {
  computeContentGenRemindAt,
  formatDateTime,
  resolveTaskSendDateTime
} from '@/utils/intelligent-sop-task-gen-remind'
import { syncAutoSopGeneration } from '@/utils/intelligent-sop-auto-orchestrate'
import {
  ensureSendContentsWithMedia,
  normalizeSendContentPiece,
  sendPieceFromTemplateContent
} from '@/utils/intelligent-sop-send-content'
import {
  sopAnyRunOverdue,
  sopIsOverdue,
  sopReviewListStatus,
  sopSendOutcomeForReviewList
} from '@/utils/intelligent-sop-send-outcome'
import {
  defaultAudienceConfig,
  formatAudienceSummary,
  mockEstimateReach,
  normalizeAudienceConfig
} from '@/constants/sop-audience-filter'
import {
  formatTaskAudienceSummary,
  normalizeTaskAudienceExtra
} from '@/constants/sop-audience-task-extra'
import { defaultExecConfig } from '@/constants/intelligent-sop-exec-config'
import {
  formatSopInstanceDisplayName,
  normalizeInstanceNameSuffix
} from '@/constants/intelligent-sop-instance-name'
import {
  normalizeDayContentReview,
  resolveTaskNeedsReviewByMaterials
} from '@/constants/intelligent-sop-content-review'
import { createTemplateDay, normalizeTemplateDays } from '@/constants/intelligent-sop-day-schedule'
import {
  defaultTaskSchedule,
  normalizeTemplateTask,
  resolveSendTimeToken
} from '@/utils/intelligent-sop-schedule'
import { formatPlanTriggerCondition } from '@/utils/intelligent-sop-trigger-display'
import { derivePlanReportRegion } from '@/utils/intelligent-sop-report-region'
import { SOP_EXEC_DEPT_OPTIONS } from '@/constants/intelligent-sop-exec-depts'
import {
  resolveSopReviewerByGroup,
  sopReviewerSourceLabel
} from '@/constants/intelligent-sop-review-org'

/**
 * 更新人 / 更新部门 Mock 口径：
 * - 人工操作（新建、编辑、审核、取消等）统一记一个人名及其部门；
 * - 系统自动生成 / 自动流转的数据，更新人与更新部门均记「系统」。
 */
export const SOP_MOCK_UPDATER = '李敏'
export const SOP_MOCK_UPDATER_DEPT = '业务一部'
export const SOP_SYSTEM_UPDATER = '系统'

/** 递增以在 HMR 后强制重建种子（否则 templates.length 短路导致样例改不动） */
const SEED_VERSION = 12
let appliedSeedVersion = 0

const templates: IntelliSopTemplate[] = []
const plans: IntelliSopPlanInstance[] = []

/**
 * 模板适用部门 → 执行组（组层级）。
 * 选到业务部/销售部时自动展开为下属每个组，各自成一条数据、各归该组主管。
 */
function templateExecGroups(tpl?: IntelliSopTemplate | null): string[] {
  if (!tpl) return []
  const groupIds = expandCoverageToExecGroups(tpl.scope?.deptIds)
  const names = groupIds.map((id) => execGroupFullLabel(id)).filter(Boolean)
  return names.length ? names : [...SOP_EXEC_DEPT_OPTIONS]
}

/** 按执行组轮转分配（同一模板覆盖多个组时，客户落到各组） */
function pickDeliveryDept(groups: string[], seed: number) {
  if (!groups.length) return SOP_EXEC_DEPT_OPTIONS[0]
  return groups[seed % groups.length]
}

function deptNamesForRunIds(runIds: string[]): string[] {
  const idSet = new Set(runIds)
  return [
    ...new Set(
      deliveries.filter((d) => idSet.has(d.taskRunId) && d.deptName).map((d) => d.deptName)
    )
  ].sort((a, b) => a.localeCompare(b, 'zh-CN'))
}

function runsTouchingDept(runs: typeof taskRuns, dept: string) {
  return runs.filter((r) => deliveries.some((d) => d.taskRunId === r.id && d.deptName === dept))
}

function deliveryStatsForRunIds(runIds: string[], dept?: string) {
  let rows = deliveries.filter((d) => runIds.includes(d.taskRunId))
  if (dept) rows = rows.filter((d) => d.deptName === dept)
  if (rows.length) {
    return {
      targetTotal: rows.length,
      successCount: rows.filter((d) => d.status === 'success').length,
      failCount: rows.filter((d) => d.status === 'failed').length,
      /** 已失效：生成后、发送前 10 分钟冻结前不再满足圈选条件的客户（不发送，不计入成功/失败） */
      expiredCount: rows.filter((d) => d.status === 'expired').length,
      /** 已取消：人工在客户明细批量取消发送的客户（取消后不再发送） */
      cancelledCount: rows.filter((d) => d.status === 'cancelled').length
    }
  }
  const runs = taskRuns.filter((r) => runIds.includes(r.id))
  const scoped = dept ? runsTouchingDept(runs, dept) : runs
  return {
    targetTotal: scoped.reduce((n, r) => n + (r.targetTotal || 0), 0),
    successCount: scoped.reduce((n, r) => n + (r.successCount || 0), 0),
    failCount: scoped.reduce((n, r) => n + (r.failCount || 0), 0),
    expiredCount: scoped.reduce((n, r) => n + (r.expiredCount || 0), 0),
    cancelledCount: scoped.reduce((n, r) => n + (r.cancelledCount || 0), 0)
  }
}

function recomputeTaskStatsFromRuns(deptRuns: typeof taskRuns) {
  const generated = deptRuns.length
  const notRequired = deptRuns.filter((r) => r.contentConfirmStatus === 'not_required').length
  const reviewed = deptRuns.filter(
    (r) => r.contentConfirmStatus === 'confirmed' || r.contentConfirmStatus === 'skipped'
  ).length
  const executed = deptRuns.filter((r) => isTaskRunExecuted(r)).length
  const cancelled = deptRuns.filter((r) => r.status === 'cancelled').length
  const pendingReview = deptRuns.filter(
    (r) =>
      r.status !== 'cancelled' && (r.contentConfirmStatus === 'pending' || !r.contentConfirmStatus)
  ).length
  const awaitingSend = deptRuns.filter(
    (r) => r.status !== 'cancelled' && isTaskRunReviewed(r) && !isTaskRunExecuted(r)
  )
  const reviewDen = Math.max(0, generated - notRequired)
  return {
    generatedTaskCount: generated,
    notRequiredTaskCount: notRequired,
    reviewedTaskCount: reviewed,
    pendingReviewTaskCount: pendingReview,
    executedTaskCount: executed,
    cancelledTaskCount: cancelled,
    pendingExecuteTaskCount: awaitingSend.length,
    overduePendingTaskCount: awaitingSend.filter((r) => isTaskRunOverdueUnsent(r)).length,
    overdueExecutedTaskCount: deptRuns.filter((r) => isTaskRunOverdueExecuted(r)).length,
    reviewedRate: reviewDen ? Math.round((reviewed / reviewDen) * 100) : 0,
    executedRate: generated ? Math.round((executed / generated) * 100) : 0
  }
}

function buildPlanDeptSlice(
  plan: IntelliSopPlanInstance,
  dept: string,
  runs: typeof taskRuns
): IntelliSopPlanInstance {
  const deptRuns = runsTouchingDept(runs, dept)
  const runIds = deptRuns.map((r) => r.id)
  const touch = deliveryStatsForRunIds(runIds, dept)
  const taskStats = recomputeTaskStatsFromRuns(deptRuns)
  const slice: IntelliSopPlanInstance = {
    ...plan,
    deptScope: dept,
    deptNameList: [dept],
    deptNames: dept,
    targetTotal: touch.targetTotal,
    successCount: touch.successCount,
    failCount: touch.failCount,
    expiredCount: touch.expiredCount,
    cancelledCount: touch.cancelledCount,
    ...taskStats,
    totalTasks: plan.totalTasks,
    pendingTaskCount: Math.max(0, plan.totalTasks - taskStats.executedTaskCount)
  }
  if (touch.targetTotal > 0) {
    slice.customerSuccessRate = Math.round((touch.successCount / touch.targetTotal) * 100)
    slice.customerFailRate = Math.round((touch.failCount / touch.targetTotal) * 100)
  } else {
    slice.customerSuccessRate = 0
    slice.customerFailRate = 0
  }
  if (taskStats.executedTaskCount) {
    slice.overdueExecRate = Math.round(
      ((taskStats.overdueExecutedTaskCount ?? 0) / taskStats.executedTaskCount) * 100
    )
  }
  return slice
}

/**
 * 期次维度以「期次 + SOP」为唯一行：同一期次下多个 SOP 各占一行；
 * 多部门合并进适用部门字段，不再按部门拆行。
 *
 * 库存 SOP 不按期次拆行（一个 SOP 一行）：它的实例没有 termId，
 * 所以库存行的唯一键退化为 templateId，避免多个库存期次被误合并或错拆。
 */
function planRowKeyOf(plan: IntelliSopPlanInstance) {
  const isStock = plan.reportRegion === 'stock'
  if (isStock) return `stock|${plan.templateId || plan.templateName || plan.id}`
  return `${plan.termId || plan.termName || '—'}|${plan.templateId || plan.templateName || '—'}`
}

function expandPlanInstancesByDept(source: IntelliSopPlanInstance[]) {
  const byTermSop = new Map<string, IntelliSopPlanInstance>()
  for (const plan of source) {
    const key = planRowKeyOf(plan)
    const runs = taskRuns.filter((r) => r.planId === plan.id)
    const depts = deptNamesForRunIds(runs.map((r) => r.id))
    const mergedDepts = depts.length
      ? depts
      : plan.deptNameList?.length
        ? [...plan.deptNameList]
        : plan.deptNames
          ? String(plan.deptNames)
              .split(/[、,，]/)
              .map((s) => s.trim())
              .filter(Boolean)
          : []
    const hit = byTermSop.get(key)
    if (!hit) {
      byTermSop.set(key, {
        ...plan,
        deptScope: undefined,
        deptNameList: mergedDepts,
        deptNames: mergedDepts.length ? mergedDepts.join('、') : plan.deptNames
      })
      continue
    }
    // 同键极少见（重复生成）；合并部门与任务量示意
    const deptSet = new Set([...(hit.deptNameList || []), ...mergedDepts])
    hit.deptNameList = [...deptSet]
    hit.deptNames = hit.deptNameList.join('、')
    hit.totalTasks = (hit.totalTasks || 0) + (plan.totalTasks || 0)
    hit.executedTaskCount = (hit.executedTaskCount || 0) + (plan.executedTaskCount || 0)
    hit.targetTotal = (hit.targetTotal || 0) + (plan.targetTotal || 0)
    hit.successCount = (hit.successCount || 0) + (plan.successCount || 0)
    hit.failCount = (hit.failCount || 0) + (plan.failCount || 0)
    hit.expiredCount = (hit.expiredCount || 0) + (plan.expiredCount || 0)
    hit.cancelledCount = (hit.cancelledCount || 0) + (plan.cancelledCount || 0)
  }
  return [...byTermSop.values()]
}
const taskRuns: IntelliSopPlanTaskRun[] = []
const deliveries: IntelliSopRecipientDelivery[] = []

function task(
  dayIndex: number,
  partial: Omit<SopTemplateTask, 'sendTime' | 'schedule'> & {
    schedule?: SopTemplateTask['schedule']
    sendTime?: string
  }
): SopTemplateTask {
  const schedule = partial.schedule ?? defaultTaskSchedule(partial.sendTime ?? '10:00:00')
  return {
    ...partial,
    schedule,
    sendTime: partial.sendTime ?? resolveSendTimeToken(schedule, dayIndex),
    taskAudienceExtra: normalizeTaskAudienceExtra(partial.taskAudienceExtra)
  }
}

function buildCampDays(): SopTemplateDay[] {
  const day1Tasks = [
    task(1, {
      id: 'tt-d1-1',
      order: 1,
      name: '任务01',
      schedule: { anchor: 'plan_start', planTimeKind: 'day_clock', clockTime: '08:00:00' },
      contents: [
        {
          id: 'tc-1',
          kind: 'text' as const,
          materialId: 'm-camp-text-1',
          materialName: '理念1·08:00 私享会邀约',
          preview: '【口令666】今晚 16:00 私享会，请预留时间进房。'
        },
        {
          id: 'tc-2',
          kind: 'image' as const,
          materialId: 'm-camp-img-1',
          materialName: '倒计时福利图',
          preview: '/sop-materials/schedule-poster.svg'
        },
        {
          id: 'tc-2v',
          kind: 'video' as const,
          materialName: '理念课回放',
          preview: '/sop-materials/idea-class.webm'
        },
        {
          id: 'tc-2f',
          kind: 'file' as const,
          materialName: '产品说明.pdf',
          preview: '/sop-materials/product.pdf'
        }
      ]
    }),
    task(1, {
      id: 'tt-d1-2',
      order: 2,
      name: '任务02',
      schedule: { anchor: 'plan_start', planTimeKind: 'day_clock', clockTime: '10:00:00' },
      contentReviewMode: 'not_required',
      contents: [
        {
          id: 'tc-3',
          kind: 'text' as const,
          materialId: 'm-camp-text-2',
          materialName: '引冒泡提问',
          preview: '大家更关心「因子选哪个」还是「仓位怎么配」？'
        }
      ]
    }),
    task(1, {
      id: 'tt-d1-3',
      order: 3,
      name: '任务03',
      schedule: {
        anchor: 'course',
        courseEvent: 'lesson_start',
        courseOffsetMinutes: 10
      },
      contents: [
        {
          id: 'tc-4',
          kind: 'text' as const,
          materialId: 'm-camp-text-3',
          materialName: '未到课提醒',
          preview: '直播已开始，点此进房。'
        }
      ],
      taskAudienceExtra: {
        enabled: true,
        filterRows: [
          {
            id: 'f-attend-no',
            field: 'watch_status',
            operator: 'eq',
            value: '未到课',
            logicAfter: 'and'
          }
        ],
        estimatedReach: 186
      }
    }),
    task(1, {
      id: 'tt-d1-4',
      order: 4,
      name: '任务04',
      schedule: {
        anchor: 'course',
        courseEvent: 'lesson_end',
        courseOffsetMinutes: -15
      },
      contents: [
        {
          id: 'tc-5',
          kind: 'text' as const,
          materialId: 'm-camp-text-4',
          materialName: '分层S·定制平台',
          preview: '已满足学习阈值，开放定制平台体验入口。'
        }
      ],
      taskAudienceExtra: {
        enabled: true,
        filterRows: [
          {
            id: 'f-hw-done',
            field: 'homework_status',
            operator: 'eq',
            value: '做作业',
            stage: '理念期',
            lessonNo: 1,
            homeworkCorrect: 'correct',
            logicAfter: 'and'
          }
        ],
        estimatedReach: 248
      }
    }),
    task(1, {
      id: 'tt-d1-5',
      order: 5,
      name: '任务05·已审核逾期未发',
      schedule: { anchor: 'plan_start', planTimeKind: 'day_clock', clockTime: '09:00:00' },
      contents: [
        {
          id: 'tc-5-overdue',
          kind: 'text' as const,
          materialName: '逾期未发跟进话术',
          preview: '计划发送时间已过，请尽快完成触达。'
        }
      ]
    })
  ]
  const day2Tasks = [
    task(2, {
      id: 'tt-d2-1',
      order: 1,
      name: '任务01',
      schedule: { anchor: 'plan_start', planTimeKind: 'day_clock', clockTime: '09:10:00' },
      contents: [
        {
          id: 'tc-6',
          kind: 'text' as const,
          materialName: '盘前观点',
          preview: '今日结构机会与因子筛选思路…'
        }
      ]
    }),
    task(2, {
      id: 'tt-d2-2',
      order: 2,
      name: '任务02',
      schedule: { anchor: 'plan_start', planTimeKind: 'day_clock', clockTime: '09:10:00' },
      contents: [
        {
          id: 'tc-7',
          kind: 'text' as const,
          materialName: '文本话术',
          preview: '买卖点提示：您报名学习的目标是…智能盈利狙击系统…'
        },
        {
          id: 'tc-8',
          kind: 'image' as const,
          materialName: '课程海报',
          preview: '/sop-materials/course-poster.svg'
        },
        {
          id: 'tc-8v',
          kind: 'video' as const,
          materialName: '训练回放',
          preview: '/sop-materials/training-replay.webm'
        },
        {
          id: 'tc-8f',
          kind: 'file' as const,
          materialName: '服务说明.pdf',
          preview: '/sop-materials/service-agreement.pdf'
        }
      ]
    })
  ]
  const day1 = createTemplateDay(1, 0)
  day1.name = '开营当日触达'
  day1.schedule = { anchorType: 'plan_start_offset', planOffsetDays: 0 }
  day1.tasks = day1Tasks

  const day2 = createTemplateDay(2, 1)
  day2.name = '踢单第3课'
  day2.schedule = { anchorType: 'stage_lesson', courseStage: '踢单期', lessonIndex: 3 }
  day2.tasks = day2Tasks

  const day3 = createTemplateDay(3, 2)
  day3.name = '无课日关怀'
  day3.schedule = { anchorType: 'no_class_index', noClassIndex: 1 }
  day3.contentReviewDefault = 'not_required'
  day3.tasks = [
    task(3, {
      id: 'tt-d3-1',
      order: 1,
      name: '任务01',
      schedule: { anchor: 'plan_start', planTimeKind: 'day_clock', clockTime: '09:00:00' },
      contents: [
        {
          id: 'tc-9',
          kind: 'text' as const,
          materialName: '无课日祝福',
          preview: '周末愉快，附量化理念短片…'
        }
      ]
    })
  ]

  return [day1, day2, day3]
}

export function initTemplatePlanSeed() {
  if (templates.length && appliedSeedVersion === SEED_VERSION) return
  templates.length = 0
  plans.length = 0
  taskRuns.length = 0
  deliveries.length = 0
  appliedSeedVersion = SEED_VERSION

  const days = buildCampDays()
  const taskCount = days.reduce((n, d) => n + d.tasks.length, 0)

  const campAudience = normalizeAudienceConfig({
    ...defaultAudienceConfig(),
    selectMode: 'condition',
    conditionGroups: [
      {
        id: 'g-watch',
        conditions: [
          {
            id: 'f-watch',
            field: 'watch_status',
            operator: 'eq',
            value: '未到课',
            logicAfter: 'or'
          },
          {
            id: 'f-classroom-reply',
            field: 'classroom_reply',
            operator: 'eq',
            value: '未回复',
            stage: '种草期',
            lessonNo: 1
          }
        ]
      },
      {
        id: 'g-level',
        conditions: [{ id: 'f-level', field: 'customer_level', operator: 'eq', value: 'S' }]
      }
    ]
  })
  campAudience.estimatedReach = mockEstimateReach(campAudience)

  templates.push({
    id: 'tpl-camp-1',
    name: '量化训练营·理念1私聊SOP',
    instanceNameSuffix: '·理念1私聊SOP',
    creator: '张敏',
    audienceConfig: campAudience,
    audienceSummary: formatAudienceSummary(campAudience),
    scope: normalizeTemplateScope({
      courseType: '训练营',
      termType: '社群期',
      termTypes: ['社群期'],
      termScopeMode: 'specified',
      termIds: ['term-32-soc', 'term-31-soc'],
      employeeIds: ['staff-01', 'staff-02', 'staff-03'],
      termCompletedState: 'in_progress'
    }),
    execConfig: defaultExecConfig(),
    objectRule: 'static',
    sendMode: 'precise',
    planStartOffsetDays: 0,
    planStartBaseAnchor: 'inbound_start',
    plannedStartHint: '进线开始时间此刻',
    taskGenRemind: defaultTaskGenRemindConfig(),
    status: 'enabled',
    dayCount: days.length,
    taskCount,
    updatedAt: '2026-12-05',
    days
  })

  const marketAudience = normalizeAudienceConfig({
    ...defaultAudienceConfig(),
    conditionGroups: [
      {
        id: 'g-layer',
        conditions: [
          { id: 'f-pay-no', field: 'payment_status', operator: 'eq', value: '等待客户付款' }
        ]
      },
      {
        id: 'g-tags',
        conditions: [{ id: 'f-tags-1', field: 'tags', operator: 'contains', value: '持仓' }]
      }
    ],
    estimatedReach: 1860
  })

  templates.push({
    id: 'tpl-daily-market',
    name: '升级售卖·每日行情私聊',
    instanceNameSuffix: '·每日行情私聊',
    creator: '李华',
    audienceConfig: marketAudience,
    audienceSummary: formatAudienceSummary(marketAudience),
    scope: normalizeTemplateScope({
      courseType: '实战掘金',
      termType: '服务期',
      termScopeMode: 'all',
      termIds: [],
      employeeIds: ['staff-04', 'staff-05']
    }),
    execConfig: defaultExecConfig(),
    objectRule: 'dynamic',
    sendMode: 'precise',
    planStartOffsetDays: 0,
    planStartBaseAnchor: 'class_open',
    plannedStartHint: '开班时间此刻',
    taskGenRemind: normalizeTaskGenRemindConfig({
      mode: 'daily_fixed',
      dailyClock: '08:30:00',
      offsetUnit: 'hour',
      offsetValue: 1
    }),
    status: 'enabled',
    dayCount: 1,
    taskCount: 2,
    updatedAt: '2026-12-03',
    days: [
      {
        dayIndex: 1,
        tasks: [
          task(1, {
            id: 'tt-mk-1',
            order: 1,
            name: '任务01·已审核待发送',
            schedule: { anchor: 'plan_start', planTimeKind: 'day_clock', clockTime: '10:12:00' },
            contents: [
              {
                id: 'tc-mk-1',
                kind: 'text',
                materialId: 'm-text-1',
                materialName: '售卖期沪深300行情跟进话术',
                preview: '今日沪深300回调约1.2%…'
              }
            ]
          }),
          task(1, {
            id: 'tt-mk-2',
            order: 2,
            name: '任务02·已审核已发送',
            schedule: { anchor: 'plan_start', planTimeKind: 'day_clock', clockTime: '15:00:00' },
            contents: [
              {
                id: 'tc-mk-2',
                kind: 'text',
                materialId: 'm-text-1',
                materialName: '午后行情复盘话术',
                preview: '午后情绪回暖，跟进持仓客户…'
              },
              {
                id: 'tc-mk-2-img',
                kind: 'image',
                materialName: '行情触达海报',
                preview: '/sop-materials/schedule-poster.svg'
              },
              {
                id: 'tc-mk-2-video',
                kind: 'video',
                materialName: '午盘解读短片',
                preview: '/sop-materials/idea-class.webm'
              },
              {
                id: 'tc-mk-2-file',
                kind: 'file',
                materialName: '持仓复盘要点.pdf',
                preview: '/sop-materials/product.pdf'
              }
            ]
          })
        ]
      }
    ]
  })

  plans.push({
    id: 'plan-demo-1',
    templateId: 'tpl-camp-1',
    templateName: '量化训练营·理念1私聊SOP',
    planCode: 'SLSOP202612051001',
    creator: '张敏',
    contentTags: ['语音-第五天', '文本话术'],
    managedAccountStatus: '全部掉线 0/2',
    totalTasks: 21,
    generatedTaskCount: 0,
    reviewedTaskCount: 0,
    executedTaskCount: 18,
    pendingTaskCount: 3,
    executedRate: 86,
    audienceRule: '按条件选择（用户分层·按条件）',
    targetTotal: 1134,
    successCount: 22,
    failCount: 1109,
    expiredCount: 3,
    lostCount: 20,
    startAt: '2026-12-05 00:00',
    createdAt: '2026-12-04 18:20',
    status: 'running',
    instancePhase: 'in_progress',
    termId: 'term-32-soc',
    termName: '2026年第32期·新购训练营（社群期）',
    serviceDate: '2026-12-05',
    dailyConfirmStatus: 'done'
  })

  // 同一期次「2026年第32期·社群期」下挂第二个 SOP，期次维度展示为两行
  plans.push({
    id: 'plan-demo-1b',
    templateId: 'tpl-daily-market',
    templateName: '升级售卖·每日行情私聊',
    planCode: 'SLSOP202606101002',
    creator: '李华',
    contentTags: ['文本话术', '图片'],
    managedAccountStatus: '在线 2/2',
    totalTasks: 7,
    generatedTaskCount: 0,
    reviewedTaskCount: 2,
    executedTaskCount: 3,
    pendingTaskCount: 4,
    executedRate: 43,
    audienceRule: '按条件选择',
    targetTotal: 860,
    successCount: 720,
    failCount: 140,
    lostCount: 8,
    startAt: '2026-12-05 00:00',
    createdAt: '2026-12-04 19:00',
    status: 'running',
    instancePhase: 'in_progress',
    termId: 'term-32-soc',
    termName: '2026年第32期·新购训练营（社群期）',
    serviceDate: '2026-12-05',
    dailyConfirmStatus: 'partial'
  })

  plans.push({
    id: 'plan-demo-2',
    templateId: 'tpl-daily-market',
    templateName: '升级售卖·每日行情私聊',
    planCode: 'SLSOP202612050088',
    creator: '张敏',
    contentTags: ['文本话术', '图片'],
    managedAccountStatus: '在线 2/2',
    totalTasks: 7,
    generatedTaskCount: 0,
    reviewedTaskCount: 0,
    executedTaskCount: 4,
    pendingTaskCount: 3,
    executedRate: 57,
    audienceRule: '按条件选择',
    targetTotal: 2385,
    successCount: 2102,
    failCount: 282,
    expiredCount: 1,
    lostCount: 15,
    startAt: '2026-12-05 00:00',
    createdAt: '2026-12-04 11:00',
    status: 'running',
    instancePhase: 'in_progress',
    termId: 'term-32-open',
    termName: '2026年第32期·新购训练营（开户期）',
    serviceDate: '2026-12-05',
    dailyConfirmStatus: 'partial'
  })

  const allCustomersAudience = normalizeAudienceConfig({
    ...defaultAudienceConfig(),
    targetMode: 'unified',
    entity: 'customer',
    selectMode: 'all',
    lostReach: 'skip'
  })
  allCustomersAudience.estimatedReach = mockEstimateReach(allCustomersAudience)

  templates.push({
    id: 'tpl-service-all',
    name: '服务期·全员关怀私聊',
    instanceNameSuffix: '·全员关怀',
    creator: '李华',
    audienceConfig: allCustomersAudience,
    audienceSummary: formatAudienceSummary(allCustomersAudience),
    scope: normalizeTemplateScope({
      courseType: '实战掘金',
      termType: '服务期',
      termScopeMode: 'specified',
      termIds: ['term-32-svc'],
      termCompletedState: 'in_progress',
      employeeIds: ['staff-06', 'staff-07']
    }),
    execConfig: defaultExecConfig(),
    objectRule: 'static',
    sendMode: 'precise',
    planStartOffsetDays: 0,
    planStartBaseAnchor: 'class_open',
    plannedStartHint: '开班时间此刻',
    taskGenRemind: defaultTaskGenRemindConfig(),
    status: 'enabled',
    dayCount: 1,
    taskCount: 1,
    updatedAt: '2026-12-05',
    days: [
      {
        dayIndex: 1,
        tasks: [
          task(1, {
            id: 'tt-all-1',
            order: 1,
            name: '任务01',
            schedule: { anchor: 'plan_start', planTimeKind: 'day_clock', clockTime: '09:30:00' },
            contents: [
              {
                id: 'tc-all-1',
                kind: 'text',
                materialName: '服务期问候',
                preview: '本周课程安排与学习提醒…'
              }
            ]
          })
        ]
      }
    ]
  })

  plans.push({
    id: 'plan-demo-3',
    templateId: 'tpl-service-all',
    templateName: '2026年第32期·实战掘金（服务期）·全员关怀',
    planCode: 'SLSOP202612200031',
    creator: '李华',
    contentTags: ['文本话术'],
    managedAccountStatus: '在线 2/2',
    totalTasks: 5,
    generatedTaskCount: 0,
    reviewedTaskCount: 0,
    executedTaskCount: 0,
    pendingTaskCount: 5,
    executedRate: 0,
    audienceRule: '按条件选择（用户分层·按条件）',
    targetTotal: 0,
    successCount: 0,
    failCount: 0,
    lostCount: 0,
    startAt: '2026-12-02 00:00',
    createdAt: '2026-12-05 09:00',
    status: 'draft',
    instancePhase: 'not_started',
    termId: 'term-32-svc',
    termName: '2026年第32期·实战掘金（服务期）',
    serviceDate: '2026-12-02',
    dailyConfirmStatus: 'pending'
  })

  /**
   * 演示「模板重叠提示」的两个对照模板：
   * - tpl-camp-1-clone：与「量化训练营·理念1私聊SOP」范围类 5 项完全一致 → 保存时弹二次确认
   * - tpl-camp-1-partial：仅课程类型 / 期型 / 是否完期一致 → 列表标记「用户重叠」
   */
  templates.push({
    id: 'tpl-camp-1-clone',
    name: '量化训练营·理念2私聊SOP',
    instanceNameSuffix: '·理念2私聊SOP',
    creator: '张敏',
    audienceConfig: campAudience,
    audienceSummary: formatAudienceSummary(campAudience),
    scope: normalizeTemplateScope({
      courseType: '训练营',
      termType: '社群期',
      termTypes: ['社群期'],
      termScopeMode: 'specified',
      termIds: ['term-32-soc', 'term-31-soc'],
      employeeIds: ['staff-01', 'staff-02', 'staff-03'],
      termCompletedState: 'in_progress'
    }),
    execConfig: defaultExecConfig(),
    objectRule: 'static',
    sendMode: 'precise',
    planStartExecMode: 'immediate',
    planStartOffsetDays: 0,
    planStartBaseAnchor: 'inbound_start',
    plannedStartHint: '立即执行',
    taskGenRemind: defaultTaskGenRemindConfig(),
    status: 'enabled',
    dayCount: 1,
    taskCount: 1,
    updatedAt: '2026-12-06',
    days: [
      {
        dayIndex: 1,
        tasks: [
          task(1, {
            id: 'tt-clone-1',
            order: 1,
            name: '任务01',
            schedule: { anchor: 'plan_start', planTimeKind: 'day_clock', clockTime: '10:00:00' },
            contents: [{ id: 'tc-clone-1', kind: 'text', materialName: '理念2话术', preview: '…' }]
          })
        ]
      }
    ]
  })

  templates.push({
    id: 'tpl-camp-1-partial',
    name: '量化训练营·课后回访私聊SOP',
    instanceNameSuffix: '·课后回访',
    creator: '王芳',
    audienceConfig: campAudience,
    audienceSummary: formatAudienceSummary(campAudience),
    scope: normalizeTemplateScope({
      courseType: '训练营',
      termType: '社群期',
      termTypes: ['社群期'],
      termScopeMode: 'specified',
      termIds: ['term-32-soc'],
      employeeIds: ['staff-01', 'staff-02'],
      termCompletedState: 'in_progress'
    }),
    execConfig: defaultExecConfig(),
    objectRule: 'static',
    sendMode: 'precise',
    planStartExecMode: 'immediate',
    planStartOffsetDays: 0,
    planStartBaseAnchor: 'inbound_start',
    plannedStartHint: '立即执行',
    taskGenRemind: defaultTaskGenRemindConfig(),
    status: 'enabled',
    dayCount: 1,
    taskCount: 1,
    updatedAt: '2026-12-07',
    days: [
      {
        dayIndex: 1,
        tasks: [
          task(1, {
            id: 'tt-partial-1',
            order: 1,
            name: '任务01',
            schedule: { anchor: 'plan_start', planTimeKind: 'day_clock', clockTime: '11:00:00' },
            contents: [{ id: 'tc-partial-1', kind: 'text', materialName: '回访话术', preview: '…' }]
          })
        ]
      }
    ]
  })

  // ---- 库存 SOP 验收模板（期次状态=已完期，报表进「库存 SOP」区域）----
  // ① 全部期次：期次列为该模板命中的全部已完期期次
  templates.push({
    id: 'tpl-stock-all',
    name: '库存班·老学员唤醒私聊SOP',
    instanceNameSuffix: '·老学员唤醒',
    creator: '张敏',
    audienceConfig: campAudience,
    audienceSummary: formatAudienceSummary(campAudience),
    scope: normalizeTemplateScope({
      courseType: '训练营',
      termType: '开户期、社群期',
      termTypes: ['开户期', '社群期'],
      termScopeMode: 'all',
      termIds: [],
      termCompletedState: 'completed',
      employeeIds: ['staff-01', 'staff-02']
    }),
    execConfig: defaultExecConfig(),
    objectRule: 'static',
    sendMode: 'precise',
    planStartExecMode: 'immediate',
    planStartOffsetDays: 0,
    planStartBaseAnchor: 'inbound_start',
    plannedStartHint: '立即执行',
    taskGenRemind: defaultTaskGenRemindConfig(),
    status: 'enabled',
    dayCount: 1,
    taskCount: 1,
    updatedAt: '2026-12-05',
    days: [
      {
        dayIndex: 1,
        tasks: [
          task(1, {
            id: 'tt-stock-all-1',
            order: 1,
            name: '任务01',
            schedule: { anchor: 'plan_start', planTimeKind: 'day_clock', clockTime: '10:30:00' },
            contents: [
              { id: 'tc-stock-all-1', kind: 'text', materialName: '老学员唤醒话术', preview: '…' }
            ]
          })
        ]
      }
    ]
  })

  // ② 指定期次：期次列只显示模板勾选的那两期（逗号分隔，气泡看全部）
  templates.push({
    id: 'tpl-stock-specified',
    name: '库存班·结课复盘私聊SOP',
    instanceNameSuffix: '·结课复盘',
    creator: '王芳',
    audienceConfig: campAudience,
    audienceSummary: formatAudienceSummary(campAudience),
    scope: normalizeTemplateScope({
      courseType: '训练营',
      termType: '社群期',
      termTypes: ['社群期'],
      termScopeMode: 'specified',
      termIds: ['term-30-soc', 'term-29-open'],
      termCompletedState: 'completed',
      employeeIds: ['staff-02', 'staff-03']
    }),
    execConfig: defaultExecConfig(),
    objectRule: 'static',
    sendMode: 'precise',
    planStartExecMode: 'immediate',
    planStartOffsetDays: 0,
    planStartBaseAnchor: 'inbound_start',
    plannedStartHint: '立即执行',
    taskGenRemind: defaultTaskGenRemindConfig(),
    status: 'enabled',
    dayCount: 1,
    taskCount: 1,
    updatedAt: '2026-12-05',
    days: [
      {
        dayIndex: 1,
        tasks: [
          task(1, {
            id: 'tt-stock-spec-1',
            order: 1,
            name: '任务01',
            schedule: { anchor: 'plan_start', planTimeKind: 'day_clock', clockTime: '15:00:00' },
            contents: [
              { id: 'tc-stock-spec-1', kind: 'text', materialName: '结课复盘话术', preview: '…' }
            ]
          })
        ]
      }
    ]
  })

  const sampleRuns: IntelliSopPlanTaskRun[] = [
    {
      id: 'run-1',
      planId: 'plan-demo-1',
      dayIndex: 1,
      dayLabel: '第1天 06-10',
      taskId: 'tt-d2-2',
      taskName: '任务1',
      scheduledAt: '2026-06-10 14:11',
      endedAt: '2026-06-10 14:18',
      status: 'abnormal',
      managedAccountStatus: '全部掉线 0/2',
      targetTotal: 54,
      successCount: 2,
      failCount: 52,
      taskAudienceScope: '看课状态等于「未到课」 且 分层等于「S」',
      serviceDate: '2026-12-05',
      contentGenRemindAt: '2026-06-10 12:11',
      contentConfirmStatus: 'confirmed',
      reviewedAt: '2026-06-10 12:40',
      templateName: '量化训练营·理念1私聊SOP',
      termName: '2026年第32期·新购训练营（社群期）'
    },
    {
      id: 'run-2',
      planId: 'plan-demo-1',
      dayIndex: 1,
      dayLabel: '第1天 06-10',
      taskId: 'tt-d2-1',
      taskName: '任务2·部分发送样例',
      scheduledAt: '2026-06-10 08:00',
      endedAt: '2026-06-10 08:06',
      status: 'abnormal',
      managedAccountStatus: '全部掉线 0/2',
      targetTotal: 54,
      successCount: 1,
      failCount: 53,
      taskAudienceScope: '按条件选择（用户分层） 且 备注名 包含「158」',
      serviceDate: '2026-12-05',
      contentGenRemindAt: '2026-06-10 06:00',
      contentConfirmStatus: 'confirmed',
      reviewedAt: '2026-06-10 06:20',
      sendContents: [
        {
          id: 'tc-run-2',
          order: 1,
          kind: 'text',
          name: '早间跟进',
          body: '历史异常发送样例（大量失败）。',
          media: '',
          prompt: ''
        }
      ],
      templateName: '量化训练营·理念1私聊SOP',
      termName: '2026年第32期·新购训练营（社群期）'
    },
    {
      id: 'run-3',
      planId: 'plan-demo-1',
      dayIndex: 1,
      dayLabel: '第1天 06-10',
      taskId: 'tt-d1-2',
      taskName: '任务02·已审核未发送',
      scheduledAt: '2026-12-14 18:00',
      endedAt: '—',
      status: 'pending',
      managedAccountStatus: '在线 2/2',
      targetTotal: 5,
      successCount: 0,
      failCount: 0,
      taskAudienceScope: '按条件选择（用户分层）',
      serviceDate: '2026-12-14',
      contentGenRemindAt: '2026-12-14 16:00',
      contentConfirmStatus: 'confirmed',
      reviewedAt: '2026-12-14 16:20',
      lockedTermName: '2026年第32期·社群期',
      sendContents: [
        {
          id: 'tc-d1-2-review',
          order: 1,
          kind: 'text',
          name: '已审核待发送话术',
          body: '内容已审核通过，等待计划发送时间触达客户。',
          media: '',
          prompt: ''
        }
      ],
      templateName: '量化训练营·理念1私聊SOP',
      termName: '2026年第32期·新购训练营（社群期）',
      updatedAt: '2026-12-13 16:20',
      updater: SOP_MOCK_UPDATER
    },
    {
      id: 'run-rs-pending-agg',
      planId: 'plan-demo-1',
      dayIndex: 1,
      dayLabel: '第1天 12-14',
      taskId: 'tt-d1-1',
      taskName: '任务1',
      scheduledAt: '2026-12-14 08:00',
      endedAt: '—',
      status: 'pending',
      managedAccountStatus: '在线 2/2',
      targetTotal: 12,
      successCount: 0,
      failCount: 0,
      taskAudienceScope: '按条件选择（用户分层）',
      serviceDate: '2026-12-14',
      contentGenRemindAt: '2026-12-14 06:00',
      contentConfirmStatus: 'pending',
      templateName: '量化训练营·理念1私聊SOP',
      termName: '2026年第32期·新购训练营（社群期）'
    },
    {
      id: 'run-rs-sent-ok',
      planId: 'plan-demo-1',
      dayIndex: 1,
      dayLabel: '第1天 12-12',
      taskId: 'tt-d1-3',
      taskName: '任务03·已审核已发送',
      scheduledAt: '2026-12-12 09:00',
      endedAt: '2026-12-12 08:58',
      status: 'normal',
      managedAccountStatus: '在线 2/2',
      targetTotal: 48,
      successCount: 48,
      failCount: 0,
      taskAudienceScope: '看课状态等于「未到课」',
      serviceDate: '2026-12-12',
      contentGenRemindAt: '2026-12-12 07:00',
      contentConfirmStatus: 'confirmed',
      reviewedAt: '2026-12-12 08:55',
      lockedTermName: '2026年第32期·社群期',
      sendContents: [
        {
          id: 'tc-4',
          order: 1,
          kind: 'text',
          name: '未到课提醒',
          body: '直播已开始，点此进房。',
          media: '',
          prompt: '',
          needReviewBeforeSend: true
        },
        {
          id: 'tc-4-img',
          order: 2,
          kind: 'image',
          name: '直播入口海报',
          body: '直播入口海报',
          media: '/sop-materials/schedule-poster.svg',
          prompt: '',
          needReviewBeforeSend: false
        },
        {
          id: 'tc-4-video',
          order: 3,
          kind: 'video',
          name: '理念课回放',
          body: '理念课回放',
          media: '/sop-materials/idea-class.webm',
          prompt: '',
          needReviewBeforeSend: false
        },
        {
          id: 'tc-4-file',
          order: 4,
          kind: 'file',
          name: '产品说明.pdf',
          body: '产品说明.pdf',
          media: '/sop-materials/product.pdf',
          prompt: '',
          needReviewBeforeSend: false
        }
      ],
      templateName: '量化训练营·理念1私聊SOP',
      termName: '2026年第32期·新购训练营（社群期）',
      updatedAt: '2026-12-12 09:12',
      updater: SOP_MOCK_UPDATER
    },
    {
      id: 'run-mk-reviewed-wait',
      planId: 'plan-demo-2',
      dayIndex: 1,
      dayLabel: '第1天 12-14',
      taskId: 'tt-mk-1',
      taskName: '任务01·已审核待发送',
      scheduledAt: '2026-12-14 10:12',
      endedAt: '—',
      status: 'pending',
      managedAccountStatus: '在线 2/2',
      targetTotal: 36,
      successCount: 0,
      failCount: 0,
      taskAudienceScope: '按条件选择',
      serviceDate: '2026-12-14',
      contentGenRemindAt: '2026-12-14 08:30',
      contentConfirmStatus: 'confirmed',
      reviewedAt: '2026-12-14 09:05',
      sendContents: [
        {
          id: 'tc-mk-wait-first',
          order: 1,
          kind: 'text',
          name: '售卖期沪深300行情跟进话术',
          body: '今日沪深300回调约1.2%，内容已审核确认，等待计划时间发送。',
          media: '',
          prompt: ''
        }
      ],
      templateName: '升级售卖·每日行情私聊',
      termName: '2026年第32期·新购训练营（社群期）',
      updatedAt: '2026-12-14 09:05',
      updater: SOP_MOCK_UPDATER
    },
    {
      id: 'run-mk-reviewed-sent',
      planId: 'plan-demo-2',
      dayIndex: 1,
      dayLabel: '第1天 12-13',
      taskId: 'tt-mk-2',
      taskName: '任务02·已审核已发送',
      scheduledAt: '2026-12-13 15:00',
      endedAt: '2026-12-13 15:08',
      status: 'normal',
      managedAccountStatus: '在线 2/2',
      targetTotal: 40,
      successCount: 40,
      failCount: 0,
      taskAudienceScope: '按条件选择',
      serviceDate: '2026-12-13',
      contentGenRemindAt: '2026-12-13 13:30',
      contentConfirmStatus: 'confirmed',
      reviewedAt: '2026-12-13 14:20',
      sendContents: demoSendContentsWithMedia({
        id: 'tc-mk-2',
        name: '午后行情复盘话术',
        body: '午后情绪回暖，跟进持仓客户…（已发送）'
      }),
      templateName: '升级售卖·每日行情私聊',
      termName: '2026年第32期·新购训练营（社群期）',
      updatedAt: '2026-12-13 15:08',
      updater: SOP_MOCK_UPDATER
    },
    {
      id: 'run-rs-pending-single',
      planId: 'plan-demo-1',
      dayIndex: 1,
      dayLabel: '第1天 12-15',
      taskId: 'tt-d1-4',
      taskName: '任务04',
      scheduledAt: '2026-12-15 16:00',
      endedAt: '—',
      status: 'pending',
      managedAccountStatus: '在线 2/2',
      targetTotal: 8,
      successCount: 0,
      failCount: 0,
      taskAudienceScope: '分层等于「S」',
      serviceDate: '2026-12-15',
      contentGenRemindAt: '2026-12-15 14:00',
      contentConfirmStatus: 'pending',
      templateName: '量化训练营·理念1私聊SOP',
      termName: '2026年第32期·新购训练营（社群期）'
    },
    {
      id: 'run-rs-reviewed-overdue',
      planId: 'plan-demo-1',
      dayIndex: 1,
      dayLabel: '第1天 12-10',
      taskId: 'tt-d1-5',
      taskName: '任务05·已审核逾期未发',
      scheduledAt: '2026-12-10 09:00',
      endedAt: '—',
      status: 'pending',
      managedAccountStatus: '在线 2/2',
      targetTotal: 22,
      successCount: 0,
      failCount: 0,
      taskAudienceScope: '全部在期客户',
      serviceDate: '2026-12-10',
      contentGenRemindAt: '2026-12-10 07:30',
      contentConfirmStatus: 'confirmed',
      reviewedAt: '2026-12-10 08:45',
      lockedTermName: '2026年第32期·社群期',
      sendContents: [
        {
          id: 'tc-5-overdue-run',
          order: 1,
          kind: 'text',
          name: '逾期未发跟进话术',
          body: '计划发送时间已过，请尽快完成触达。',
          media: '',
          prompt: '',
          needReviewBeforeSend: true
        }
      ],
      templateName: '量化训练营·理念1私聊SOP',
      termName: '2026年第32期·新购训练营（社群期）',
      updatedAt: '2026-12-10 08:45',
      updater: SOP_MOCK_UPDATER
    }
  ]
  taskRuns.push(...sampleRuns)

  const recipients: IntelliSopRecipientDelivery[] = [
    {
      id: 'del-1',
      planId: 'plan-demo-1',
      taskRunId: 'run-1',
      customerId: 'C10086001',
      customerName: '王先生',
      remarkName: '158****8821',
      salesperson: '张敏',
      deptName: '业务一部·销售一部一组',
      managedAccount: '升级经理-01',
      status: 'success',
      failReason: '—',
      sentAt: '2026-06-10 14:12'
    },
    {
      id: 'del-2',
      planId: 'plan-demo-1',
      taskRunId: 'run-1',
      customerId: 'C10086002',
      customerName: '李女士',
      remarkName: '158体验-未正式',
      salesperson: '张敏',
      deptName: '业务一部·销售一部一组',
      managedAccount: '升级经理-01',
      status: 'failed',
      failReason: '托管账号掉线',
      sentAt: '—'
    },
    {
      id: 'del-3',
      planId: 'plan-demo-1',
      taskRunId: 'run-1',
      customerId: 'C10086003',
      customerName: '赵先生',
      remarkName: '正式-已流失',
      salesperson: '李华',
      deptName: '业务一部·销售一部二组',
      managedAccount: '升级经理-02',
      status: 'failed',
      failReason: '客户已删好友',
      sentAt: '—'
    },
    {
      id: 'del-4',
      planId: 'plan-demo-1',
      taskRunId: 'run-1',
      customerId: 'C10086004',
      customerName: '陈女士',
      remarkName: '158新线索',
      salesperson: '李华',
      deptName: '业务一部·销售一部二组',
      managedAccount: '升级经理-02',
      status: 'success',
      failReason: '—',
      sentAt: '2026-06-10 14:13'
    },
    {
      id: 'del-5',
      planId: 'plan-demo-1',
      taskRunId: 'run-1',
      customerId: 'C10086005',
      customerName: '周先生',
      remarkName: '158-C层',
      salesperson: '张敏',
      deptName: '业务一部·销售一部一组',
      managedAccount: '升级经理-01',
      status: 'pending',
      failReason: '—',
      sentAt: '—'
    },
    {
      id: 'del-6',
      planId: 'plan-demo-1',
      taskRunId: 'run-3',
      customerId: 'C10086101',
      customerName: '孙女士',
      remarkName: '',
      salesperson: '张敏',
      deptName: '业务一部·销售一部一组',
      managedAccount: '升级经理-01',
      status: 'pending',
      failReason: '—',
      sentAt: '—'
    },
    {
      id: 'del-7',
      planId: 'plan-demo-1',
      taskRunId: 'run-3',
      customerId: 'C10086102',
      customerName: '吴先生',
      remarkName: '',
      salesperson: '李华',
      deptName: '业务一部·销售一部二组',
      managedAccount: '升级经理-02',
      status: 'pending',
      failReason: '—',
      sentAt: '—'
    },
    {
      id: 'del-8',
      planId: 'plan-demo-1',
      taskRunId: 'run-3',
      customerId: 'C10086103',
      customerName: '郑女士',
      remarkName: '',
      salesperson: '张敏',
      deptName: '业务一部·销售一部一组',
      managedAccount: '升级经理-01',
      status: 'pending',
      failReason: '—',
      sentAt: '—'
    },
    {
      id: 'del-9',
      planId: 'plan-demo-1',
      taskRunId: 'run-3',
      customerId: 'C10086104',
      customerName: '冯先生',
      remarkName: '',
      salesperson: '李华',
      deptName: '业务一部·销售一部二组',
      managedAccount: '升级经理-02',
      status: 'pending',
      failReason: '—',
      sentAt: '—'
    },
    {
      id: 'del-10',
      planId: 'plan-demo-1',
      taskRunId: 'run-3',
      customerId: 'C10086105',
      customerName: '陈先生',
      remarkName: '',
      salesperson: '张敏',
      deptName: '业务一部·销售一部一组',
      managedAccount: '升级经理-01',
      status: 'pending',
      failReason: '—',
      sentAt: '—'
    },
    {
      id: 'del-mk-wait-1',
      planId: 'plan-demo-2',
      taskRunId: 'run-mk-reviewed-wait',
      customerId: 'C10086201',
      customerName: '已审待发客户甲',
      remarkName: '',
      salesperson: '李华',
      deptName: '业务一部·销售一部二组',
      managedAccount: '升级经理-02',
      status: 'pending',
      failReason: '—',
      sentAt: '—'
    },
    {
      id: 'del-mk-wait-2',
      planId: 'plan-demo-2',
      taskRunId: 'run-mk-reviewed-wait',
      customerId: 'C10086202',
      customerName: '已审待发客户乙',
      remarkName: '',
      salesperson: '李华',
      deptName: '业务一部·销售一部二组',
      managedAccount: '升级经理-02',
      status: 'pending',
      failReason: '—',
      sentAt: '—'
    },
    {
      id: 'del-mk-sent-1',
      planId: 'plan-demo-2',
      taskRunId: 'run-mk-reviewed-sent',
      customerId: 'C10086301',
      customerName: '已审已发客户甲',
      remarkName: '',
      salesperson: '李华',
      deptName: '业务一部·销售一部二组',
      managedAccount: '升级经理-02',
      status: 'success',
      failReason: '—',
      sentAt: '2026-12-13 15:06'
    },
    {
      id: 'del-mk-sent-2',
      planId: 'plan-demo-2',
      taskRunId: 'run-mk-reviewed-sent',
      customerId: 'C10086302',
      customerName: '已审已发客户乙',
      remarkName: '',
      salesperson: '李华',
      deptName: '业务一部·销售一部二组',
      managedAccount: '升级经理-02',
      status: 'success',
      failReason: '—',
      sentAt: '2026-12-13 15:07'
    },
    {
      id: 'del-rs-sent-1',
      planId: 'plan-demo-1',
      taskRunId: 'run-rs-sent-ok',
      customerId: 'C10086401',
      customerName: '未到课客户甲',
      remarkName: '',
      salesperson: '张敏',
      deptName: '业务一部·销售一部一组',
      managedAccount: '升级经理-01',
      status: 'success',
      failReason: '—',
      sentAt: '2026-12-12 09:10'
    },
    {
      id: 'del-rs-skip-1',
      planId: 'plan-demo-1',
      taskRunId: 'run-rs-sent-ok',
      customerId: 'C10086402',
      customerName: '未到课客户乙',
      remarkName: '',
      salesperson: '张敏',
      deptName: '业务一部·销售一部一组',
      managedAccount: '升级经理-01',
      status: 'failed',
      failReason: '非好友（已删除好友，无法发起会话）',
      sentAt: '2026-12-12 09:10'
    },
    {
      id: 'del-rs-skip-2',
      planId: 'plan-demo-1',
      taskRunId: 'run-rs-sent-ok',
      customerId: 'C10086403',
      customerName: '未到课客户丙',
      remarkName: '',
      salesperson: '张敏',
      deptName: '业务一部·销售一部一组',
      managedAccount: '升级经理-01',
      status: 'failed',
      failReason: '托管账号未登录句子（登录态失效）',
      sentAt: '2026-12-12 09:10'
    },
    /**
     * 已失效样例：生成后、发送前 10 分钟冻结前，客户不再满足圈选条件。
     * 不移除、不发送，仅标记「已失效」并记录失效时间与失效原因。
     */
    {
      id: 'del-exp-1',
      planId: 'plan-demo-1',
      taskRunId: 'run-1',
      customerId: 'C10086006',
      customerName: '何女士',
      remarkName: '158-已进新班',
      salesperson: '张敏',
      deptName: '业务一部·销售一部一组',
      managedAccount: '升级经理-01',
      status: 'expired',
      failReason: '—',
      expiredReason: '归属期次已变更为「2026年第33期·社群期」，不再满足本模板完期设定',
      expiredAt: '2026-06-10 14:04',
      sentAt: '—'
    },
    {
      id: 'del-exp-2',
      planId: 'plan-demo-1',
      taskRunId: 'run-1',
      customerId: 'C10086007',
      customerName: '许先生',
      remarkName: '正式-已完课',
      salesperson: '李华',
      deptName: '业务一部·销售一部二组',
      managedAccount: '升级经理-02',
      status: 'expired',
      failReason: '—',
      expiredReason: '所属期次状态变为「已完期」，不满足本模板的期次状态口径',
      expiredAt: '2026-06-10 14:04',
      sentAt: '—'
    },
    {
      id: 'del-exp-3',
      planId: 'plan-demo-1',
      taskRunId: 'run-rs-sent-ok',
      customerId: 'C10086404',
      customerName: '未到课客户丁',
      remarkName: '',
      salesperson: '张敏',
      deptName: '业务一部·销售一部一组',
      managedAccount: '升级经理-01',
      status: 'expired',
      failReason: '—',
      expiredReason: '发送前重跑客户条件，已不满足「看课状态＝未到课」',
      expiredAt: '2026-12-12 08:50',
      sentAt: '—'
    },
    {
      id: 'del-exp-4',
      planId: 'plan-demo-2',
      taskRunId: 'run-mk-reviewed-sent',
      customerId: 'C10086303',
      customerName: '已审已发客户丙',
      remarkName: '',
      salesperson: '李华',
      deptName: '业务一部·销售一部二组',
      managedAccount: '升级经理-02',
      status: 'expired',
      failReason: '—',
      expiredReason: '客户已被拉黑，无法判定触达结果，标记已失效不发送',
      expiredAt: '2026-12-13 14:50',
      sentAt: '—'
    },
    {
      id: 'del-exp-5',
      planId: 'plan-demo-1',
      taskRunId: 'run-1',
      customerId: 'C10086008',
      customerName: '周女士',
      remarkName: '正式-超时段',
      salesperson: '张敏',
      deptName: '业务一部·销售一部一组',
      managedAccount: '升级经理-01',
      status: 'expired',
      failReason: '—',
      expiredReason: '超过可发送时间范围（09:00–21:00），消息已失效不发送',
      expiredAt: '2026-12-12 22:05',
      sentAt: '—'
    }
  ]
  deliveries.push(...recipients)
  backfillDeliveriesForSeedRuns()
  backfillDeliveryPhones()
}

/**
 * 客户明细手机号兜底：明细展示「手机号（隐藏中间 4 位）+ 点击外呼」，
 * 历史种子未写手机号，这里按客户 ID 稳定派生一个演示号，保证明细每行都有可外呼号码。
 */
function backfillDeliveryPhones() {
  const prefixes = ['138', '139', '150', '151', '158', '159', '186', '187', '188', '199']
  for (const d of deliveries) {
    if (d.phone) continue
    const digits = d.customerId.replace(/\D/g, '')
    const seed = Number(digits.slice(-6) || 0)
    const prefix = prefixes[seed % prefixes.length]
    const tail = String(1000 + (seed % 9000)).padStart(4, '0')
    const mid = String(1000 + ((seed * 37) % 9000)).padStart(4, '0')
    d.phone = `${prefix}${mid}${tail}`
  }
}

/**
 * 圈定名单完整性兜底：任务只要「有目标客户数」，客户明细就必须能看到客户。
 *
 * 种子里的手工样例 run（run-2 / run-rs-pending-agg / run-rs-pending-single /
 * run-rs-reviewed-overdue）只声明了 targetTotal 而未落 deliveries，客户明细页按
 * deliveries 过滤会查不到人 —— 与「目标客户数」自相矛盾。这里按目标数补齐缺口，
 * 并维持「目标客户数 = 明细条数」这一不变量：
 *   - 先按 run 声明的成功 / 失败数补足对应状态客户；
 *   - 已执行的历史任务其余补 failed，未执行的待发送任务其余补 pending。
 * 部门取该计划已有明细的首个执行组（无则取模板适用执行组），使报表「适用部门」
 * 不因兜底数据额外拆行。
 */
function backfillDeliveriesForSeedRuns() {
  for (const run of taskRuns) {
    const target = run.targetTotal || 0
    if (target <= 0) continue
    const mine = deliveries.filter((d) => d.taskRunId === run.id)
    if (mine.length >= target) continue
    const plan = plans.find((p) => p.id === run.planId)
    const tpl = templates.find((t) => t.id === plan?.templateId)
    const dept =
      mine[0]?.deptName ||
      deliveries.find((d) => d.planId === run.planId)?.deptName ||
      templateExecGroups(tpl)[0] ||
      SOP_EXEC_DEPT_OPTIONS[0]
    const executed = Boolean(run.endedAt && run.endedAt !== '—')
    let successLeft = Math.max(
      0,
      (run.successCount || 0) - mine.filter((d) => d.status === 'success').length
    )
    let failLeft = Math.max(
      0,
      (run.failCount || 0) - mine.filter((d) => d.status === 'failed').length
    )
    for (let n = mine.length; n < target; n++) {
      let status: IntelliSopRecipientDelivery['status'] = executed ? 'failed' : 'pending'
      if (successLeft > 0) {
        status = 'success'
        successLeft--
      } else if (failLeft > 0) {
        status = 'failed'
        failLeft--
      }
      const seq = deliveries.length
      deliveries.push({
        id: `del-${run.id}-bf-${n + 1}`,
        planId: run.planId,
        taskRunId: run.id,
        customerId: `C${String(20000000 + seq + 1)}`,
        customerName: `客户${n + 1}`,
        remarkName: '',
        salesperson: plan?.staffName || `销售${(seq % 6) + 1}`,
        deptName: dept,
        managedAccount: '托管账号-01',
        status,
        failReason: status === 'failed' ? '托管账号掉线' : '—',
        sentAt: status === 'pending' ? '—' : executed ? run.endedAt : '—'
      })
    }
  }
}

export function fetchTemplatesMock() {
  initTemplatePlanSeed()
  const viewer = INTELLI_SOP_MOCK_VIEWER
  return templates
    .map((t) => {
      const scope = normalizeTemplateScope(t.scope ?? defaultTemplateScope())
      return {
        ...t,
        // 列表「更新人」统一为演示人名；系统自动流转不走模板列表，故不出现「系统」
        updater: t.updater || SOP_MOCK_UPDATER,
        scope,
        dayCount: t.days.length,
        taskCount: t.days.reduce((n, d) => n + d.tasks.length, 0),
        hasGeneratedTasks: templateHasGeneratedTasks(t.id)
      }
    })
    .filter((t) => {
      const staffDeptIds = (t.scope.employees || []).map((e) => e.deptId)
      return canLeaderViewTemplateByStaffDepts(viewer, staffDeptIds)
    })
}

/** 模板是否已有生成任务（有则对应已生成任务不受素材变更影响） */
function templateHasGeneratedTasks(templateId: string) {
  const planIds = new Set(plans.filter((p) => p.templateId === templateId).map((p) => p.id))
  if (!planIds.size) return false
  return taskRuns.some((r) => planIds.has(r.planId))
}

/** 素材被哪些「启用中」SOP 模板引用（禁用/历史不计） */
export function listActiveSopRefsByMaterialMock(materialId: string) {
  initTemplatePlanSeed()
  return templates
    .filter((t) => t.status === 'enabled')
    .filter((t) =>
      t.days.some((d) =>
        d.tasks.some((task) => task.contents.some((c) => c.materialId === materialId && !c.deleted))
      )
    )
    .map((t) => ({
      sopId: t.id,
      sopName: t.name,
      hasUngeneratedTasks: !templateHasGeneratedTasks(t.id)
    }))
}

function assertTemplateVisibleToViewer(scope: ReturnType<typeof normalizeTemplateScope>) {
  const staffDeptIds = (scope.employees || []).map((e) => e.deptId)
  if (!canLeaderViewTemplateByStaffDepts(INTELLI_SOP_MOCK_VIEWER, staffDeptIds)) {
    throw new Error('无权访问该模板（仅适用员工所属部门及上级部门领导可见）')
  }
}

export function fetchTemplateDetailMock(id: string) {
  initTemplatePlanSeed()
  const hit = templates.find((t) => t.id === id)
  if (!hit) throw new Error('模板不存在')
  const audienceConfig = normalizeAudienceConfig(hit.audienceConfig ?? defaultAudienceConfig())
  const scope = normalizeTemplateScope(hit.scope ?? defaultTemplateScope())
  assertTemplateVisibleToViewer(scope)
  const execConfig = hit.execConfig ?? defaultExecConfig()
  const detail = {
    ...hit,
    instanceNameSuffix: normalizeInstanceNameSuffix(hit.instanceNameSuffix),
    hasGeneratedTasks: templateHasGeneratedTasks(hit.id),
    audienceConfig,
    sendMode: 'precise' as const,
    scope,
    execConfig,
    taskGenRemind: normalizeTaskGenRemindConfig(hit.taskGenRemind),
    audienceSummary: hit.audienceSummary || formatAudienceSummary(audienceConfig),
    days: hit.days.map((d) => {
      const day = {
        ...d,
        contentReviewDefault: normalizeDayContentReview(d.contentReviewDefault),
        tasks: d.tasks.map((row) => {
          const copy = {
            ...row,
            contents: row.contents.map((c) => ({ ...c })),
            schedule: { ...row.schedule }
          }
          ensureTaskContentReviewFlags(copy)
          normalizeTemplateTask(copy, d.dayIndex)
          return copy
        })
      }
      return day
    })
  }
  normalizeTemplateDays(detail.days, scope)
  return detail
}

export function setIntelliSopTemplateStatusMock(id: string, status: IntelliSopTemplate['status']) {
  initTemplatePlanSeed()
  const hit = templates.find((t) => t.id === id)
  if (!hit) throw new Error('模板不存在')
  hit.status = status
  hit.updatedAt = '2026-12-05'
  hit.updater = SOP_MOCK_UPDATER
  return hit
}

export function batchSetIntelliSopTemplateStatusMock(
  ids: string[],
  status: IntelliSopTemplate['status']
) {
  initTemplatePlanSeed()
  const updated: IntelliSopTemplate[] = []
  for (const id of ids) {
    const hit = templates.find((t) => t.id === id)
    if (!hit) continue
    hit.status = status
    hit.updatedAt = '2026-12-05'
    hit.updater = SOP_MOCK_UPDATER
    updated.push(hit)
  }
  return updated
}

/**
 * 删除模板。
 * 仅「禁用 + 无生成任务」可删；启用中、已生成过任务均服务端拦截（前端也会先提示）。
 */
export function deleteTemplateMock(id: string) {
  initTemplatePlanSeed()
  const idx = templates.findIndex((t) => t.id === id)
  if (idx < 0) throw new Error('模板不存在')
  const hit = templates[idx]
  if (hit.status === 'enabled') throw new Error('启用状态不可删除')
  if (templateHasGeneratedTasks(hit.id)) throw new Error('已生成任务的不可删除')
  templates.splice(idx, 1)
  return { id }
}

function resolveInstancePhaseAfterEnable(
  plan: IntelliSopPlanInstance
): IntelliSopPlanInstance['instancePhase'] {
  const saved = plan.instancePhaseBeforeDisable
  if (saved && saved !== 'disabled') return saved
  if (plan.status === 'completed') return 'ended'
  if (plan.status === 'draft') return 'not_started'
  return 'in_progress'
}

export function batchSetIntelliSopPlanEnabledMock(ids: string[], enabled: boolean) {
  initTemplatePlanSeed()
  const updated: IntelliSopPlanInstance[] = []
  for (const id of ids) {
    const plan = plans.find((p) => p.id === id)
    if (!plan) continue
    if (enabled) {
      plan.instancePhase = resolveInstancePhaseAfterEnable(plan)
      plan.instancePhaseBeforeDisable = undefined
    } else if (plan.instancePhase !== 'disabled') {
      plan.instancePhaseBeforeDisable = plan.instancePhase
      plan.instancePhase = 'disabled'
    }
    updated.push(plan)
  }
  return updated
}

/** 仅比较发送内容指纹（不含任务名称，改名不触发取消未发送） */
function templateSendContentSignature(tpl: IntelliSopTemplate) {
  return JSON.stringify(
    (tpl.days ?? []).map((d) =>
      (d.tasks ?? []).map((t) => ({
        id: t.id,
        contents: (t.contents ?? []).map((c) => ({
          id: c.id,
          kind: c.kind,
          materialId: c.materialId,
          materialName: c.materialName,
          preview: c.preview,
          rawContent: c.rawContent,
          needReviewBeforeSend: c.needReviewBeforeSend,
          deleted: c.deleted
        }))
      }))
    )
  )
}

function isTaskRunUnsent(run: (typeof taskRuns)[number]) {
  if (run.status === 'cancelled') return false
  const ended = run.endedAt
  return !ended || ended === '—'
}

function aggKeyBaseForRun(run: (typeof taskRuns)[number]) {
  const plan = plans.find((p) => p.id === run.planId)
  const tplId = plan?.templateId || run.templateName || '—'
  return `agg:${tplId}|${run.taskId}`
}

/** 聚合行 id 或单条 runId → 同一 SOP 子任务下全部 run（一并审核/取消） */
function matchAggRuns(id: string) {
  if (id.startsWith('agg:')) {
    const parts = id.slice(4).split('|')
    const [tplId, taskId, group] = parts
    return taskRuns.filter((r) => {
      const plan = plans.find((p) => p.id === r.planId)
      const runTplId = plan?.templateId || r.templateName || '—'
      if (runTplId !== tplId || r.taskId !== taskId) return false
      if (!group) return true
      return groupNamesForRunIds([r.id]).includes(group)
    })
  }
  const hit = taskRuns.find((r) => r.id === id)
  return hit ? [hit] : []
}

/** 单个 run 落在哪些执行组（适用部门） */
function groupNamesForRunIds(runIds: string[]): string[] {
  const idSet = new Set(runIds)
  return [
    ...new Set(
      deliveries.filter((d) => idSet.has(d.taskRunId) && d.deptName).map((d) => d.deptName)
    )
  ].sort((a, b) => a.localeCompare(b, 'zh-CN'))
}

/** 模板发送内容变更后：取消未发送任务；未生成的由提醒时刻再按新内容挂载 */
function cancelUnsentRunsForTemplate(templateId: string) {
  const now = '2026-12-13 15:40'
  const planIds = new Set(plans.filter((p) => p.templateId === templateId).map((p) => p.id))
  for (const run of taskRuns) {
    if (!planIds.has(run.planId)) continue
    if (!isTaskRunUnsent(run)) continue
    run.status = 'cancelled'
    run.cancelledAt = now
    run.updatedAt = now
    run.updater = SOP_MOCK_UPDATER
    run.updaterDept = SOP_MOCK_UPDATER_DEPT
    run.sendContents = undefined
    run.contentConfirmStatus =
      run.contentConfirmStatus === 'not_required' ? 'not_required' : 'skipped'
  }
}

export function saveTemplateMock(payload: IntelliSopTemplate) {
  initTemplatePlanSeed()
  const audienceConfig = normalizeAudienceConfig(payload.audienceConfig ?? defaultAudienceConfig())
  const scope = normalizeTemplateScope(payload.scope ?? defaultTemplateScope())
  const execConfig = payload.execConfig ?? defaultExecConfig()
  const normalized = {
    ...payload,
    instanceNameSuffix: normalizeInstanceNameSuffix(payload.instanceNameSuffix),
    audienceConfig,
    sendMode: 'precise' as const,
    scope,
    execConfig,
    taskGenRemind: normalizeTaskGenRemindConfig(payload.taskGenRemind),
    audienceSummary: payload.audienceSummary || formatAudienceSummary(audienceConfig),
    dayCount: payload.days.length,
    taskCount: payload.days.reduce((n, d) => n + d.tasks.length, 0),
    updatedAt: '2026-12-13 15:40',
    updater: SOP_MOCK_UPDATER
  }
  if (payload.id) {
    const idx = templates.findIndex((t) => t.id === payload.id)
    if (idx >= 0) {
      const prev = templates[idx]
      const contentChanged =
        templateSendContentSignature(prev) !== templateSendContentSignature(normalized)
      templates[idx] = normalized
      if (contentChanged) cancelUnsentRunsForTemplate(payload.id)
    } else {
      templates.unshift(normalized)
    }
    return normalized
  }
  const created = {
    ...normalized,
    id: `tpl-${templates.length + 1}`,
    creator: '当前用户',
    updater: SOP_MOCK_UPDATER
  }
  templates.unshift(created)
  return created
}

/**
 * 待审核发送列表 · 批量取消发送（任务维度，支持聚合 id：SOP + 子任务 + 执行组）。
 * 「未发送」与「发送中」的行均可取消：
 * - 取消原因必填，落库到该行下所有未发送客户（cancelReason）；
 * - 行内未发送客户全部置为「已取消」，后续执行发送时直接跳过；
 * - 从未发出任何一条的行（未发送）整行状态置为「已取消」；
 *   已开始发送的行（发送中）保留行状态，仅未发送客户被取消（已发出的不受影响）。
 */
export function cancelSubTaskSendMock(
  ids: string[],
  options?: { reason?: string; reasonType?: SopRecipientCancelReason; operator?: string }
) {
  initTemplatePlanSeed()
  const now = '2026-12-24 11:30'
  const reason = resolveCancelReason(options?.reason, options?.reasonType)
  const operator = options?.operator || SOP_MOCK_UPDATER
  let count = 0
  for (const id of ids) {
    // 聚合行 id 形如 agg:{tplId}|{taskId}|{group}；单条 run 无组信息
    const groups = id.startsWith('agg:') ? [id.slice(4).split('|')[2]].filter(Boolean) : []
    const groupFilter = groups[0]
    for (const run of matchAggRuns(id)) {
      if (run.status === 'cancelled' && !groupFilter) continue
      // 该行（该执行组）下仍未发送的客户一并取消；发送中同样只取消未发送客户
      const pending = deliveries.filter(
        (d) =>
          d.taskRunId === run.id &&
          d.status === 'pending' &&
          (!groupFilter || d.deptName === groupFilter)
      )
      if (!pending.length && groupFilter) continue
      for (const d of pending) {
        d.status = 'cancelled'
        d.cancelReason = reason
        d.cancelReasonType = options?.reasonType
        d.cancelledAt = now
        d.cancelledBy = operator
        d.sentAt = '—'
      }
      // 整行是否还有「未发送客户」：同一 run 可能被多个执行组共享，需按全体判断
      const hasPendingLeft = hasRemainingDeliveries(run.id)
      // 从未发出任何一条客户、且再无待发送 → 整行取消；其余（发送中 / 多组共享）仅取本组未发送客户
      if (!hasPendingLeft && !isRunHasSentDelivery(run.id)) {
        run.status = 'cancelled'
        run.cancelledAt = now
      } else {
        // 仍有未发送客户（发送中）：同步已取消计数，避免行内数字不一致
        run.cancelledCount = deliveries.filter(
          (d) => d.taskRunId === run.id && d.status === 'cancelled'
        ).length
      }
      run.updatedAt = now
      run.updater = operator
      run.updaterDept = SOP_MOCK_UPDATER_DEPT
      count++
    }
  }
  return { cancelled: count, cancelledAt: now }
}

/** 该 run 是否已发出过客户（存在成功或失败），用于区分「未发送」与「发送中」 */
function isRunHasSentDelivery(runId: string) {
  return deliveries.some(
    (d) => d.taskRunId === runId && (d.status === 'success' || d.status === 'failed')
  )
}

/** 该 run 是否仍有未发送（待发送）客户；用于判断整行是否可置为「已取消」 */
function hasRemainingDeliveries(runId: string) {
  return deliveries.some((d) => d.taskRunId === runId && d.status === 'pending')
}

/**
 * 客户明细 · 批量取消发送（单客户维度）。
 * 圈定名单后有的客户圈错了，可在明细里勾选未发送客户取消本次发送：
 * - 仅「待发送」客户可取消；已发送 / 已失效 / 已取消不重复处理；
 * - 取消原因必填，落库到 cancelReason + cancelReasonType；
 * - 取消后发送状态变为「已取消」，后续执行发送时直接跳过该客户。
 */
export function cancelRecipientDeliveriesMock(
  ids: string[],
  options: { reason: string; reasonType?: SopRecipientCancelReason; operator?: string }
) {
  initTemplatePlanSeed()
  const reason = resolveCancelReason(options.reason, options.reasonType)
  const now = '2026-12-24 11:30'
  const idSet = new Set(ids)
  const operator = options.operator || SOP_MOCK_UPDATER
  let count = 0
  for (const d of deliveries) {
    if (!idSet.has(d.id)) continue
    if (!canCancelDelivery(d)) continue
    d.status = 'cancelled'
    d.cancelReason = reason
    d.cancelReasonType = options.reasonType
    d.cancelledAt = now
    d.cancelledBy = operator
    d.sentAt = '—'
    count++
  }
  return { cancelled: count, cancelledAt: now }
}

/** 单客户是否可取消：仅待发送、且未被发送 / 失效 / 取消 */
export function canCancelDelivery(d: IntelliSopRecipientDelivery) {
  return d.status === 'pending'
}

/**
 * 统一取消原因口径：**原因分类必填、说明文本选填**。
 * 说明留空时回退为该分类的中文文案（前端弹窗允许「非其他原因」不写说明），
 * 保证明细 / 待审核列表在任何入口下都能展示可读的取消原因。
 */
function resolveCancelReason(reason?: string, reasonType?: SopRecipientCancelReason) {
  const text = String(reason || '').trim()
  if (text) return text
  if (reasonType) return SOP_RECIPIENT_CANCEL_REASON_LABEL[reasonType]
  return '人工取消发送'
}

function runAutoSopSync() {
  syncAutoSopGeneration({
    templates,
    plans,
    taskRuns,
    resolveTermsForTemplate,
    createPlanForTerm,
    spawnTaskRunsForServiceDate
  })
}

export function fetchPlansMock() {
  initTemplatePlanSeed()
  runAutoSopSync()
  for (const p of plans) {
    const tpl = templates.find((t) => t.id === p.templateId)
    if (tpl?.audienceSummary) p.audienceRule = tpl.audienceSummary
    refreshPlanTaskStats(p)
    p.triggerConditionLabel = formatPlanTriggerCondition(p, tpl)
    syncPlanReportRegion(p, tpl)
  }
  return expandPlanInstancesByDept(plans.slice())
}

/**
 * 回填报表分区字段（幂等）。历史种子实例只写了 termId，这里统一补齐：
 * - reportRegion：在期 / 库存，由期次完期状态推导
 * - termNameList：期次名集合；库存且模板选「全部期次」时=该模板命中的全部已完期期次
 */
function syncPlanReportRegion(p: IntelliSopPlanInstance, tpl?: IntelliSopTemplate) {
  const region = derivePlanReportRegion(p)
  p.reportRegion = region
  p.termScopeMode = tpl?.scope?.termScopeMode || p.termScopeMode

  if (region === 'in_progress') {
    p.termNameList = p.termName ? [p.termName] : []
    return
  }
  // 库存：模板圈定「全部期次」时，把该模板命中的全部已完期期次都列出来
  if (tpl?.scope?.termScopeMode === 'all') {
    const all = resolveTermsForTemplate(tpl)
    if (all.length) {
      p.termNameList = all.map((t) => t.label)
      p.termName = p.termNameList.join('、')
      return
    }
  }
  p.termNameList = p.termName
    ? p.termName
        .split(/[、,，]/)
        .map((s) => s.trim())
        .filter(Boolean)
    : []
}

export function fetchPlanDetailMock(id: string) {
  initTemplatePlanSeed()
  runAutoSopSync()
  const plan = plans.find((p) => p.id === id)
  if (!plan) throw new Error('实例不存在')
  const template = templates.find((t) => t.id === plan.templateId)
  refreshPlanTaskStats(plan)
  plan.triggerConditionLabel = formatPlanTriggerCondition(plan, template)
  const runs = taskRuns
    .filter((r) => r.planId === id)
    .map((run) => {
      const liveTask = template?.days.flatMap((d) => d.tasks).find((t) => t.id === run.taskId)
      const audienceScope = liveTask
        ? formatTaskAudienceSummary(
            liveTask.taskAudienceExtra,
            template?.audienceSummary || plan.audienceRule || '全部在期客户'
          )
        : run.taskAudienceScope || plan.audienceRule || '—'
      return {
        ...run,
        // 更新人统一为演示人名；系统自动生成的数据保留「系统」，其更新部门同样为「系统」
        updater: run.updater || SOP_MOCK_UPDATER,
        updaterDept:
          run.updaterDept || (run.updater === SOP_SYSTEM_UPDATER ? SOP_SYSTEM_UPDATER : SOP_MOCK_UPDATER_DEPT),
        taskAudienceScope: audienceScope,
        sendContents: sendContentsOf(run, template),
        // 生成时归属期次：生成后进入动态复核期，发送前 10 分钟冻结（仅留痕）
        lockedTermName: deriveLockedTermName(run)
      }
    })
  return { plan, taskRuns: runs, templateDays: template?.days ?? [] }
}

/**
 * 生成时归属期次：任务在「内容生成提醒时间」生成，同时解析客户唯一归属期次并圈定名单。
 *
 * 口径（对应文档 2.5.2 表「生成时结果」）：
 *   名单已圈定        客户解析出唯一归属期次 → 按该期次挂靠并写入发送名单，进入动态复核期；
 *   无归属·不生成     客户无任何进班记录 → 五关判定②不通过，不生成任务；
 *   动态复核          生成后 → 发送前 10 分钟：重跑五关，任一关不再通过 → 该客户标记「已失效」不发送；
 *   冻结              到「发送前 10 分钟」名单冻结，此后不再改判，按当前有效名单发送。
 *
 * 约束：
 *   - 仅「待发送」任务展示生成时归属期次，已执行/异常/已取消均为历史任务，展示「—」；
 *   - 本字段只做留痕，不参与任何拦截判定（失效判定以实时复核结果为准）。
 */
function deriveLockedTermName(run: IntelliSopPlanTaskRun): string | undefined {
  // 仅「待发送」任务展示生成时归属期次；已执行/异常/已取消的历史任务展示「—」
  if (run.status !== 'pending') return undefined
  const plan = plans.find((p) => p.id === run.planId)
  return plan?.termName || run.termName || undefined
}

/** 手工样例行优先，避免自动编排覆盖演示状态（与待审核发送列表一致） */
function pickHandcraftedRuns(runs: IntelliSopPlanTaskRun[]) {
  const handcrafted = runs.filter(
    (r) => r.id.startsWith('run-mk-') || r.id.startsWith('run-rs-') || /^run-\d+$/.test(r.id)
  )
  return handcrafted.length ? handcrafted : runs
}

/** 任务明细列表：优先展示各审核/发送/逾期组合样例 */
function sortTaskReportRows(rows: NonNullable<ReturnType<typeof buildTaskReportRow>>[]) {
  const demoScore = (row: NonNullable<ReturnType<typeof buildTaskReportRow>>) => {
    const name = row.taskName || ''
    let score = 0
    if (name.includes('已审核待发送') || name.includes('已审核未发送')) score += 1000
    if (name.includes('逾期未发')) score += 950
    if (sopSendOutcomeForReviewList(row) === 'partial') score += 900
    if (name.includes('已审核已发送') || name.includes('任务03·已审核已发送')) score += 850
    if (sopReviewListStatus(row) === 'pending') score += 800
    if (!sopIsOverdue(row)) score += 100
    return score
  }
  return rows.sort((a, b) => {
    const ds = demoScore(b) - demoScore(a)
    if (ds) return ds
    return String(b.scheduledAt).localeCompare(String(a.scheduledAt))
  })
}

/**
 * 执行报表 · 任务明细：按「SOP + 任务」聚合；多部门时按负责部门再拆行。
 */
function buildTaskReportRow(
  bucket: { key: string; tplId: string },
  runs: typeof taskRuns,
  deptScope?: string
) {
  const scopedRuns = deptScope ? runsTouchingDept(runs, deptScope) : runs
  if (!scopedRuns.length) return null
  const runIds = scopedRuns.map((r) => r.id)
  const touch = deliveryStatsForRunIds(runIds, deptScope)
  const first = scopedRuns[0]
  const plan = plans.find((p) => p.id === first.planId)
  const tpl = templates.find((t) => t.id === bucket.tplId)
  const liveTask = tpl?.days.flatMap((d) => d.tasks).find((t) => t.id === first.taskId)
  const audienceScope = liveTask
    ? formatTaskAudienceSummary(
        liveTask.taskAudienceExtra,
        tpl?.audienceSummary || plan?.audienceRule || '全部在期客户'
      )
    : first.taskAudienceScope || plan?.audienceRule || '—'
  const termNames = [
    ...new Set(
      scopedRuns.map((r) => {
        const p = plans.find((x) => x.id === r.planId)
        return r.termName || p?.termName || '—'
      })
    )
  ]
  const serviceDates = [
    ...new Set(scopedRuns.map((r) => r.serviceDate || r.scheduledAt.slice(0, 10)).filter(Boolean))
  ].sort()
  const allCancelled = scopedRuns.every((r) => r.status === 'cancelled')
  const active = scopedRuns.filter((r) => r.status !== 'cancelled')
  const anyPending = active.some(
    (r) => r.contentConfirmStatus === 'pending' || !r.contentConfirmStatus
  )
  const allNeedless =
    active.length > 0 && active.every((r) => r.contentConfirmStatus === 'not_required')
  const allConfirmed =
    active.length > 0 &&
    active.every(
      (r) =>
        r.contentConfirmStatus === 'confirmed' ||
        r.contentConfirmStatus === 'skipped' ||
        r.contentConfirmStatus === 'not_required'
    )
  const contentConfirmStatus: IntelliSopPlanTaskRun['contentConfirmStatus'] = allCancelled
    ? 'skipped'
    : anyPending
      ? 'pending'
      : allNeedless
        ? 'not_required'
        : allConfirmed
          ? 'confirmed'
          : 'pending'
  const scheduledSorted = [...scopedRuns].sort((a, b) =>
    String(a.scheduledAt).localeCompare(String(b.scheduledAt))
  )
  const earliest = scheduledSorted[0]
  const latestEnded = [...scopedRuns]
    .map((r) => r.endedAt)
    .filter((v) => v && v !== '—')
    .sort()
    .at(-1)
  const reviewPending = contentConfirmStatus === 'pending'
  let endedAt = latestEnded || '—'
  let rowStatus: IntelliSopPlanTaskRun['status'] = allCancelled ? 'cancelled' : earliest.status
  let targetTotal = touch.targetTotal
  let successCount = touch.successCount
  let failCount = touch.failCount
  let expiredCount = touch.expiredCount
  /** 已取消客户数：人工在明细/待审核列表取消，取消后不发送，独立于审核状态统计 */
  const cancelledCount = touch.cancelledCount
  if (reviewPending) {
    endedAt = '—'
    successCount = 0
    failCount = 0
    expiredCount = 0
    if (!allCancelled) rowStatus = 'pending'
    targetTotal = active.reduce((n, r) => n + (r.targetTotal || 0), 0)
  }
  const reviewedAt = reviewPending
    ? '—'
    : scopedRuns.map((r) => r.reviewedAt).find((v) => v && v !== '—') || first.reviewedAt || '—'
  const overdueRuns = reviewPending
    ? scopedRuns.map((r) => ({ ...r, endedAt: '—' as const }))
    : scopedRuns
  const rowId = deptScope ? `task-agg:${bucket.key}|${deptScope}` : `task-agg:${bucket.key}`
  return {
    ...first,
    id: rowId,
    planId: first.planId,
    planIds: [...new Set(scopedRuns.map((r) => r.planId))],
    runIds,
    taskName: liveTask?.name || first.taskName,
    taskAudienceScope: audienceScope,
    serviceDate:
      serviceDates.length <= 2
        ? serviceDates.join('、') || earliest.serviceDate
        : `${serviceDates[0]} 等${serviceDates.length}天`,
    scheduledAt: earliest.scheduledAt,
    endedAt,
    executedAt: endedAt,
    contentGenRemindAt: earliest.contentGenRemindAt,
    contentConfirmStatus,
    status: rowStatus,
    targetTotal,
    successCount,
    failCount,
    expiredCount,
    cancelledCount,
    cancelledAt: scopedRuns.map((r) => r.cancelledAt).find((v) => v) || first.cancelledAt,
    reviewedAt,
    updatedAt:
      scopedRuns
        .map((r) => r.updatedAt || r.reviewedAt || '')
        .filter((v) => v && v !== '—')
        .sort()
        .at(-1) || first.updatedAt,
    sendContents: sendContentsForTaskReport(scopedRuns, tpl),
    planName: plan?.templateName || tpl?.name || '—',
    templateName: plan?.templateName || tpl?.name || first.templateName,
    termName: termNames.join('、'),
    termNames,
    deptScope,
    deptNameList: deptScope ? [deptScope] : deptNamesForRunIds(runIds),
    deptNames: (() => {
      if (deptScope) return deptScope
      const depts = deptNamesForRunIds(runIds)
      return depts.length ? depts.join('、') : undefined
    })(),
    isOverdue: sopAnyRunOverdue(overdueRuns)
  }
}

export function fetchAllPlanTaskRunsMock() {
  initTemplatePlanSeed()
  runAutoSopSync()
  type Bucket = { key: string; runs: typeof taskRuns; tplId: string }
  const buckets = new Map<string, Bucket>()
  for (const run of taskRuns) {
    const plan = plans.find((p) => p.id === run.planId)
    const tplId = plan?.templateId || run.templateName || '—'
    const key = `${tplId}|${run.taskId}`
    const hit = buckets.get(key)
    if (hit) hit.runs.push(run)
    else buckets.set(key, { key, runs: [run], tplId })
  }
  const rows: ReturnType<typeof buildTaskReportRow>[] = []
  for (const bucket of buckets.values()) {
    const runs = pickHandcraftedRuns(bucket.runs)
    const depts = deptNamesForRunIds(runs.map((r) => r.id))
    if (depts.length <= 1) {
      const row = buildTaskReportRow(bucket, runs, depts[0])
      if (row) rows.push(row)
      continue
    }
    for (const dept of depts) {
      const row = buildTaskReportRow(bucket, runs, dept)
      if (row) rows.push(row)
    }
  }
  return sortTaskReportRows(rows.filter((row): row is NonNullable<typeof row> => Boolean(row)))
}

/** 客户明细的归属期次：与任务生成时挂靠的唯一归属期次一致，先取 run、再兜底 plan */
function resolveDeliveryTermName(d: IntelliSopRecipientDelivery) {
  const run = taskRuns.find((r) => r.id === d.taskRunId)
  if (run?.termName) return run.termName
  const plan = plans.find((p) => p.id === d.planId)
  return plan?.termName || '—'
}

export function fetchPlanTaskRecipientsMock(
  _planId: string,
  taskRunId: string,
  runIds?: string[],
  dept?: string
) {
  initTemplatePlanSeed()
  const ids = (runIds?.length ? runIds : [taskRunId]).filter(Boolean)
  const filter = (d: IntelliSopRecipientDelivery) => ids.includes(d.taskRunId)
  if (!dept) {
    return deliveries
      .filter(filter)
      .map((d) => ({ ...d, termName: d.termName || resolveDeliveryTermName(d) }))
  }
  const scoped = deliveries.filter((d) => filter(d) && d.deptName === dept)
  /**
   * 按执行组拆行时，本行只承载该组客户：
   * - 该组确有明细 → 只返回本组，条数与行「目标客户数」一致；
   * - 该组无明细（历史聚合数据未按部门落库）→ 退回全量，保证「有目标客户数必有客户」。
   */
  const rows = scoped.length ? scoped : deliveries.filter(filter)
  return rows.map((d) => ({ ...d, termName: d.termName || resolveDeliveryTermName(d) }))
}

function resolveTermsForTemplate(tpl: IntelliSopTemplate) {
  const scope = tpl.scope
  if (scope.termScopeMode === 'specified' && scope.termIds.length) {
    return scope.termIds.map((id) => ({
      id,
      label: SOP_TEMPLATE_TERM_OPTIONS.find((t) => t.id === id)?.label || id
    }))
  }
  // 全部期次：按课程类型 + 期型 + 期次状态（已完期/未完期）筛出候选期次
  const courseType = scope.courseType || '训练营'
  const termTypes = scope.termTypes?.length
    ? scope.termTypes
    : scope.termType
      ? [scope.termType]
      : []
  const expectCompleted =
    scope.termCompletedState === 'completed' || scope.isCompletedTerm === 'yes'
  return SOP_TEMPLATE_TERM_OPTIONS.filter((t) => {
    if (t.courseType !== courseType) return false
    if (termTypes.length && !termTypes.includes(t.termType)) return false
    return expectCompleted ? isTermCompleted(t.id) : isTermInProgress(t.id)
  }).map((t) => ({ id: t.id, label: t.label }))
}

/**
 * 按期次创建计划实例。
 * 库存 SOP（期次状态=已完期）不按期次拆实例：一个模板只建一个实例，期次不落到实例的
 * termId 上，改为把模板圈定的期次集合挂到 termNameList，报表「库存 SOP」据此展示期次列。
 */
function createPlanForTerm(
  tpl: IntelliSopTemplate,
  term: { id: string; label: string },
  startAt: string,
  stockTermNames?: string[]
): IntelliSopPlanInstance {
  const seq = plans.length + 1
  const suffix = normalizeInstanceNameSuffix(tpl.instanceNameSuffix)
  const isStock = Boolean(stockTermNames?.length)
  const termNames = isStock ? [...stockTermNames!] : [term.label]
  return {
    id: `plan-${seq}-${isStock ? 'stock' : term.id}`,
    templateId: tpl.id,
    // 库存 SOP 无单一期次，实例名只带模板后缀；在期 SOP = 期次名称 + 后缀
    templateName: isStock
      ? formatSopInstanceDisplayName(tpl.name, suffix)
      : formatSopInstanceDisplayName(term.label, suffix),
    planCode: `SLSOP${startAt.slice(0, 10).replace(/-/g, '')}${String(seq).padStart(3, '0')}-${term.id.slice(-3)}`,
    creator: '当前用户',
    contentTags: ['文本话术'],
    managedAccountStatus: '在线 2/2',
    totalTasks: tpl.taskCount,
    generatedTaskCount: 0,
    reviewedTaskCount: 0,
    executedTaskCount: 0,
    pendingTaskCount: tpl.taskCount,
    executedRate: 0,
    audienceRule: tpl.audienceSummary,
    targetTotal: 0,
    successCount: 0,
    failCount: 0,
    lostCount: 0,
    startAt: `${startAt.slice(0, 10)} 00:00`,
    createdAt: '2026-12-05 16:00',
    status: 'draft',
    instancePhase: 'not_started',
    termId: isStock ? undefined : term.id,
    termName: isStock ? termNames.join('、') : term.label,
    termNameList: termNames,
    termScopeMode: tpl.scope?.termScopeMode,
    reportRegion: isStock ? 'stock' : 'in_progress',
    serviceDate: startAt.slice(0, 10),
    dailyConfirmStatus: 'pending'
  }
}

/** 种子缺省：文本需审，其它默认无需审（与素材库默认策略对齐） */
function ensureTaskContentReviewFlags(task: {
  contents?: { kind: string; needReviewBeforeSend?: boolean }[]
}) {
  for (const c of task.contents ?? []) {
    if (c.needReviewBeforeSend === undefined) {
      c.needReviewBeforeSend = c.kind === 'text'
    }
  }
}

/** 任务生成即圈定目标客户；未发送前客户明细仍可查看（状态=pending） */
function seedPendingDeliveriesForRun(
  plan: IntelliSopPlanInstance,
  runId: string,
  count: number,
  groups: string[]
) {
  const exist = deliveries.some((d) => d.taskRunId === runId)
  if (exist) return
  for (let i = 0; i < count; i++) {
    const seq = deliveries.length
    deliveries.push({
      id: `del-${runId}-${i + 1}`,
      planId: plan.id,
      taskRunId: runId,
      customerId: `C${String(20000000 + seq + 1)}`,
      customerName: `客户${i + 1}`,
      remarkName: '',
      salesperson: plan.staffName || `销售${(seq % 6) + 1}`,
      deptName: pickDeliveryDept(groups, i),
      managedAccount: '托管账号-01',
      status: 'pending',
      failReason: '—',
      sentAt: '—'
    })
  }
  if (!plan.targetTotal) {
    plan.targetTotal = count
  }
}

function spawnTaskRunsForServiceDate(
  plan: IntelliSopPlanInstance,
  tpl: IntelliSopTemplate,
  termLabel: string,
  serviceDate: string
) {
  // 未开始（未到计划开始时间／新建实例）与已禁用：均不生成任务
  if (plan.instancePhase === 'disabled' || plan.instancePhase === 'not_started') return
  const start = dayjs(plan.startAt.slice(0, 10))
  const dayIndex = dayjs(serviceDate.slice(0, 10)).diff(start, 'day') + 1
  if (dayIndex < 1) return
  const day = tpl.days.find((d) => d.dayIndex === dayIndex)
  if (!day) return
  const remindCfg = normalizeTaskGenRemindConfig(tpl.taskGenRemind)
  for (const task of day.tasks) {
    const dup = taskRuns.some(
      (r) => r.planId === plan.id && r.taskId === task.id && r.serviceDate === serviceDate
    )
    if (dup) continue
    const sendAt = resolveTaskSendDateTime(serviceDate, task.schedule)
    const remindAt = computeContentGenRemindAt(remindCfg, sendAt)
    const runId = `run-${plan.id}-${task.id}-${serviceDate}`
    ensureTaskContentReviewFlags(task)
    const needsReview = resolveTaskNeedsReviewByMaterials(task)
    const audienceReach = Math.max(
      1,
      Math.min(
        20,
        Math.floor((tpl.audienceConfig?.estimatedReach || plan.targetTotal || 8) / 40) || 5
      )
    )
    taskRuns.push({
      id: runId,
      planId: plan.id,
      dayIndex,
      dayLabel: `第${dayIndex}天 ${serviceDate.slice(5).replace('-', '-')}`,
      taskId: task.id,
      taskName: task.name,
      scheduledAt: formatDateTime(sendAt),
      endedAt: '—',
      status: 'pending',
      managedAccountStatus: plan.managedAccountStatus,
      targetTotal: audienceReach,
      successCount: 0,
      failCount: 0,
      taskAudienceScope: formatTaskAudienceSummary(
        task.taskAudienceExtra,
        tpl.audienceSummary || plan.audienceRule
      ),
      serviceDate: serviceDate.slice(0, 10),
      contentGenRemindAt: formatDateTime(remindAt),
      contentConfirmStatus: needsReview ? 'pending' : 'not_required',
      reviewedAt: needsReview ? undefined : '—',
      templateName: tpl.name,
      termName: termLabel,
      updatedAt: formatDateTime(remindAt),
      updater: SOP_SYSTEM_UPDATER,
      updaterDept: SOP_SYSTEM_UPDATER
    })
    seedPendingDeliveriesForRun(plan, runId, audienceReach, templateExecGroups(tpl))
  }
  refreshPlanTaskStats(plan)
  plan.serviceDate = serviceDate.slice(0, 10)
}

const PLAN_REPORT_METRICS: Record<string, Partial<IntelliSopPlanInstance>> = {
  'plan-demo-1': {
    classPhase: '社群期',
    staffName: '张敏',
    overdueExecRate: 8,
    overdueMissRate: 5,
    reviewMinutesAvg: 12,
    coverage: 91,
    modifyRate: 18,
    firstPassRate: 72,
    sendFailRate: 42
  },
  'plan-demo-2': {
    classPhase: '社群期',
    staffName: '李华',
    overdueExecRate: 4,
    overdueMissRate: 2,
    reviewMinutesAvg: 9,
    coverage: 88,
    modifyRate: 11,
    firstPassRate: 78,
    sendFailRate: 12
  },
  'plan-demo-3': {
    classPhase: '服务期',
    staffName: '李华',
    overdueExecRate: 0,
    overdueMissRate: 0,
    reviewMinutesAvg: null,
    coverage: 0,
    modifyRate: 0,
    firstPassRate: 0,
    sendFailRate: 0
  }
}

function applyPlanReportMetrics(plan: IntelliSopPlanInstance) {
  const extra = PLAN_REPORT_METRICS[plan.id]
  if (!extra) return
  Object.assign(plan, extra)
}

function isTaskRunReviewed(run: (typeof taskRuns)[number]) {
  return (
    run.contentConfirmStatus === 'confirmed' ||
    run.contentConfirmStatus === 'skipped' ||
    run.contentConfirmStatus === 'not_required'
  )
}

function isTaskRunExecuted(run: (typeof taskRuns)[number]) {
  return Boolean(run.endedAt && run.endedAt !== '—')
}

function isTaskRunOverdueUnsent(run: (typeof taskRuns)[number]) {
  if (isTaskRunExecuted(run)) return false
  const ts = Date.parse(run.scheduledAt.replace(' ', 'T'))
  return !Number.isNaN(ts) && ts < Date.now()
}

function isTaskRunOverdueExecuted(run: (typeof taskRuns)[number]) {
  if (!isTaskRunExecuted(run)) return false
  const endTs = Date.parse(run.endedAt.replace(' ', 'T'))
  const planTs = Date.parse(run.scheduledAt.replace(' ', 'T'))
  return !Number.isNaN(endTs) && !Number.isNaN(planTs) && endTs > planTs
}

function refreshPlanTaskStats(plan: IntelliSopPlanInstance) {
  const runs = taskRuns.filter((item) => item.planId === plan.id)
  plan.generatedTaskCount = runs.length
  plan.notRequiredTaskCount = runs.filter(
    (item) => item.contentConfirmStatus === 'not_required'
  ).length
  plan.reviewedTaskCount = runs.filter(
    (item) => item.contentConfirmStatus === 'confirmed' || item.contentConfirmStatus === 'skipped'
  ).length
  plan.pendingReviewTaskCount = runs.filter(
    (item) =>
      item.status !== 'cancelled' &&
      (item.contentConfirmStatus === 'pending' || !item.contentConfirmStatus)
  ).length
  const executed = runs.filter((item) => isTaskRunExecuted(item)).length
  plan.executedTaskCount = executed
  plan.overdueExecutedTaskCount = runs.filter((item) => isTaskRunOverdueExecuted(item)).length
  const awaitingSend = runs.filter(
    (item) => item.status !== 'cancelled' && isTaskRunReviewed(item) && !isTaskRunExecuted(item)
  )
  plan.cancelledTaskCount = runs.filter((item) => item.status === 'cancelled').length
  plan.overduePendingTaskCount = awaitingSend.filter((item) => isTaskRunOverdueUnsent(item)).length
  plan.pendingExecuteTaskCount = Math.max(0, awaitingSend.length)
  if (plan.totalTasks < runs.length) plan.totalTasks = runs.length
  plan.pendingTaskCount = Math.max(0, plan.totalTasks - executed)
  plan.executedRate = plan.totalTasks ? Math.round((executed / plan.totalTasks) * 100) : 0
  const reviewDen = Math.max(0, plan.generatedTaskCount - (plan.notRequiredTaskCount ?? 0))
  plan.reviewedRate = reviewDen ? Math.round((plan.reviewedTaskCount / reviewDen) * 100) : 0
  plan.unexecutedRate = plan.totalTasks
    ? Math.round((plan.pendingTaskCount / plan.totalTasks) * 100)
    : 0
  if (plan.executedTaskCount) {
    plan.overdueExecRate = Math.round(
      ((plan.overdueExecutedTaskCount ?? 0) / plan.executedTaskCount) * 100
    )
  }
  if (plan.targetTotal > 0) {
    plan.customerSuccessRate = Math.round((plan.successCount / plan.targetTotal) * 100)
    plan.customerFailRate = Math.round((plan.failCount / plan.targetTotal) * 100)
    plan.customerExpiredRate = Math.round(((plan.expiredCount ?? 0) / plan.targetTotal) * 100)
  }
  const runIds = runs.map((item) => item.id)
  const depts = deptNamesForRunIds(runIds)
  plan.deptNameList = depts
  plan.deptNames = depts.length ? depts.join('、') : undefined
  applyPlanReportMetrics(plan)
}

/** @deprecated 原型已改为计划开始自动建实例，保留 API 兼容 */
export function generatePlanFromTemplateMock(templateId: string, ..._args: string[]) {
  void _args
  initTemplatePlanSeed()
  runAutoSopSync()
  const hit = plans.find((p) => p.templateId === templateId)
  if (!hit) throw new Error('尚未到达计划开始时间或无可应用期次')
  return hit
}

/** @deprecated 由自动编排替代 */
export function generateDailySopContentMock(..._args: string[]) {
  void _args
  return fetchSubTaskSendListMock()
}

/** 演示用：文本 + 图片 + 视频 + 文件 */
function demoSendContentsWithMedia(text: {
  id: string
  name: string
  body: string
  needReviewBeforeSend?: boolean
}): SopSendContentPiece[] {
  return ensureSendContentsWithMedia([
    {
      id: text.id,
      order: 1,
      kind: 'text',
      name: text.name,
      body: text.body,
      media: '',
      prompt: '',
      needReviewBeforeSend: text.needReviewBeforeSend ?? true
    }
  ])
}

function sendContentsRichness(pieces: SopSendContentPiece[]) {
  return pieces.filter((p) => p.kind !== 'text').length * 10 + pieces.length
}

/** 任务明细聚合行：优先展示含图/视频/文件的内容样例 */
function sendContentsForTaskReport(runs: IntelliSopPlanTaskRun[], tpl?: IntelliSopTemplate) {
  let best: SopSendContentPiece[] = []
  let bestScore = -1
  for (const run of runs) {
    const pieces = sendContentsOf(run, tpl)
    const score = sendContentsRichness(pieces)
    if (score > bestScore) {
      best = pieces
      bestScore = score
    }
  }
  return ensureSendContentsWithMedia(best)
}

function sendContentsOf(
  run: IntelliSopPlanTaskRun,
  tpl?: IntelliSopTemplate
): SopSendContentPiece[] {
  const task = tpl?.days.flatMap((day) => day.tasks).find((item) => item.id === run.taskId)
  const piecesFromTemplate = (task?.contents ?? [])
    .filter((item) => !item.deleted)
    .map((item, index) => sendPieceFromTemplateContent(item, index + 1))
    .filter((item): item is SopSendContentPiece => Boolean(item))

  if (run.sendContents?.length) {
    const stored = run.sendContents.map((item) => normalizeSendContentPiece({ ...item }))
    if (
      piecesFromTemplate.length &&
      sendContentsRichness(piecesFromTemplate) > sendContentsRichness(stored)
    ) {
      return piecesFromTemplate
    }
    return stored
  }
  if (!piecesFromTemplate.length) {
    return [
      {
        id: `${run.id}-content-1`,
        order: 1,
        kind: 'text',
        name: run.taskName,
        body: run.taskName,
        media: '',
        prompt: '',
        needReviewBeforeSend: true
      }
    ]
  }
  return piecesFromTemplate
}

function persistSendContentPiece(item: SopSendContentPiece): SopSendContentPiece {
  const next = { ...item }
  if (!next.media.startsWith('blob:')) return next
  if (next.kind === 'image') {
    next.media = '/sop-materials/schedule-poster.svg'
  } else if (next.kind === 'video') {
    next.media = 'mock://video/reviewed.mp4'
  } else if (next.kind === 'file') {
    next.media = `mock://file/${encodeURIComponent(next.name || 'file.bin')}`
  }
  return next
}

/** 审核写回发送内容（支持聚合行 id=agg-…）。POST /intelligent-sop/sub-task-sends/review */
export function saveSubTaskSendReviewMock(id: string, contents: SopSendContentPiece[]) {
  initTemplatePlanSeed()
  const persisted = contents.map(persistSendContentPiece)
  const reviewedAt = '2026-12-13 19:10'
  const targets = matchAggRuns(id)
  if (!targets.length) throw new Error('任务不存在')
  for (const run of targets) {
    if (run.status === 'cancelled') continue
    run.sendContents = persisted.map((item) => ({ ...item }))
    run.contentConfirmStatus = 'confirmed'
    run.reviewedAt = reviewedAt
    run.updatedAt = reviewedAt
    // 人工审核统一记一个演示更新人；审核人本身由「审核人」列单独展示
    run.updater = SOP_MOCK_UPDATER
    run.updaterDept = SOP_MOCK_UPDATER_DEPT
  }
  return {
    reviewedAt,
    sendContents: persisted.map((item) => ({ ...item }))
  }
}

/**
 * 按「SOP 模板 + 子任务 + 执行组」唯一聚合（期次不拆行）。
 * 一个任务一个组生成一条数据，由该组对应角色的人审核；
 * 该组没有该角色的人时，沿组织树向上逐级查找（见 reviewAssignment）。
 */
/**
 * 聚合行「生成时归属期次」：取本行覆盖 run 中第一个可用值。
 * 同一条聚合行往往跨越多个期次（期次名称已在「期次名称」列展示），
 * 此列只做留痕，多值以「等 N 期次」收口，不参与任何拦截判定。
 */
function aggregateLockedTermName(runs: IntelliSopPlanTaskRun[]): string | undefined {
  const names = runs.map((r) => deriveLockedTermName(r)).filter(Boolean) as string[]
  if (!names.length) return undefined
  const unique = [...new Set(names)]
  if (unique.length === 1) return unique[0]
  return `${unique[0]} 等 ${unique.length} 个期次`
}

export function fetchSubTaskSendListMock(): IntelliSopSubTaskSendRow[] {
  initTemplatePlanSeed()
  runAutoSopSync()
  type Bucket = {
    key: string
    runs: typeof taskRuns
    tpl?: IntelliSopTemplate
    group: string
  }
  const buckets = new Map<string, Bucket>()
  for (const r of taskRuns) {
    if (r.contentConfirmStatus === 'not_required' && r.status !== 'cancelled') continue
    const plan = plans.find((p) => p.id === r.planId)
    const tpl = templates.find((t) => t.id === plan?.templateId)
    const groups = groupNamesForRunIds([r.id])
    const groupList = groups.length ? groups : [SOP_EXEC_DEPT_OPTIONS[0]]
    for (const group of groupList) {
      /** 一格一组：SOP + 子任务 + 执行组 唯一 */
      const key = `${aggKeyBaseForRun(r)}|${group}`
      const hit = buckets.get(key)
      if (hit) hit.runs.push(r)
      else buckets.set(key, { key, runs: [r], tpl, group })
    }
  }
  const rows: IntelliSopSubTaskSendRow[] = []
  for (const bucket of buckets.values()) {
    /** 手工样例优先，避免自动编排同 taskId 的「待审核」覆盖演示状态 */
    const runs = pickHandcraftedRuns(bucket.runs)
    const first = runs[0]
    const group = bucket.group
    const reviewAssignment = (() => {
      const res = resolveSopReviewerByGroup(group)
      return {
        groupName: res.groupName,
        role: res.role,
        roleLabel: res.roleLabel,
        reviewerName: res.reviewerName,
        reviewerDeptName: res.reviewerDeptName,
        sourceLabel: sopReviewerSourceLabel(res)
      }
    })()
    const plan = plans.find((p) => p.id === first.planId)
    const tpl = bucket.tpl || templates.find((t) => t.id === plan?.templateId)
    const liveTask = tpl?.days.flatMap((d) => d.tasks).find((t) => t.id === first.taskId)
    const termNames = [
      ...new Set(
        runs.map((r) => {
          const p = plans.find((x) => x.id === r.planId)
          return r.termName || p?.termName || '—'
        })
      )
    ]
    const serviceDates = [
      ...new Set(runs.map((r) => r.serviceDate || r.scheduledAt.slice(0, 10)).filter(Boolean))
    ].sort()
    const allCancelled = runs.every((r) => r.status === 'cancelled')
    const anyPendingReview = runs.some(
      (r) =>
        r.status !== 'cancelled' &&
        (r.contentConfirmStatus === 'pending' || !r.contentConfirmStatus)
    )
    const allReviewed = runs
      .filter((r) => r.status !== 'cancelled')
      .every((r) => r.contentConfirmStatus === 'confirmed' || r.contentConfirmStatus === 'skipped')
    const contentConfirmStatus = allCancelled
      ? 'skipped'
      : anyPendingReview
        ? 'pending'
        : allReviewed
          ? 'confirmed'
          : 'pending'
    const reviewedAt =
      contentConfirmStatus === 'confirmed'
        ? runs.map((r) => r.reviewedAt || '').find((v) => v && v !== '—') || '—'
        : '—'
    const cancelledAt =
      runs.map((r) => r.cancelledAt || '').find((v) => v && v !== '—') || (allCancelled ? '—' : '')
    const updatedAt =
      runs
        .map((r) => r.updatedAt || r.reviewedAt || r.cancelledAt || '')
        .filter((v) => v && v !== '—')
        .sort()
        .at(-1) || '—'
    const updater = runs.map((r) => r.updater || '').find((v) => v) || '—'
    const audienceScope =
      liveTask && tpl
        ? formatTaskAudienceSummary(
            liveTask.taskAudienceExtra,
            tpl.audienceSummary || first.taskAudienceScope || '全部在期客户'
          )
        : first.taskAudienceScope || '—'
    const scheduledSorted = [...runs].sort((a, b) =>
      String(a.scheduledAt).localeCompare(String(b.scheduledAt))
    )
    const earliest = scheduledSorted[0]
    const latestEnded = [...runs]
      .map((r) => r.endedAt)
      .filter((v) => v && v !== '—')
      .sort()
      .at(-1)
    const reviewPending = contentConfirmStatus === 'pending'
    const activeRuns = runs.filter((r) => r.status !== 'cancelled')
    /**
     * 本行仅统计「该执行组」范围内的投递，避免一格一组时数字重复累加。
     * 注意：必须用「全部 run」而非 activeRuns —— 整行被取消的 run 其客户明细
     * 仍要计入「已取消客户数」，否则取消后数字会归零、状态回退成「未发送」。
     */
    const groupStats = deliveryStatsForRunIds(
      runs.map((r) => r.id),
      group
    )
    let aggSuccess = groupStats.successCount
    let aggFail = groupStats.failCount
    let aggExpired = groupStats.expiredCount
    let aggCancelled = groupStats.cancelledCount
    let aggExecutedAt = latestEnded || '—'
    let aggStatus = allCancelled ? 'cancelled' : earliest.status
    if (reviewPending) {
      aggSuccess = 0
      aggFail = 0
      aggExpired = 0
      aggExecutedAt = '—'
      aggStatus = activeRuns.length ? 'pending' : 'cancelled'
    }
    rows.push({
      id: bucket.key,
      planId: first.planId,
      planIds: [...new Set(runs.map((r) => r.planId))],
      runIds: runs.map((r) => r.id),
      taskId: first.taskId,
      instanceName: plan
        ? formatSopInstanceDisplayName(
            termNames[0] || '—',
            normalizeInstanceNameSuffix(tpl?.instanceNameSuffix)
          )
        : first.templateName || '—',
      templateName: first.templateName || plan?.templateName || '—',
      termName: termNames.join('、'),
      termNames,
      serviceDate:
        serviceDates.length <= 2
          ? serviceDates.join('、') || earliest.serviceDate || earliest.scheduledAt.slice(0, 10)
          : `${serviceDates[0]} 等${serviceDates.length}天`,
      dayLabel: first.dayLabel,
      taskName: liveTask?.name || first.taskName,
      taskAudienceScope: audienceScope,
      contentGenRemindAt: earliest.contentGenRemindAt || '—',
      scheduledAt: earliest.scheduledAt,
      reviewedAt: reviewPending ? '—' : reviewedAt,
      executedAt: aggExecutedAt,
      cancelledAt: cancelledAt || undefined,
      updatedAt,
      updater,
      // 系统自动生成的数据：更新人与更新部门均为「系统」；人工更新统一记演示人名与部门
      updaterDept:
        runs.map((r) => r.updaterDept || '').find((v) => v) ||
        (updater === SOP_SYSTEM_UPDATER ? SOP_SYSTEM_UPDATER : SOP_MOCK_UPDATER_DEPT),
      sendContents: sendContentsForTaskReport(runs, tpl),
      contentConfirmStatus,
      status: aggStatus,
      targetTotal: groupStats.targetTotal,
      successCount: aggSuccess,
      failCount: aggFail,
      expiredCount: aggExpired,
      cancelledCount: aggCancelled,
      /** 一格一组：本行仅承载该执行组（适用部门） */
      execGroup: group,
      reviewAssignment,
      deptNameList: [group],
      deptNames: group,
      isOverdue: sopAnyRunOverdue(
        reviewPending ? runs.map((r) => ({ ...r, endedAt: '—' as const })) : runs
      ),
      /** 生成时归属期次：仅作留痕；生成后名单进入动态复核期，发送前 10 分钟冻结 */
      lockedTermName: aggregateLockedTermName(runs)
    })
  }
  const sorted = rows.sort((a, b) => {
    const pinFirst = (row: IntelliSopSubTaskSendRow) =>
      row.taskId === 'tt-mk-1' || (row.taskName || '').includes('已审核待发送') ? 0 : 1
    const pa = pinFirst(a)
    const pb = pinFirst(b)
    if (pa !== pb) return pa - pb
    if (a.templateName !== b.templateName) return a.templateName.localeCompare(b.templateName, 'zh')
    if (a.taskName !== b.taskName) return a.taskName.localeCompare(b.taskName, 'zh')
    /** 同一任务下按执行组排列，便于演示「一格一组一条数据」 */
    return String(a.execGroup || '').localeCompare(String(b.execGroup || ''), 'zh')
  })
  /** 无论排序结果如何，强制首条为「已审核 + 未发送」，操作显示「查看」 */
  applyFirstRowReviewedWaitingDemo(sorted)
  return sorted
}

/** 列表首条演示：已审核、等发送（发送状态=未发送），操作=查看 */
function applyFirstRowReviewedWaitingDemo(rows: IntelliSopSubTaskSendRow[]) {
  const first = rows[0]
  if (!first) return
  first.contentConfirmStatus = 'confirmed'
  first.status = 'pending'
  first.reviewedAt = '2026-12-14 09:05'
  first.executedAt = '—'
  first.successCount = 0
  first.failCount = 0
  first.expiredCount = 0
  first.updatedAt = '2026-12-14 09:05'
  // 该行演示「人工审核完成」：更新人统一记演示人名，系统自动生成的行才记「系统」
  first.updater = SOP_MOCK_UPDATER
  first.updaterDept = SOP_MOCK_UPDATER_DEPT
  first.sendContents = demoSendContentsWithMedia({
    id: 'demo-first-reviewed-wait',
    name: '已审核待发送话术',
    body: '内容已审核确认，等待计划时间发送。'
  })
  first.isOverdue = sopAnyRunOverdue(
    (first.runIds || [])
      .map((id) => taskRuns.find((r) => r.id === id))
      .filter((r): r is IntelliSopPlanTaskRun => Boolean(r))
      .map((r) => ({ ...r, endedAt: '—' as const }))
  )
  if (!first.runIds?.length) {
    first.isOverdue = sopIsOverdue({
      scheduledAt: first.scheduledAt,
      status: first.status,
      executedAt: '—'
    })
  }
  for (const runId of first.runIds || []) {
    const run = taskRuns.find((r) => r.id === runId)
    if (!run || run.status === 'cancelled') continue
    run.contentConfirmStatus = 'confirmed'
    run.reviewedAt = '2026-12-14 09:05'
    run.endedAt = '—'
    run.status = 'pending'
    run.successCount = 0
    run.failCount = 0
    run.expiredCount = 0
    run.updater = SOP_MOCK_UPDATER
    run.updaterDept = SOP_MOCK_UPDATER_DEPT
    if (!run.sendContents?.length) {
      run.sendContents = first.sendContents.map((item) => ({ ...item }))
    }
  }
}
