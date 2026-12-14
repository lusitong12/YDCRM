/**
 * 作业回收列表 / 批改 Mock（从 homework-mock 拆出，控制单文件行数）
 */
import type {
  CollectActionTimelineItem,
  CollectQuery,
  CollectRow,
  HomeworkContentFile,
  HomeworkTask,
  PublishContentItem
} from '@/types/mini-program-ops'
import {
  canResendCollect,
  isCollectReturnReached,
  matchCollectActionFilter,
  matchCollectReviewFilter,
  matchCollectRewardFilter,
  resolveCorrectAnswers,
  getCollectCorrectAnswers
} from '@/types/mini-program-ops-format'
import type {
  CollectActionStatus,
  CollectReviewFilter,
  CollectRewardStatusFilter
} from '@/types/mini-program-ops-format'
import { collects, paginate, tasks } from './data'
import { applyAutoDeadlineMock, recountTask } from './homework-mock'

const SENDABLE_STATUS = new Set<CollectRow['status']>(['pending', 'sent', 'opened', 'overdue'])

function nowText() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

function parseReturnPercent(value?: string) {
  if (!value) return undefined
  const num = Number(String(value).replace(/%/g, '').trim())
  return Number.isFinite(num) ? num : undefined
}

function formatPublishContentsSummary(items: PublishContentItem[]): string {
  return items
    .map((item, index) => {
      if (item.type === 'text') {
        const text = (item.text || '').trim()
        return text ? `文本：${text.slice(0, 24)}${text.length > 24 ? '…' : ''}` : `文本${index + 1}`
      }
      if (item.type === 'miniprogram') {
        return `小程序：${item.mpTitle || item.mpDesc || '卡片'}`
      }
      if (item.type === 'image') return `图片：${item.file?.name || '图片'}`
      if (item.type === 'video') return `视频：${item.file?.name || '视频'}`
      return `内容${index + 1}`
    })
    .join('；')
}

/** 优先使用策略发布内容快照，兼容旧 wecomText / contentFiles */
function resolveTaskPublishContents(task: HomeworkTask): PublishContentItem[] {
  const fromRule = (task.publishContents || []).filter((item) => {
    if (item.type === 'text') return !!item.text?.trim()
    if (item.type === 'miniprogram') return !!item.mpAppId?.trim()
    if (item.type === 'image' || item.type === 'video') return !!item.file?.name
    return false
  })
  if (fromRule.length) return fromRule

  const legacy: PublishContentItem[] = []
  const text = task.wecomText?.trim()
  if (text) legacy.push({ id: 'legacy-text', type: 'text', text, delaySeconds: 0 })
  ;(task.contentFiles || []).forEach((file, index) => {
    if (!file?.name) return
    const isVideo = /\.(mp4|webm|mov)$/i.test(file.name)
    legacy.push({
      id: `legacy-file-${index}`,
      type: isVideo ? 'video' : 'image',
      file: { name: file.name, url: file.url || '' },
      delaySeconds: 0
    })
  })
  return legacy
}

/** 手动发送时写入作业下发快照，供批改/详情回溯当时配置 */
export function captureCollectHomeworkSnapshot(row: CollectRow, task: HomeworkTask) {
  if (task.kind === 'strategy') {
    row.snapshotStrategyNames = [...(task.strategyNames || [])]
    row.snapshotPassReturnThreshold = task.passReturnThreshold
    row.snapshotRewardThreshold = task.rewardThreshold
    row.snapshotPublishContents = undefined
    row.snapshotCorrectAnswers = undefined
    row.snapshotReviewMode = task.reviewMode || 'manual'
    row.snapshotRewardDispatchMode = task.rewardDispatchMode || 'manual'
    return
  }
  if (task.kind === 'wecom') {
    row.snapshotStrategyNames = undefined
    row.snapshotPublishContents = resolveTaskPublishContents(task).map((item) => ({ ...item }))
    row.snapshotCorrectAnswers = resolveCorrectAnswers(task)
    row.snapshotReviewMode = task.reviewMode || 'manual'
    row.snapshotRewardDispatchMode = task.rewardDispatchMode || 'manual'
  }
}

function buildInitialTimeline(row: CollectRow): CollectActionTimelineItem[] {
  const timeline: CollectActionTimelineItem[] = []
  if (row.wecomSentTime) timeline.push({ label: '已发送', time: row.wecomSentTime })
  if (row.openTime) timeline.push({ label: '已打开', time: row.openTime })
  if (row.submitTime) timeline.push({ label: '已提交', time: row.submitTime })
  return timeline
}

function assertTaskSendable(task?: HomeworkTask) {
  if (!task) throw new Error('作业不存在')
  if (task.status === 'closed') throw new Error('作业已截止，不可发送')
  if (task.status === 'archived') throw new Error('作业已归档，不可发送')
  if (task.status !== 'published') throw new Error('作业未发布，不可发送')
}

