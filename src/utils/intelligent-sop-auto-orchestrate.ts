import dayjs from 'dayjs'
import { normalizePlanStartExecMode } from '@/constants/intelligent-sop-plan-start'
import {
  getIntelliSopMockNow,
  resolveTermPlanStartDate
} from '@/constants/intelligent-sop-term-calendar'
import { normalizeTaskGenRemindConfig } from '@/constants/intelligent-sop-task-gen-remind'
import type {
  IntelliSopPlanInstance,
  IntelliSopPlanTaskRun,
  IntelliSopTemplate
} from '@/types/intelligent-sop'
import {
  computeContentGenRemindAt,
  resolveTaskSendDateTime
} from '@/utils/intelligent-sop-task-gen-remind'
import { resolveOrchestrateTerms } from '@/utils/intelligent-sop-term-match'

export type AutoOrchestrateStores = {
  templates: IntelliSopTemplate[]
  plans: IntelliSopPlanInstance[]
  taskRuns: IntelliSopPlanTaskRun[]
  resolveTermsForTemplate: (tpl: IntelliSopTemplate) => { id: string; label: string }[]
  createPlanForTerm: (
    tpl: IntelliSopTemplate,
    term: { id: string; label: string },
    startAt: string,
    /** 库存 SOP：实例不按期次拆，期次集合挂在 termNameList 上 */
    stockTermNames?: string[]
  ) => IntelliSopPlanInstance
  spawnTaskRunsForServiceDate: (
    plan: IntelliSopPlanInstance,
    tpl: IntelliSopTemplate,
    termLabel: string,
    serviceDate: string
  ) => void
}

function shouldMaterializeDay(
  tpl: IntelliSopTemplate,
  planStart: string,
  serviceDate: string,
  now: dayjs.Dayjs
) {
  const svc = dayjs(serviceDate.slice(0, 10))
  if (svc.isBefore(dayjs(planStart), 'day')) return false
  if (svc.isAfter(now, 'day')) return false

  const start = dayjs(planStart.slice(0, 10))
  const dayIndex = svc.diff(start, 'day') + 1
  const day = tpl.days.find((d) => d.dayIndex === dayIndex)
  if (!day?.tasks.length) return false

  const cfg = normalizeTaskGenRemindConfig(tpl.taskGenRemind)
  for (const task of day.tasks) {
    const sendAt = resolveTaskSendDateTime(serviceDate, task.schedule)
    const remindAt = computeContentGenRemindAt(cfg, sendAt)
    if (now.isSame(remindAt) || now.isAfter(remindAt)) return true
  }
  if (cfg.mode === 'daily_fixed' && now.format('YYYY-MM-DD') === serviceDate) {
    const clock = cfg.dailyClock || '09:00:00'
    const fixed = dayjs(`${serviceDate} ${clock}`)
    return now.isSame(fixed) || now.isAfter(fixed)
  }
  return false
}

/**
 * 计划开始时刻：自动创建各班级 SOP 实例；
 * 到达子任务生成提醒时刻：自动挂载当日子任务（Mock 在列表拉取时同步）。
 */
export function syncAutoSopGeneration(stores: AutoOrchestrateStores, now = getIntelliSopMockNow()) {
  for (const tpl of stores.templates.filter((t) => t.status === 'enabled')) {
    const execMode = normalizePlanStartExecMode(
      tpl.planStartExecMode,
      tpl.scope?.courseType,
      tpl.planStartBaseAnchor,
      tpl.planStartExecMode === 'tag_trigger'
    )
    const termState = tpl.scope?.termCompletedState
    const candidateTerms = stores.resolveTermsForTemplate(tpl)
    const terms = resolveOrchestrateTerms(execMode, candidateTerms, termState)
    for (const term of terms) {
      let plan = stores.plans.find(
        (p) => p.templateId === tpl.id && p.termId === term.id && p.status !== 'completed'
      )

      if (!plan) {
        const resolved = resolveTermPlanStartDate(tpl, term.id)
        if (!resolved) continue
        const resolvedAt = dayjs(`${resolved} 00:00:00`)
        if (execMode !== 'immediate' && execMode !== 'tag_trigger' && now.isBefore(resolvedAt)) {
          continue
        }
        if (execMode === 'datetime' && tpl.planStartDatetime) {
          const at = dayjs(tpl.planStartDatetime.replace(' ', 'T'))
          if (at.isValid() && now.isBefore(at)) continue
        }
        plan = stores.createPlanForTerm(
          tpl,
          term,
          resolved,
          termState === 'completed' ? candidateTerms.map((t) => t.label) : undefined
        )
        plan.status = 'running'
        plan.createdAt = resolvedAt.format('YYYY-MM-DD HH:mm')
        stores.plans.unshift(plan)
      } else if (plan.status === 'draft' && plan.instancePhase !== 'disabled') {
        plan.status = 'running'
      }

      if (plan.status === 'completed') continue
      // 未开始 / 已禁用：不生成任何任务（未开始计划 generatedTaskCount 恒为 0）
      if (plan.instancePhase === 'disabled' || plan.instancePhase === 'not_started') continue

      // 已有实例以落库 startAt 为计划起点（立即执行创建时冻结，勿每日重算）
      const planStart = (plan.startAt || '').slice(0, 10)
      if (!planStart) continue
      const planStartAt = dayjs(`${planStart} 00:00:00`)

      const end = now.startOf('day')
      for (
        let cursor = planStartAt.startOf('day');
        !cursor.isAfter(end);
        cursor = cursor.add(1, 'day')
      ) {
        const serviceDate = cursor.format('YYYY-MM-DD')
        if (!shouldMaterializeDay(tpl, planStart, serviceDate, now)) continue
        stores.spawnTaskRunsForServiceDate(plan, tpl, term.label, serviceDate)
      }
      plan.serviceDate = now.format('YYYY-MM-DD')
    }
  }
}
