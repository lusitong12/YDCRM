import type { RetransferOrgRow } from '@/types/retransfer-dashboard'

export function pct(part: number, total: number): string {
  if (!total) return '-'
  return `${((part / total) * 100).toFixed(1)}%`
}

export function rateNumber(part: number, total: number): number {
  if (!total) return 0
  return part / total
}

export function sumRows(rows: RetransferOrgRow[]): RetransferOrgRow | null {
  if (!rows.length) return null
  const [first, ...rest] = rows
  const total: RetransferOrgRow = {
    ...first,
    id: 'total',
    lessons: first.lessons.map((lesson) => ({ ...lesson }))
  }
  rest.forEach((row) => {
    ;[
      'allocated',
      'inherited',
      'wecom7',
      'wecom',
      'deleted',
      'deleted1h',
      'deleted24h',
      'opened',
      'openedPlus2',
      'finishOrder',
      'finishPay',
      'finishOpen',
      'bubble',
      'bubble1h',
      'bubble24h',
      'software',
      'software1d',
      'softwareAfter1',
      'softwareAfter2'
    ].forEach((key) => {
      const name = key as keyof RetransferOrgRow
      if (typeof total[name] === 'number' && typeof row[name] === 'number') {
        ;(total[name] as number) += row[name] as number
      }
    })
    row.lessons.forEach((lesson, index) => {
      const bucket = total.lessons[index]
      bucket.attend += lesson.attend
      bucket.attendDone += lesson.attendDone
      bucket.liveAttend += lesson.liveAttend
      bucket.liveDone += lesson.liveDone
      bucket.order += lesson.order
      bucket.pay += lesson.pay
      bucket.open += lesson.open
      bucket.lessonPay += lesson.lessonPay
      bucket.lessonOpen += lesson.lessonOpen
    })
  })
  return total
}

export interface Advice {
  text: string
  stage: 'inherit' | 'follow' | 'attend' | 'convert'
}

interface Step {
  stage: Advice['stage']
  label: string
  rate: number
}

/** 在当前筛选结果里找出掉得最多的一步，并点出加微明显偏低的部门。 */
export function buildAdvice(rows: RetransferOrgRow[]): Advice {
  const total = sumRows(rows)
  if (!total || !total.allocated) {
    return { text: '当前筛选下没有资源。换一个班次再看。', stage: 'inherit' }
  }
  const lesson = total.lessons[0]
  const pay = total.lessons[2]
  const steps: Step[] = [
    {
      stage: 'inherit',
      label: `7日内加微 ${pct(total.wecom7, total.allocated)}`,
      rate: rateNumber(total.wecom7, total.allocated)
    },
    {
      stage: 'follow',
      label: `冒泡 ${pct(total.bubble, total.wecom7)}`,
      rate: rateNumber(total.bubble, total.wecom7)
    },
    {
      stage: 'attend',
      label: `第一节到课 ${pct(lesson.attend, total.wecom7)}`,
      rate: rateNumber(lesson.attend, total.wecom7)
    },
    {
      stage: 'convert',
      label: `第三节课上支付 ${pct(pay.pay, total.wecom7)}`,
      rate: rateNumber(pay.pay, total.wecom7)
    }
  ]
  const weakest = steps.reduce((low, item) => (item.rate < low.rate ? item : low))
  const deptGap = weakestDept(rows)
  const extra = deptGap ? deptGap : '点这一步看是哪个部门少。'
  return { stage: weakest.stage, text: `先处理${weakest.label}。${extra}` }
}

function weakestDept(rows: RetransferOrgRow[]): string {
  const map = new Map<string, { allocated: number; wecom7: number }>()
  rows.forEach((row) => {
    const current = map.get(row.dept) || { allocated: 0, wecom7: 0 }
    current.allocated += row.allocated
    current.wecom7 += row.wecom7
    map.set(row.dept, current)
  })
  const list = [...map.entries()].filter((item) => item[1].allocated > 0)
  if (list.length < 2) return ''
  list.sort((a, b) => a[1].wecom7 / a[1].allocated - b[1].wecom7 / b[1].allocated)
  const [name, count] = list[0]
  const best = list[list.length - 1][1]
  const worstRate = count.wecom7 / count.allocated
  if (best.wecom7 / best.allocated - worstRate < 0.15) return ''
  return `${name}的 7 日加微率只有 ${pct(count.wecom7, count.allocated)}，比其他部门低。`
}