const EXPORT_MAX = 10000

function filterCollectRows(params: CollectQuery) {
  applyAutoDeadlineMock()
  let list = [...collects]
  if (!params.taskId) {
    const hiddenIds = new Set(
      tasks.filter((t) => t.status === 'archived' || t.status === 'draft').map((t) => t.id)
    )
    list = list.filter((r) => !hiddenIds.has(r.taskId))
  }
  if (params.taskId) list = list.filter((r) => r.taskId === Number(params.taskId))
  if (params.taskTitle) list = list.filter((r) => r.taskTitle.includes(String(params.taskTitle)))
  if (params.kind) list = list.filter((r) => r.kind === params.kind)
  if (params.status) list = list.filter((r) => r.status === params.status)
  if (params.reviewStatus) {
    list = list.filter((r) => matchCollectReviewFilter(r, params.reviewStatus as CollectReviewFilter))
  }
  if (params.rewardStatus) {
    list = list.filter((r) => {
      const task = tasks.find((t) => t.id === r.taskId)
      return matchCollectRewardFilter(
        r,
        params.rewardStatus as CollectRewardStatusFilter,
        task?.rewardEnabled,
        r.snapshotRewardThreshold ?? task?.rewardThreshold,
        getCollectCorrectAnswers(r, task)
      )
    })
  }
  if (params.actionStatus) {
    list = list.filter((r) => matchCollectActionFilter(r, params.actionStatus as CollectActionStatus))
  }
  if (params.serviceDeptName) {
    const dept = String(params.serviceDeptName).trim()
    list = list.filter((r) => (r.serviceDeptName || '').includes(dept))
  }
  if (params.serviceSalesName) {
    const sales = String(params.serviceSalesName).trim()
    list = list.filter((r) => (r.serviceSalesName || '').includes(sales))
  }
  const keyword = String(params.customerKeyword || '').trim()
  if (keyword) {
    if (params.customerKeywordType === 'customerId') {
      list = list.filter((r) => r.studentId === keyword)
    } else if (params.customerKeywordType === 'nameNickname') {
      list = list.filter((r) => {
        const name = r.customerName || r.studentName || ''
        const nick = r.customerNickname || r.studentName || ''
        return name.includes(keyword) || nick.includes(keyword)
      })
    } else {
      list = list.filter((r) => {
        const name = r.customerName || r.studentName || ''
        const nick = r.customerNickname || r.studentName || ''
        return (
          r.studentId.includes(keyword) || name.includes(keyword) || nick.includes(keyword)
        )
      })
    }
  }
  if (params.ownerName) list = list.filter((r) => r.ownerName.includes(String(params.ownerName)))
  if (params.entrySource) list = list.filter((r) => r.entrySource === params.entrySource)
  if (params.termName) list = list.filter((r) => r.termName.includes(String(params.termName)))
  if (params.submitChannel) list = list.filter((r) => r.submitChannel === params.submitChannel)
  if (params.returnMin !== undefined && params.returnMin !== '') {
    const min = Number(params.returnMin)
    list = list.filter((r) => {
      const val = parseReturnPercent(r.totalReturn)
      return val !== undefined && val >= min
    })
  }
  if (params.returnMax !== undefined && params.returnMax !== '') {
    const max = Number(params.returnMax)
    list = list.filter((r) => {
      const val = parseReturnPercent(r.totalReturn)
      return val !== undefined && val <= max
    })
  }
  return list
}

export function getCollectListMock(params: CollectQuery) {
  const list = filterCollectRows(params)
  const { list: records, total } = paginate(list, params.page, params.pageSize)
  return { records, total }
}

/** 导出：返回当前筛选下全量（最多 1 万条） */
export function exportCollectListMock(params: CollectQuery) {
  const list = filterCollectRows(params)
  if (list.length > EXPORT_MAX) throw new Error('一次最多可导出1万条数据')
  return list
}

export interface ReviewCollectExtras {
  rewardFiles?: HomeworkContentFile[]
  republish?: boolean
}

