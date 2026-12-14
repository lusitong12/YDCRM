import type { BoardStage, RetransferOrgRow } from '@/types/retransfer-dashboard'
import { pct } from '@/views/sales-data-center/retransfer-dashboard/format'

export interface StageColumn {
  prop: string
  label: string
  width: number
  text: (row: RetransferOrgRow, lessonIndex: number) => string
  sort: (row: RetransferOrgRow, lessonIndex: number) => number
}

function count(
  prop: string,
  label: string,
  pick: (row: RetransferOrgRow) => number,
  width = 108
): StageColumn {
  return { prop, label, width, text: (row) => String(pick(row)), sort: pick }
}

function rate(
  prop: string,
  label: string,
  part: (row: RetransferOrgRow) => number,
  total: (row: RetransferOrgRow) => number,
  width = 120
): StageColumn {
  return {
    prop,
    label,
    width,
    text: (row) => pct(part(row), total(row)),
    sort: (row) => (total(row) ? part(row) / total(row) : -1)
  }
}

const wecom7 = (row: RetransferOrgRow) => row.wecom7

const inheritColumns: StageColumn[] = [
  count('allocated', '分配资源量', (row) => row.allocated),
  count('inherited', '继承资源量', (row) => row.inherited),
  rate(
    'inheritRate',
    '继承率',
    (row) => row.inherited,
    (row) => row.allocated
  ),
  count('wecom7', '7日内加微量', wecom7, 120),
  rate('wecom7Rate', '7日内加微率', wecom7, (row) => row.allocated, 120),
  count('wecom', '加微量', (row) => row.wecom),
  rate(
    'wecomRate',
    '加微率',
    (row) => row.wecom,
    (row) => row.allocated
  ),
  count('deleted', '删微量', (row) => row.deleted),
  rate(
    'deleteRate',
    '删微率',
    (row) => row.deleted,
    (row) => row.allocated
  ),
  rate(
    'delete1h',
    '1小时删微率',
    (row) => row.deleted1h,
    (row) => row.allocated,
    130
  ),
  rate(
    'delete24h',
    '24小时删微率',
    (row) => row.deleted24h,
    (row) => row.allocated,
    136
  )
]

const followColumns: StageColumn[] = [
  count('wecom7', '7日内加微量', wecom7, 120),
  count('bubble', '冒泡量', (row) => row.bubble),
  rate('bubbleRate', '冒泡率', (row) => row.bubble, wecom7),
  rate('bubble1h', '1小时冒泡率', (row) => row.bubble1h, wecom7, 130),
  rate('bubble24h', '24小时冒泡率', (row) => row.bubble24h, wecom7, 136),
  count('software', '完班安软件量', (row) => row.software, 120),
  rate('softwareRate', '完班安软件率', (row) => row.software, wecom7, 120),
  count('software1d', '加微后1日用软件', (row) => row.software1d, 140),
  rate('software1dRate', '加微后1日用软件率', (row) => row.software1d, wecom7, 150),
  count('softwareAfter1', '第一节课后用软件', (row) => row.softwareAfter1, 140),
  rate('softwareAfter1Rate', '第一节课后用软件率', (row) => row.softwareAfter1, wecom7, 160)
]

function lessonColumns(): StageColumn[] {
  const at = (row: RetransferOrgRow, lessonIndex: number) => row.lessons[lessonIndex]
  return [
    {
      prop: 'attend',
      label: '总到课人数',
      width: 110,
      text: (row, lessonIndex) => String(at(row, lessonIndex).attend),
      sort: (row, lessonIndex) => at(row, lessonIndex).attend
    },
    {
      prop: 'attendRate',
      label: '总到课率',
      width: 100,
      text: (row, lessonIndex) => pct(at(row, lessonIndex).attend, row.wecom7),
      sort: (row, lessonIndex) => (row.wecom7 ? at(row, lessonIndex).attend / row.wecom7 : -1)
    },
    {
      prop: 'attendDoneRate',
      label: '总完播率',
      width: 100,
      text: (row, lessonIndex) => pct(at(row, lessonIndex).attendDone, row.wecom7),
      sort: (row, lessonIndex) => (row.wecom7 ? at(row, lessonIndex).attendDone / row.wecom7 : -1)
    },
    {
      prop: 'liveAttend',
      label: '直播到课人数',
      width: 120,
      text: (row, lessonIndex) => String(at(row, lessonIndex).liveAttend),
      sort: (row, lessonIndex) => at(row, lessonIndex).liveAttend
    },
    {
      prop: 'liveAttendRate',
      label: '直播到课率',
      width: 110,
      text: (row, lessonIndex) => pct(at(row, lessonIndex).liveAttend, row.wecom7),
      sort: (row, lessonIndex) => (row.wecom7 ? at(row, lessonIndex).liveAttend / row.wecom7 : -1)
    },
    {
      prop: 'liveDoneRate',
      label: '直播完播率',
      width: 110,
      text: (row, lessonIndex) =>
        pct(at(row, lessonIndex).liveDone, at(row, lessonIndex).liveAttend),
      sort: (row, lessonIndex) => {
        const live = at(row, lessonIndex).liveAttend
        return live ? at(row, lessonIndex).liveDone / live : -1
      }
    }
  ]
}

const LESSON_CONVERT_LABELS = [
  { index: 2, name: '第三节' },
  { index: 3, name: '第四节' },
  { index: 4, name: '第五节' }
] as const

/** Wiki 16181855：第 3–5 节课上支付/开通同屏展示，分母多为 7 日加微量 */
function convertColumns(): StageColumn[] {
  const cols: StageColumn[] = []
  LESSON_CONVERT_LABELS.forEach(({ index, name }) => {
    const pick = (row: RetransferOrgRow) => row.lessons[index]
    cols.push(
      {
        prop: `l${index}Pay`,
        label: `${name}课上支付量`,
        width: 124,
        text: (row) => String(pick(row).pay),
        sort: (row) => pick(row).pay
      },
      {
        prop: `l${index}PayRate`,
        label: `${name}课上支付率`,
        width: 128,
        text: (row) => pct(pick(row).pay, row.wecom7),
        sort: (row) => (row.wecom7 ? pick(row).pay / row.wecom7 : -1)
      },
      {
        prop: `l${index}Open`,
        label: `${name}课上开通量`,
        width: 124,
        text: (row) => String(pick(row).open),
        sort: (row) => pick(row).open
      },
      {
        prop: `l${index}OpenRate`,
        label: `${name}课上开通率`,
        width: 128,
        text: (row) => pct(pick(row).open, row.wecom7),
        sort: (row) => (row.wecom7 ? pick(row).open / row.wecom7 : -1)
      }
    )
  })
  cols.push(
    rate('finishOpenRate', '完班开通率', (row) => row.finishOpen, wecom7, 120),
    count('finishOpen', '完班开通量', (row) => row.finishOpen, 110)
  )
  return cols
}

export function columnsFor(stage: BoardStage): StageColumn[] {
  if (stage === 'inherit') return inheritColumns
  if (stage === 'follow') return followColumns
  if (stage === 'attend') return lessonColumns()
  if (stage === 'convert') return convertColumns()
  return []
}
