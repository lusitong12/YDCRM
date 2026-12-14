import type {
  LessonCounts,
  OrgDimension,
  RetransferCustomer,
  RetransferGrain,
  RetransferOrgRow,
  RetransferQuery
} from '@/types/retransfer-dashboard'
import {
  CLASS_OPTIONS,
  DEPT_OPTIONS,
  RETRANSFER_CUSTOMERS,
  RETRANSFER_GRAINS
} from '@/mock/retransfer-dashboard/store'

const COUNT_KEYS = [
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
] as const

function orgKey(row: RetransferGrain, dimension: OrgDimension): string {
  const parts = [row.className, row.dept]
  if (dimension !== 'dept') parts.push(row.group)
  if (dimension === 'team' || dimension === 'staff') parts.push(row.team)
  if (dimension === 'staff') parts.push(row.staff)
  return parts.join('|')
}

function addCounts(target: RetransferGrain, source: RetransferGrain) {
  COUNT_KEYS.forEach((key) => {
    target[key] += source[key]
  })
  source.lessons.forEach((lesson, index) => {
    const bucket = target.lessons[index]
    ;(Object.keys(bucket) as (keyof LessonCounts)[]).forEach((key) => {
      bucket[key] += lesson[key]
    })
  })
}

function isAllZero(row: RetransferGrain): boolean {
  const counts = COUNT_KEYS.every((key) => row[key] === 0)
  const lessons = row.lessons.every((lesson) =>
    (Object.keys(lesson) as (keyof LessonCounts)[]).every((key) => lesson[key] === 0)
  )
  return counts && lessons
}

function compareRows(left: RetransferOrgRow, right: RetransferOrgRow, dimension: OrgDimension) {
  if (left.classNo !== right.classNo) return right.classNo - left.classNo
  if (dimension === 'staff' && left.allocated !== right.allocated) {
    return right.allocated - left.allocated
  }
  const deptOrder = ['销售一部', '销售二部', '销售三部']
  const dept = deptOrder.indexOf(left.dept) - deptOrder.indexOf(right.dept)
  if (dept) return dept
  const group = left.group.localeCompare(right.group, 'zh')
  if (group) return group
  return left.staff.localeCompare(right.staff, 'zh')
}

/**
 * 按班次、资源类型、部门筛出员工粒度，再按所选组织维度汇总。
 */
export function queryRetransferOrgs(query: RetransferQuery): RetransferOrgRow[] {
  const picked = RETRANSFER_GRAINS.filter((row) => {
    if (query.classNames.length && !query.classNames.includes(row.className)) return false
    if (query.resource && row.resource !== query.resource) return false
    if (query.dept && row.dept !== query.dept) return false
    return true
  })
  const grouped = new Map<string, RetransferGrain>()
  picked.forEach((row) => {
    const key = orgKey(row, query.dimension)
    const current = grouped.get(key)
    if (!current) {
      grouped.set(key, {
        ...row,
        lessons: row.lessons.map((lesson) => ({ ...lesson }))
      })
      return
    }
    addCounts(current, row)
  })
  return [...grouped.values()]
    .filter((row) => !isAllZero(row))
    .map((row) => ({ ...row, id: orgKey(row, query.dimension) }))
    .sort((left, right) => compareRows(left, right, query.dimension))
}

/**
 * 客户明细。客户编号精确，昵称和业务员模糊。
 */
export function queryRetransferCustomers(query: {
  classNames: string[]
  customerId: string
  nickname: string
  dept: string
  staff: string
}): RetransferCustomer[] {
  return RETRANSFER_CUSTOMERS.filter((row) => {
    if (query.classNames.length && !query.classNames.includes(row.className)) return false
    if (query.customerId && row.customerId !== query.customerId.trim()) return false
    if (query.nickname && !row.nickname.includes(query.nickname.trim())) return false
    if (query.dept && !row.inheritDept.includes(query.dept)) return false
    if (query.staff && !row.inheritStaff.includes(query.staff.trim())) return false
    return true
  })
}

export function retransferFilterOptions() {
  return {
    classes: CLASS_OPTIONS,
    depts: DEPT_OPTIONS
  }
}