/** 人工批改：正确可达标发奖；不正确可重发作业内容 */
export function reviewCollectMock(
  id: number,
  pass: boolean,
  reason?: string,
  replyFiles?: HomeworkContentFile[],
  reached?: boolean,
  extras?: ReviewCollectExtras
) {
  const row = collects.find((c) => c.id === id)
  if (!row) throw new Error('记录不存在')
  const task = tasks.find((t) => t.id === row.taskId)
  if (task?.status === 'archived') throw new Error('已归档作业不可批改')
  if (task?.status === 'closed') throw new Error('作业已截止，不可批改')
  if (task?.status !== 'published') {
    throw new Error('作业不可批改')
  }
  if (row.status !== 'submitted' && row.status !== 'rejected') {
    throw new Error('仅待批改或不正确记录可批改')
  }
  const reviewedAt = nowText()
  if (pass) {
    const isStrategy = row.kind === 'strategy'
    const rewardThreshold = row.snapshotRewardThreshold ?? task?.rewardThreshold
    const autoReached =
      isStrategy && isCollectReturnReached(row.totalReturn, rewardThreshold) === true
    row.status = 'done'
    row.doneTime = reviewedAt
    row.reviewTime = reviewedAt
    row.reviewPass = true
    row.reached = isStrategy ? autoReached : undefined
    row.republished = undefined
    row.rejectReason = undefined
    row.replyMessage = reason?.trim() || undefined
    row.replyFiles = replyFiles?.length ? replyFiles : undefined
    let assignedReward = false
    if (isStrategy && autoReached && task?.rewardEnabled) {
      const dispatchMode =
        row.snapshotRewardDispatchMode ?? task.rewardDispatchMode ?? 'manual'
      if (dispatchMode === 'manual') {
        const rewardFiles = extras?.rewardFiles?.length ? extras.rewardFiles : []
        if (!rewardFiles.length) throw new Error('须填写奖励内容')
        row.rewardFiles = rewardFiles
        row.rewardSent = true
        assignedReward = true
      } else if (task.rewardFiles?.length) {
        row.rewardFiles = task.rewardFiles.map((file) => ({ ...file }))
        row.rewardSent = true
        assignedReward = true
      }
    } else if (row.kind === 'wecom' && task?.rewardEnabled) {
      const dispatchMode =
        row.snapshotRewardDispatchMode ?? task.rewardDispatchMode ?? 'manual'
      if (dispatchMode === 'manual') {
        const rewardFiles = extras?.rewardFiles?.length ? extras.rewardFiles : []
        if (!rewardFiles.length) throw new Error('须填写奖励内容')
        row.rewardFiles = rewardFiles
        row.rewardSent = true
        assignedReward = true
      }
    }
    if (!assignedReward) {
      row.rewardFiles = undefined
      row.rewardSent = undefined
    }
  } else {
    if (!reason?.trim()) throw new Error('请填写发给学员的说明')
    row.reviewTime = reviewedAt
    row.reviewPass = false
    row.reached = undefined
    row.rewardFiles = undefined
    row.rewardSent = undefined
    row.rejectReason = reason.trim()
    row.replyMessage = row.rejectReason
    row.replyFiles = replyFiles?.length ? replyFiles : undefined
    if (extras?.republish) {
      row.status = 'sent'
      row.republished = true
      row.submitTime = undefined
      row.doneTime = undefined
      row.openTime = undefined
      row.customerAnswer = undefined
      row.wecomReply = undefined
      row.wecomSentTime = reviewedAt
      if (task) captureCollectHomeworkSnapshot(row, task)
      row.needReview = false
      row.actionTimeline = [{ label: '已发送', time: reviewedAt }]
    } else {
      row.status = 'rejected'
      row.republished = false
    }
  }
  recountTask(row.taskId)
  return row
}

export function batchReviewCollectMock(
  ids: number[],
  pass: boolean,
  reason?: string,
  replyFiles?: HomeworkContentFile[],
  reached?: boolean,
  extras?: ReviewCollectExtras
) {
  if (!ids.length) throw new Error('请先选择记录')
  ids.forEach((id) => reviewCollectMock(id, pass, reason, replyFiles, reached, extras))
  return { count: ids.length }
}

/** 手动发送作业：按策略发布内容下发；未提交前可再次发送 */
export function sendCollectMock(id: number) {
  const row = collects.find((c) => c.id === id)
  if (!row) throw new Error('记录不存在')
  const task = tasks.find((t) => t.id === row.taskId)
  assertTaskSendable(task)
  if (!canResendCollect(row)) throw new Error('客户已提交，不可再发送')
  if (!SENDABLE_STATUS.has(row.status)) throw new Error('当前状态不可发送')

  const contents = resolveTaskPublishContents(task!)
  if (!contents.length) throw new Error('作业策略未配置发布内容')

  const sentAt = nowText()
  const summary = formatPublishContentsSummary(contents)
  if (!row.actionTimeline?.length) row.actionTimeline = buildInitialTimeline(row)
  row.actionTimeline.push({ label: '已发送', time: sentAt, detail: summary })
  row.wecomSentTime = sentAt
  row.entrySource = 'wecom'
  if (row.status === 'pending') row.status = 'sent'
  captureCollectHomeworkSnapshot(row, task!)

  recountTask(row.taskId)
  return row
}

/** 批量发送作业 */
export function batchSendCollectMock(ids: number[]) {
  if (!ids.length) throw new Error('请先选择记录')
  ids.forEach((id) => sendCollectMock(id))
  return { count: ids.length }
}
