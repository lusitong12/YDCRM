import type { CollectRow, HomeworkKind, HomeworkTask } from '@/types/mini-program-ops'
import {
  COLLECT_ACTION_LABEL,
  collectActionStatus,
  collectLatestCustomerActionTime,
  formatCollectVerdict,
  formatCollectCustomerName,
  formatCollectCustomerNickname,
  formatCollectRewardReachStatus,
  formatCollectRewardStatus,
  formatCollectRewardContent,
  getCollectCorrectAnswers
} from '@/types/mini-program-ops-format'

function csvCell(value: string | number | undefined | null) {
  const text = value === undefined || value === null ? '' : String(value)
  return `"${text.replace(/"/g, '""')}"`
}

function buildCollectExportHeader(kind?: HomeworkKind, rewardEnabled?: boolean) {
  const headers = [
    '客户ID',
    '客户姓名',
    '客户昵称',
    '服务部门',
    '服务销售人员',
    '客户操作状态',
    '操作时间'
  ]
  if (kind === 'wecom') headers.push('客户回答')
  headers.push('批改结果', '批改时间')
  if (kind === 'strategy') {
    headers.push('策略累计收益')
  }
  if (rewardEnabled) {
    headers.push('奖励达标', '奖励状态', '奖励内容')
  }
  return headers
}

function buildCollectExportRows(
  rows: CollectRow[],
  kind?: HomeworkKind,
  rewardThreshold?: number,
  rewardEnabled?: boolean,
  task?: Pick<HomeworkTask, 'correctAnswers' | 'correctAnswer'>
) {
  return rows.map((row) => {
    const correctAnswers = getCollectCorrectAnswers(row, task)
    const threshold = row.snapshotRewardThreshold ?? rewardThreshold
    const cells: (string | number)[] = [
      row.studentId,
      formatCollectCustomerName(row),
      formatCollectCustomerNickname(row),
      row.serviceDeptName || '',
      row.serviceSalesName || '',
      COLLECT_ACTION_LABEL[collectActionStatus(row)],
      collectLatestCustomerActionTime(row)
    ]
    if (kind === 'wecom') {
      cells.push(row.customerAnswer || '')
    }
    cells.push(formatCollectVerdict(row), row.reviewTime || '')
    if (kind === 'strategy') {
      cells.push(row.totalReturn || '')
    }
    if (rewardEnabled) {
      cells.push(formatCollectRewardReachStatus(row, threshold, correctAnswers))
      cells.push(formatCollectRewardStatus(row, rewardEnabled, threshold, correctAnswers))
      cells.push(formatCollectRewardContent(row))
    }
    return cells
  })
}

/** 导出 CSV（UTF-8 BOM，Excel 可直接打开） */
export function downloadCollectCsv(
  rows: CollectRow[],
  filename: string,
  kind?: HomeworkKind,
  rewardThreshold?: number,
  _passReturnThreshold?: number,
  rewardEnabled?: boolean,
  task?: Pick<HomeworkTask, 'correctAnswers' | 'correctAnswer'>
) {
  const headers = buildCollectExportHeader(kind, rewardEnabled)
  const body = buildCollectExportRows(rows, kind, rewardThreshold, rewardEnabled, task)
  const lines = [headers.map(csvCell).join(','), ...body.map((line) => line.map(csvCell).join(','))]
  const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}