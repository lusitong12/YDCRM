import type {
  HomeworkDistributionData,
  HomeworkDistributionMetrics,
  HomeworkTask
} from '@/types/mini-program-ops'
import { computePaperTotalScore } from '@/types/mini-program-ops-format'
import { papers, questions, tasks } from './data'
import { getCollectListMock } from './collect-mock'

function rate(n: number, d: number) {
  return d ? `${Math.round((n / d) * 1000) / 10}%` : '0%'
}

function buildMetrics(
  task: HomeworkTask,
  recycled: number,
  paperTotalScore?: number
): HomeworkDistributionMetrics {
  const sent = task.sentCount || 0
  const opened = task.openedCount || 0
  const submitted = task.submittedCount || recycled
  const correct = task.doneCount || 0
  const rewardSent = task.rewardCount || 0
  const rewardEnabled = !!task.rewardEnabled
  const rewardBase = correct > 0 ? correct : submitted
  return {
    sentCount: sent,
    openedCount: opened,
    submittedCount: submitted,
    correctCount: correct,
    rewardSentCount: rewardSent,
    openRate: rate(opened, sent),
    submitRate: rate(submitted, sent),
    correctRate: rate(correct, submitted),
    rewardRate: rewardEnabled ? rate(rewardSent, rewardBase) : '—',
    paperTotalScore,
    rewardEnabled
  }
}

function basePayload(
  task: HomeworkTask,
  recycled: number,
  assigned: number,
  paperTotalScore?: number
) {
  return {
    taskId: task.id,
    taskTitle: task.title,
    kind: task.kind,
    surveyChannel: task.surveyChannel,
    recycledCount: recycled,
    assignedCount: assigned,
    recycleRate: rate(recycled, assigned),
    metrics: buildMetrics(task, recycled, paperTotalScore)
  }
}

/** 各作业类型 · 作答/结果分布（原型 Mock） */
export function getHomeworkDistributionMock(taskId: number): HomeworkDistributionData {
  const task = tasks.find((t) => t.id === taskId)
  if (!task) throw new Error('作业任务不存在')

  const { records: collects } = getCollectListMock({ taskId, page: 1, pageSize: 500 })
  const recycled = collects.filter((r) => r.submitTime).length
  const assigned = task.assignedCount || collects.length || 1

  if (task.kind === 'strategy') {
    return {
      ...basePayload(task, recycled, assigned),
      questions: [
        {
          questionNo: 1,
          title: '策略累计收益分布',
          type: 'metric',
          buckets: [
            { label: '≥ 10%（达标）', count: 6, rate: '50.0%' },
            { label: '5% ~ 10%', count: 3, rate: '25.0%' },
            { label: '< 5%', count: 3, rate: '25.0%' }
          ]
        },
        {
          questionNo: 2,
          title: '批改结论',
          type: 'single',
          options: [
            { label: '正确', count: 7, rate: '58.3%' },
            { label: '待确认/未达标', count: 5, rate: '41.7%' }
          ]
        }
      ]
    }
  }

  if (task.kind === 'wecom') {
    return {
      ...basePayload(task, recycled, assigned),
      questions: [
        {
          questionNo: 1,
          title: '客户回复关键词分布',
          type: 'single',
          options: [
            { label: 'A', count: 8, rate: '44.4%' },
            { label: 'B', count: 6, rate: '33.3%' },
            { label: '其他/未命中', count: 4, rate: '22.2%' }
          ]
        },
        {
          questionNo: 2,
          title: '是否匹配预设正确答案',
          type: 'single',
          options: [
            { label: '匹配（自动判正确）', count: 10, rate: '55.6%' },
            { label: '未匹配', count: 8, rate: '44.4%' }
          ]
        }
      ]
    }
  }

  if (task.kind === 'survey' && task.surveyChannel === 'crm' && task.paperId) {
    const paper = papers.find((p) => p.id === task.paperId)
    const paperTotal = paper ? computePaperTotalScore(paper, questions) : undefined
    const qids = paper?.questionIds || []
    const blocks = qids.map((qid, index) => {
      const q = questions.find((item) => item.id === qid)
      if (!q) {
        return {
          questionNo: index + 1,
          title: `题目 #${qid}`,
          type: 'short' as const,
          textSamples: []
        }
      }
      if (q.type === 'single' || q.type === 'multiple') {
        return {
          questionNo: index + 1,
          title: q.title,
          type: q.type,
          options: (q.options || []).map((opt, i) => ({
            label: `${opt.key.toUpperCase()} · ${opt.label}`,
            count: Math.max(1, 5 - i),
            rate: `${Math.round(((Math.max(1, 5 - i) / 12) * 1000)) / 10}%`
          }))
        }
      }
      if (q.type === 'fill') {
        const blanks = q.fillBlanks?.length
          ? q.fillBlanks
          : [{ key: '1', label: '填空', answer: q.answer || '', score: 1 }]
        return {
          questionNo: index + 1,
          title: q.title,
          type: 'fill' as const,
          blankStats: blanks.map((b, bi) => ({
            blankKey: b.key,
            label: b.label || `空${b.key}`,
            maxScore: Number(b.score) > 0 ? Number(b.score) : 1,
            options: [
              { label: '答对', count: 8 - bi, rate: `${Math.round(((8 - bi) / 10) * 1000) / 10}%` },
              { label: '答错/未填', count: 2 + bi, rate: `${Math.round(((2 + bi) / 10) * 1000) / 10}%` }
            ]
          }))
        }
      }
      return {
        questionNo: index + 1,
        title: q.title,
        type: 'short' as const,
        textSamples: q.answer
          ? [`参考答案示例：${q.answer}`, '想先小资金试', '软件操作还不熟']
          : ['担心回撤太大', '想先小资金试']
      }
    })
    return {
      ...basePayload(task, recycled, assigned, paperTotal),
      surveyChannel: 'crm',
      questions: blocks
    }
  }

  if (task.kind === 'survey') {
    return {
      ...basePayload(task, recycled, assigned),
      questions: [
        {
          questionNo: 1,
          title: '您目前对量化交易的整体信心？',
          type: 'single',
          options: [
            { label: 'A · 很有信心', count: 5, rate: '41.7%' },
            { label: 'B · 一般', count: 4, rate: '33.3%' },
            { label: 'C · 还需了解', count: 3, rate: '25.0%' }
          ]
        },
        {
          questionNo: 2,
          title: '您更关注哪类策略？（多选）',
          type: 'multiple',
          options: [
            { label: '择时', count: 7, rate: '58.3%' },
            { label: '因子', count: 6, rate: '50.0%' },
            { label: '市净率', count: 4, rate: '33.3%' }
          ]
        },
        {
          questionNo: 3,
          title: '还有哪些顾虑？',
          type: 'short',
          textSamples: ['担心回撤太大', '想先小资金试', '软件操作还不熟']
        }
      ]
    }
  }

  return {
    ...basePayload(task, recycled, assigned),
    questions: []
  }
}
