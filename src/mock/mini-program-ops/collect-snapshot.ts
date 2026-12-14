/**
 * 回收记录作业快照补全（Mock 种子回填）
 */
import type { CollectRow, HomeworkTask, PublishContentItem } from '@/types/mini-program-ops'
import { resolveCorrectAnswers } from '@/types/mini-program-ops-format'

function resolveTaskPublishContents(task: HomeworkTask): PublishContentItem[] {
  const fromRule = (task.publishContents || []).filter((item) => {
    if (item.type === 'text') return !!item.text?.trim()
    return false
  })
  if (fromRule.length) return fromRule.map((item) => ({ ...item }))

  const legacy: PublishContentItem[] = []
  const text = task.wecomText?.trim()
  if (text) legacy.push({ id: 'legacy-text', type: 'text', text, delaySeconds: 0 })
  return legacy
}

/** 为已发送但未写入快照的记录，按当前任务配置回填（原型演示） */
export function backfillCollectSnapshots(rows: CollectRow[], taskList: HomeworkTask[]) {
  rows.forEach((row) => {
    const task = taskList.find((item) => item.id === row.taskId)
    if (!task) return
    const sent = !!row.wecomSentTime || row.status !== 'pending'
    if (!sent) return

    if (task.kind === 'strategy') {
      if (!row.snapshotStrategyNames?.length) {
        row.snapshotStrategyNames = [...(task.strategyNames || [])]
      }
      if (row.snapshotPassReturnThreshold === undefined && task.passReturnThreshold !== undefined) {
        row.snapshotPassReturnThreshold = task.passReturnThreshold
      }
      if (row.snapshotRewardThreshold === undefined && task.rewardThreshold !== undefined) {
        row.snapshotRewardThreshold = task.rewardThreshold
      }
      if (!row.snapshotReviewMode) row.snapshotReviewMode = task.reviewMode || 'manual'
      if (!row.snapshotRewardDispatchMode) {
        row.snapshotRewardDispatchMode = task.rewardDispatchMode || 'manual'
      }
    }
    if (task.kind === 'wecom') {
      if (!row.snapshotPublishContents?.length) {
        row.snapshotPublishContents = resolveTaskPublishContents(task)
      }
      if (!row.snapshotCorrectAnswers?.length) {
        row.snapshotCorrectAnswers = resolveCorrectAnswers(task)
      }
      if (!row.snapshotReviewMode) {
        row.snapshotReviewMode = task.reviewMode || 'manual'
      }
      if (!row.snapshotRewardDispatchMode) {
        row.snapshotRewardDispatchMode = task.rewardDispatchMode || 'manual'
      }
    }
  })
}
