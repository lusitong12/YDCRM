/**
 * 建期建班 Mock 状态与种子数据
 */

import type {
  AutoStrategyItem,
  BrandOrgOption,
  ClassBrief,
  CourseStageItem,
  EmpOption,
  StageLine,
  StudentListItem,
  TermItem,
  TermPurchaseItem,
  TermStudentItem,
  TermTypeItem,
  TransferLogItem
} from '@/types/period-class'

export function nowText() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

export function paginate<T>(rows: T[], page = 1, pageSize = 20) {
  const p = Number(page) || 1
  const size = Number(pageSize) || 20
  const start = (p - 1) * size
  return { list: rows.slice(start, start + size), total: rows.length }
}

export function uid() {
  return `s_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

export function brandLabel(b: BrandOrgOption) {
  return `${b.brandName}(${b.brandId})-${b.orgName}(${b.orgId})`
}

export function empLabel(e: EmpOption) {
  return `${e.name}(${e.jobNo})-${e.deptName}`
}

export function empLabelStatus(e: EmpOption) {
  return `${empLabel(e)}（${e.status === 'active' ? '在职' : '离职'}）`
}

export function sumDays(stages: StageLine[]) {
  return stages.reduce((s, r) => s + (Number(r.days) || 0), 0)
}

export function stageSummary(stages: StageLine[]) {
  return stages.map((s) => `${s.stageName}：${s.days}`).join('；')
}

export function addDays(dateStr: string, days: number) {
  const d = new Date(dateStr.replace(/-/g, '/'))
  d.setDate(d.getDate() + days)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

export function calcStageTimes(classStart: string, stages: StageLine[]): StageLine[] {
  let cursor = classStart
  return stages.map((s) => {
    const startTime = cursor
    const endTime = addDays(cursor, Math.max(Number(s.days) || 1, 1) - 1)
    cursor = addDays(endTime, 1)
    return { ...s, startTime, endTime }
  })
}

export const brands: BrandOrgOption[] = [
  {
    id: 1,
    brandId: 1001,
    brandName: '源达量化',
    orgId: 2001,
    orgName: '源达教育',
    label: '',
    enabled: true,
    deleted: false
  },
  {
    id: 2,
    brandId: 1002,
    brandName: '六星服务',
    orgId: 2001,
    orgName: '源达教育',
    label: '',
    enabled: true,
    deleted: false
  },
  {
    id: 3,
    brandId: 1003,
    brandName: '停用品牌',
    orgId: 2002,
    orgName: '演示机构',
    label: '',
    enabled: false,
    deleted: false
  }
].map((b) => ({ ...b, label: `${b.brandName}(${b.brandId})-${b.orgName}(${b.orgId})` }))

export const employees: EmpOption[] = (
  [
    { id: 1, name: '张伟', jobNo: 'E1001', deptName: '销售一部', status: 'active' as const },
    { id: 2, name: '李娜', jobNo: 'E1002', deptName: '销售一部', status: 'active' as const },
    { id: 3, name: '王强', jobNo: 'E1003', deptName: '销售二部', status: 'active' as const },
    { id: 4, name: '赵敏', jobNo: 'E1004', deptName: '销售二部', status: 'active' as const },
    { id: 5, name: '陈晨', jobNo: 'E1005', deptName: '销售三部', status: 'active' as const },
    { id: 6, name: '刘洋', jobNo: 'E1006', deptName: '销售三部', status: 'left' as const },
    { id: 7, name: '周杰', jobNo: 'E1007', deptName: '教研部', status: 'active' as const }
  ] as Omit<EmpOption, 'label' | 'labelWithStatus'>[]
).map((e) => ({
  ...e,
  label: empLabel(e as EmpOption),
  labelWithStatus: empLabelStatus(e as EmpOption)
}))

const stageSeed: CourseStageItem[] = [
  {
    id: 1,
    name: '认知导入',
    brandId: 1,
    brandLabel: brands[0].label,
    status: 'enabled',
    createTime: '2026-07-01 10:00:00',
    createBy: '张伟(E1001)-销售一部',
    updateTime: '2026-08-01 11:00:00',
    updateBy: '李娜(E1002)-销售一部',
    deleted: false
  },
  {
    id: 2,
    name: '深度陪跑',
    brandId: 1,
    brandLabel: brands[0].label,
    status: 'enabled',
    createTime: '2026-07-02 10:00:00',
    createBy: '张伟(E1001)-销售一部',
    updateTime: '2026-08-02 11:00:00',
    updateBy: '张伟(E1001)-销售一部',
    deleted: false
  },
  {
    id: 3,
    name: '转化冲刺',
    brandId: 1,
    brandLabel: brands[0].label,
    status: 'enabled',
    createTime: '2026-07-03 10:00:00',
    createBy: '王强(E1003)-销售二部',
    updateTime: '2026-08-03 11:00:00',
    updateBy: '王强(E1003)-销售二部',
    deleted: false
  },
  {
    id: 4,
    name: '服务维系',
    brandId: 2,
    brandLabel: brands[1].label,
    status: 'disabled',
    createTime: '2026-07-10 09:00:00',
    createBy: '赵敏(E1004)-销售二部',
    updateTime: '2026-08-10 09:30:00',
    updateBy: '赵敏(E1004)-销售二部',
    deleted: false
  }
]

function line(stageId: number, days: number): StageLine {
  const st = stageSeed.find((s) => s.id === stageId)!
  return { uid: uid(), stageId, stageName: st.name, days }
}

const termTypeStages = [line(1, 3), line(2, 5), line(3, 4)]

export const state = {
  nextStageId: 5,
  nextTermTypeId: 2,
  nextStrategyId: 2,
  nextTermId: 2,
  nextClassId: 3,
  nextStudentId: 3,
  nextPurchaseId: 2,
  nextTransferId: 2,
  stages: [...stageSeed] as CourseStageItem[],
  termTypes: [
    {
      id: 1,
      name: '量化新购标准期型',
      brandLabel: brands[0].label,
      stages: termTypeStages.map((s) => ({ ...s, uid: uid() })),
      totalDays: sumDays(termTypeStages),
      stageSummary: stageSummary(termTypeStages),
      updateTime: '2026-08-08 15:00:00',
      status: 'enabled' as const
    }
  ] as TermTypeItem[],
  strategies: [
    {
      id: 1,
      name: '新购自动建期-默认',
      termTypeId: 1,
      termTypeName: '量化新购标准期型',
      totalDays: sumDays(termTypeStages),
      stages: termTypeStages.map((s) => ({ ...s, uid: uid() })),
      status: 'enabled' as const,
      updateTime: '2026-08-09 12:00:00',
      remark: '跟随标准期型阶段'
    }
  ] as AutoStrategyItem[],
  terms: [] as TermItem[],
  classes: [] as ClassBrief[],
  termStudents: [] as TermStudentItem[],
  purchases: [] as TermPurchaseItem[],
  transfers: [] as TransferLogItem[],
  students: [] as StudentListItem[],
  /** termId -> classes */
  termClassMap: {} as Record<number, ClassBrief[]>
}

// seed term + classes
const termStages = calcStageTimes('2026-08-10 09:00:00', termTypeStages.map((s) => ({ ...s, uid: uid() })))
state.terms.push({
  id: 1,
  name: '2026年第32期·量化新购',
  termTypeId: 1,
  termTypeName: '量化新购标准期型',
  teacherId: 7,
  teacherLabel: employees[6].label,
  intakeStart: '2026-08-08 00:00:00',
  intakeEnd: '2026-08-14 23:59:59',
  classStart: '2026-08-10 09:00:00',
  classEnd: termStages[termStages.length - 1]?.endTime || '2026-08-21 23:59:59',
  intakeRange: '2026-08-08 00:00:00 - 2026-08-14 23:59:59',
  classRange: `2026-08-10 09:00:00 - ${termStages[termStages.length - 1]?.endTime || ''}`,
  classCount: 2,
  totalDays: sumDays(termStages),
  stages: termStages,
  status: 'enabled'
})

const classes: ClassBrief[] = [
  {
    id: 1,
    name: '1班',
    classNo: 1,
    teacherId: 1,
    teacherLabel: employees[0].label,
    targetCount: 50,
    receivedCount: 42,
    gapCount: 8,
    intakeStatus: '接量中',
    status: 'enabled',
    createTime: '2026-08-08 10:00:00'
  },
  {
    id: 2,
    name: '2班',
    classNo: 2,
    teacherId: 2,
    teacherLabel: employees[1].label,
    targetCount: 50,
    receivedCount: 38,
    gapCount: 12,
    intakeStatus: '接量中',
    status: 'enabled',
    createTime: '2026-08-08 10:05:00'
  }
]
state.classes = classes
state.termClassMap[1] = classes

const term2Stages = calcStageTimes(
  '2026-07-15 09:00:00',
  termTypeStages.map((s) => ({ ...s, uid: uid() }))
)
state.terms.push({
  id: 2,
  name: '2026年第30期·体验营',
  termTypeId: 1,
  termTypeName: '量化新购标准期型',
  teacherId: 6,
  teacherLabel: employees[5].label,
  intakeStart: '2026-07-10 00:00:00',
  intakeEnd: '2026-07-20 23:59:59',
  classStart: '2026-07-15 09:00:00',
  classEnd: term2Stages[term2Stages.length - 1]?.endTime || '2026-07-26 23:59:59',
  intakeRange: '2026-07-10 00:00:00 - 2026-07-20 23:59:59',
  classRange: `2026-07-15 09:00:00 - ${term2Stages[term2Stages.length - 1]?.endTime || ''}`,
  classCount: 1,
  totalDays: sumDays(term2Stages),
  stages: term2Stages,
  status: 'enabled'
})
state.nextTermId = 3
const class3: ClassBrief = {
  id: 3,
  name: '1班',
  classNo: 1,
  teacherId: 3,
  teacherLabel: employees[2].label,
  targetCount: 40,
  receivedCount: 28,
  gapCount: 12,
  intakeStatus: '已结束',
  status: 'enabled',
  createTime: '2026-07-12 10:00:00'
}
state.classes.push(class3)
state.termClassMap[2] = [class3]
state.nextClassId = 4

state.termStudents = [
  {
    id: 1,
    customerId: 'C10001',
    customerName: '客户甲',
    classId: 1,
    className: '1班(1)',
    teacherId: 1,
    teacherLabel: employees[0].label,
    deptName: '销售一部',
    joinTime: '2026-08-09 11:20:00'
  },
  {
    id: 2,
    customerId: 'C10002',
    customerName: '客户乙',
    classId: 2,
    className: '2班(2)',
    teacherId: 2,
    teacherLabel: employees[1].label,
    deptName: '销售一部',
    joinTime: '2026-08-09 14:10:00'
  }
]

state.purchases = [
  {
    id: 1,
    customerId: 'C10001',
    customerName: '客户甲',
    termId: 1,
    termName: '2026年第32期·量化新购(1)',
    classId: 1,
    className: '1班(1)',
    orderNos: ['ORD20260810001'],
    openTimes: ['2026-08-12 16:22:10']
  }
]

state.transfers = [
  {
    id: 1,
    customerId: 'C10002',
    customerName: '客户乙',
    fromTermId: 1,
    fromTermName: '2026年第32期·量化新购(1)',
    toTermId: 1,
    toTermName: '2026年第32期·量化新购(1)',
    fromClassId: 1,
    fromClassName: '1班(1)',
    toClassId: 2,
    toClassName: '2班(2)',
    fromTeacherLabel: employees[0].label,
    toTeacherLabel: employees[1].label,
    currentTermName: '2026年第32期·量化新购(1)',
    currentClassName: '2班(2)',
    currentTeacherLabel: employees[1].label,
    joinTime: '2026-08-09 14:10:00',
    transferTime: '2026-08-11 09:30:00',
    transferType: '转班',
    reason: '客户要求更换班主任'
  }
]

state.students = [
  {
    id: 1,
    customerId: 'C10001',
    customerName: '客户甲',
    termTypeName: '量化新购标准期型',
    currentTermId: 1,
    currentTermName: '2026年第32期·量化新购(1)',
    currentClassId: 1,
    currentClassName: '1班(1)',
    teacherLabel: employees[0].label
  },
  {
    id: 2,
    customerId: 'C10002',
    customerName: '客户乙',
    termTypeName: '量化新购标准期型',
    currentTermId: 1,
    currentTermName: '2026年第32期·量化新购(1)',
    currentClassId: 2,
    currentClassName: '2班(2)',
    teacherLabel: employees[1].label
  }
]
