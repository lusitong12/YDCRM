/**
 * 建期建班 Mock 业务方法
 */

import type {
  AutoStrategySavePayload,
  BatchOpResult,
  CourseStageQuery,
  CourseStageSavePayload,
  EnableStatus,
  StageLine,
  TermQuery,
  TermSavePayload,
  TermTypeSavePayload
} from '@/types/period-class'
import {
  brands,
  calcStageTimes,
  employees,
  nowText,
  paginate,
  stageSummary,
  state,
  sumDays,
  uid
} from './store'

export function getBrandOptionsMock(onlyEnabled = true) {
  return brands.filter((b) => !b.deleted && (!onlyEnabled || b.enabled))
}

export function getEmpOptionsMock(opts?: { activeOnly?: boolean }) {
  return employees.filter((e) => (opts?.activeOnly ? e.status === 'active' : true))
}

export function getStageListMock(params: CourseStageQuery = {}) {
  let rows = state.stages.filter((s) => !s.deleted)
  if (params.name) rows = rows.filter((s) => s.name.includes(params.name!))
  if (params.brandIds?.length) rows = rows.filter((s) => params.brandIds!.includes(s.brandId))
  if (params.status) rows = rows.filter((s) => s.status === params.status)
  rows = [...rows].sort((a, b) => (a.createTime < b.createTime ? 1 : -1))
  return paginate(rows, params.page, params.pageSize)
}

export function getEnabledStagesMock() {
  return state.stages.filter((s) => !s.deleted && s.status === 'enabled')
}

export function saveStageMock(payload: CourseStageSavePayload) {
  const name = payload.name.trim()
  if (!name) throw new Error('课程阶段名称不能为空')
  if (name.length < 1 || name.length > 100) throw new Error('课程阶段名称字段格式不正确！')
  if (!payload.brandId) throw new Error('所属品牌不能为空')
  const brand = brands.find((b) => b.id === payload.brandId && !b.deleted && b.enabled)
  if (!brand && !payload.id) throw new Error('所属品牌错误，请重新选择！')
  const dup = state.stages.find(
    (s) => !s.deleted && s.name === name && s.id !== Number(payload.id || 0)
  )
  if (dup) throw new Error('课程阶段名称不能重复！')

  if (payload.id) {
    const row = state.stages.find((s) => s.id === Number(payload.id))
    if (!row || row.deleted) throw new Error('课程阶段不存在')
    row.name = name
    row.status = payload.status
    row.updateTime = nowText()
    row.updateBy = '当前用户(E9999)-系统'
    return row
  }

  if (!brand) throw new Error('所属品牌错误，请重新选择！')
  const row = {
    id: state.nextStageId++,
    name,
    brandId: brand.id,
    brandLabel: brand.label,
    status: payload.status || ('enabled' as EnableStatus),
    createTime: nowText(),
    createBy: '当前用户(E9999)-系统',
    updateTime: nowText(),
    updateBy: '当前用户(E9999)-系统',
    deleted: false
  }
  state.stages.unshift(row)
  return row
}

export function setStagesStatusMock(ids: number[], status: EnableStatus) {
  ids.forEach((id) => {
    const row = state.stages.find((s) => s.id === id && !s.deleted)
    if (row) {
      row.status = status
      row.updateTime = nowText()
      row.updateBy = '当前用户(E9999)-系统'
    }
  })
}

function stageUsedByTermType(stageId: number) {
  return state.termTypes.some((t) => t.stages.some((s) => s.stageId === stageId))
}

export function deleteStagesMock(ids: number[]): BatchOpResult {
  const failNames: string[] = []
  let successCount = 0
  ids.forEach((id) => {
    const row = state.stages.find((s) => s.id === id && !s.deleted)
    if (!row) return
    if (stageUsedByTermType(id)) {
      failNames.push(row.name)
      return
    }
    row.deleted = true
    successCount += 1
  })
  return { successCount, failCount: failNames.length, failNames }
}

export function getTermTypeListMock(params: { page?: number; pageSize?: number; name?: string } = {}) {
  let rows = [...state.termTypes]
  if (params.name) rows = rows.filter((t) => t.name.includes(params.name!))
  return paginate(rows, params.page, params.pageSize)
}

export function getTermTypeDetailMock(id: number) {
  const row = state.termTypes.find((t) => t.id === Number(id))
  if (!row) throw new Error('期型不存在')
  return { ...row, stages: row.stages.map((s) => ({ ...s })) }
}

export function saveTermTypeMock(payload: TermTypeSavePayload) {
  if (!payload.name?.trim()) throw new Error('期型名称不能为空')
  if (!payload.brandId) throw new Error('所属品牌不能为空')
  const brand = brands.find((b) => b.id === payload.brandId)
  if (!brand) throw new Error('所属品牌错误，请重新选择！')
  const stages = normalizeStages(payload.stages)
  const rowBase = {
    name: payload.name.trim(),
    brandLabel: brand.label,
    stages,
    totalDays: sumDays(stages),
    stageSummary: stageSummary(stages),
    updateTime: nowText(),
    status: 'enabled' as const
  }
  if (payload.id) {
    const idx = state.termTypes.findIndex((t) => t.id === Number(payload.id))
    if (idx < 0) throw new Error('期型不存在')
    state.termTypes[idx] = { ...state.termTypes[idx], ...rowBase }
    return state.termTypes[idx]
  }
  const row = { id: state.nextTermTypeId++, ...rowBase }
  state.termTypes.unshift(row)
  return row
}

function normalizeStages(stages: StageLine[]) {
  if (!stages?.length) throw new Error('至少配置一条课程阶段')
  if (stages.length > 20) throw new Error('课程阶段最多 20 条')
  return stages.map((s, i) => {
    if (!s.stageId) throw new Error(`第${i + 1}行阶段不能为空`)
    const days = Number(s.days)
    if (!Number.isInteger(days) || days < 1 || days > 999) {
      throw new Error(`第${i + 1}行周期（天）格式不正确！`)
    }
    const st = state.stages.find((x) => x.id === s.stageId && !x.deleted)
    return {
      uid: s.uid || uid(),
      stageId: s.stageId,
      stageName: st?.name || s.stageName,
      days
    }
  })
}

export function getStrategyListMock(params: { page?: number; pageSize?: number; name?: string } = {}) {
  let rows = [...state.strategies]
  if (params.name) rows = rows.filter((s) => s.name.includes(params.name!))
  return paginate(rows, params.page, params.pageSize)
}

export function getStrategyDetailMock(id: number) {
  const row = state.strategies.find((s) => s.id === Number(id))
  if (!row) throw new Error('策略不存在')
  return { ...row, stages: row.stages.map((s) => ({ ...s })) }
}

export function saveStrategyMock(payload: AutoStrategySavePayload) {
  if (!payload.name?.trim()) throw new Error('策略名称不能为空')
  if (!payload.termTypeId) throw new Error('适用期型不能为空')
  const tt = state.termTypes.find((t) => t.id === Number(payload.termTypeId))
  if (!tt) throw new Error('适用期型错误，请重新选择！')
  const stages = tt.stages.map((s) => ({ ...s, uid: uid() }))
  const base = {
    name: payload.name.trim(),
    termTypeId: tt.id,
    termTypeName: tt.name,
    totalDays: tt.totalDays,
    stages,
    status: payload.status || ('enabled' as EnableStatus),
    updateTime: nowText(),
    remark: (payload.remark || '').slice(0, 200)
  }
  if (payload.id) {
    const idx = state.strategies.findIndex((s) => s.id === Number(payload.id))
    if (idx < 0) throw new Error('策略不存在')
    state.strategies[idx] = { ...state.strategies[idx], ...base }
    return state.strategies[idx]
  }
  const row = { id: state.nextStrategyId++, ...base }
  state.strategies.unshift(row)
  return row
}

export function getTermListMock(params: TermQuery = {}) {
  let rows = [...state.terms]
  if (params.name) rows = rows.filter((t) => t.name.includes(params.name!))
  return paginate(rows, params.page, params.pageSize)
}

/** 销售工作台 · 我的期次（对接建期建班期次） */
export function getMyTermListMock(params: TermQuery = {}) {
  return getTermListMock(params)
}

/** 新工作台 · 期次统计（按期次聚合班级/学员/购买） */
export function getTermStatsListMock(params: { name?: string } = {}) {
  let rows = [...state.terms]
  if (params.name) rows = rows.filter((t) => t.name.includes(params.name!))
  return rows.map((t) => {
    const classes = state.termClassMap[t.id] || []
    const studentCount = state.termStudents.filter((s) =>
      classes.some((c) => c.id === s.classId)
    ).length
    const purchaseCount = state.purchases.filter((p) => p.termId === t.id).length
    const receivedSum = classes.reduce((sum, c) => sum + c.receivedCount, 0)
    const targetSum = classes.reduce((sum, c) => sum + c.targetCount, 0)
    return {
      termId: t.id,
      termName: t.name,
      termTypeName: t.termTypeName,
      teacherLabel: t.teacherLabel,
      intakeRange: t.intakeRange,
      classRange: t.classRange,
      classCount: classes.length || t.classCount,
      studentCount,
      purchaseCount,
      receivedSum,
      targetSum,
      gapSum: Math.max(targetSum - receivedSum, 0),
      status: t.status
    }
  })
}

export function getTermDetailMock(id: number) {
  const row = state.terms.find((t) => t.id === Number(id))
  if (!row) throw new Error('期次不存在')
  return {
    ...row,
    stages: row.stages.map((s) => ({ ...s })),
    classes: (state.termClassMap[row.id] || []).map((c) => ({ ...c })),
    students: state.termStudents.filter((s) =>
      (state.termClassMap[row.id] || []).some((c) => c.id === s.classId)
    ),
    purchases: state.purchases.filter((p) => p.termId === row.id),
    transfers: state.transfers.filter((t) => t.fromTermId === row.id || t.toTermId === row.id)
  }
}

export function saveTermMock(payload: TermSavePayload) {
  if (!payload.name?.trim()) throw new Error('期次名称不能为空')
  if (!payload.termTypeId) throw new Error('期型不能为空')
  if (!payload.teacherId) throw new Error('讲师不能为空')
  const teacher = employees.find((e) => e.id === payload.teacherId && e.status === 'active')
  if (!teacher) throw new Error('讲师错误，请重新选择！')
  const tt = state.termTypes.find((t) => t.id === Number(payload.termTypeId))
  if (!tt) throw new Error('期型错误，请重新选择！')
  const stages = calcStageTimes(payload.classStart, normalizeStages(payload.stages))
  const classEnd = stages[stages.length - 1]?.endTime || payload.classStart
  const base = {
    name: payload.name.trim(),
    termTypeId: tt.id,
    termTypeName: tt.name,
    teacherId: teacher.id,
    teacherLabel: teacher.label,
    intakeStart: payload.intakeStart,
    intakeEnd: payload.intakeEnd,
    classStart: payload.classStart,
    classEnd,
    intakeRange: `${payload.intakeStart} - ${payload.intakeEnd}`,
    classRange: `${payload.classStart} - ${classEnd}`,
    totalDays: sumDays(stages),
    stages,
    status: 'enabled' as const
  }
  if (payload.id) {
    const idx = state.terms.findIndex((t) => t.id === Number(payload.id))
    if (idx < 0) throw new Error('期次不存在')
    state.terms[idx] = {
      ...state.terms[idx],
      ...base,
      classCount: (state.termClassMap[payload.id] || []).length
    }
    return state.terms[idx]
  }
  const id = state.nextTermId++
  const row = { id, classCount: 0, ...base }
  state.terms.unshift(row)
  state.termClassMap[id] = []
  return row
}

export function getAssignBoardMock(termId: number) {
  const term = state.terms.find((t) => t.id === Number(termId))
  if (!term) throw new Error('期次不存在')
  const classes = state.termClassMap[term.id] || []
  return {
    termId: term.id,
    termName: term.name,
    classCount: classes.length,
    intakeAmount: classes.reduce((s, c) => s + c.receivedCount, 0),
    classes: classes.map((c) => ({ ...c }))
  }
}

export function createClassesMock(termId: number, teacherIds: number[]) {
  const term = state.terms.find((t) => t.id === Number(termId))
  if (!term) throw new Error('期次不存在')
  if (!teacherIds.length) throw new Error('所属班主任姓名不能为空')
  const list = state.termClassMap[term.id] || (state.termClassMap[term.id] = [])
  let maxNo = list.reduce((m, c) => Math.max(m, c.classNo), 0)
  const created = teacherIds.map((tid) => {
    const emp = employees.find((e) => e.id === tid && e.status === 'active')
    if (!emp) throw new Error('所属班主任错误，请重新选择！')
    if (list.some((c) => c.teacherId === tid)) {
      throw new Error(`${emp.name} 已是本期内班主任`)
    }
    maxNo += 1
    const row = {
      id: state.nextClassId++,
      name: `${maxNo}班`,
      classNo: maxNo,
      teacherId: emp.id,
      teacherLabel: emp.label,
      targetCount: 50,
      receivedCount: 0,
      gapCount: 50,
      intakeStatus: '未接量',
      status: 'enabled' as const,
      createTime: nowText()
    }
    list.push(row)
    state.classes.push(row)
    return row
  })
  term.classCount = list.length
  return created
}

export function changeTeacherMock(classId: number, newTeacherId: number, reason: string) {
  const cls = state.classes.find((c) => c.id === Number(classId))
  if (!cls) throw new Error('班级不存在')
  const termEntry = Object.entries(state.termClassMap).find(([, list]) =>
    list.some((c) => c.id === cls.id)
  )
  const termId = termEntry ? Number(termEntry[0]) : 0
  const siblings = state.termClassMap[termId] || []
  if (siblings.some((c) => c.teacherId === newTeacherId && c.id !== cls.id)) {
    throw new Error('新班主任错误，请重新选择！')
  }
  const emp = employees.find((e) => e.id === newTeacherId && e.status === 'active')
  if (!emp) throw new Error('新班主任不能为空！')
  cls.teacherId = emp.id
  cls.teacherLabel = emp.label
  void reason
  return cls
}

export function getClassDetailMock(classId: number) {
  const cls = state.classes.find((c) => c.id === Number(classId))
  if (!cls) throw new Error('班级不存在')
  const termEntry = Object.entries(state.termClassMap).find(([, list]) =>
    list.some((c) => c.id === cls.id)
  )
  const termId = termEntry ? Number(termEntry[0]) : 0
  const term = state.terms.find((t) => t.id === termId)
  return {
    classInfo: { ...cls },
    termId,
    termName: term ? `${term.name}(${term.id})` : '-',
    students: state.termStudents.filter((s) => s.classId === cls.id),
    purchases: state.purchases.filter((p) => p.classId === cls.id),
    transfers: state.transfers.filter((t) => t.fromClassId === cls.id || t.toClassId === cls.id)
  }
}

export function getStudentListMock(params: {
  page?: number
  pageSize?: number
  teacherIds?: number[]
  name?: string
} = {}) {
  let rows = [...state.students]
  if (params.name) rows = rows.filter((s) => s.customerName.includes(params.name!))
  if (params.teacherIds?.length) {
    rows = rows.filter((s) => {
      const cls = state.classes.find((c) => c.id === s.currentClassId)
      return cls && params.teacherIds!.includes(cls.teacherId)
    })
  }
  return paginate(rows, params.page, params.pageSize)
}

export function getTransferLogsMock(params: {
  page?: number
  pageSize?: number
  customerId?: string
} = {}) {
  let rows = [...state.transfers]
  if (params.customerId) rows = rows.filter((t) => t.customerId === params.customerId)
  return paginate(rows, params.page, params.pageSize)
}

export function transferStudentMock(payload: {
  studentIds: number[]
  toTermId: number
  toTeacherId?: number
  toClassId: number
  reason: string
}) {
  if (!payload.toClassId) throw new Error('目标班级不能为空！')
  if (!payload.reason?.trim()) throw new Error('调期转班原因不能为空！')
  const reason = payload.reason.trim()
  if (reason.length < 1 || reason.length > 200) throw new Error('调期转班原因格式不正确！')
  const toClass = state.classes.find((c) => c.id === payload.toClassId)
  if (!toClass) throw new Error('目标班级错误，请重新选择！')
  const toTerm = state.terms.find((t) => t.id === payload.toTermId)
  if (!toTerm) throw new Error('目标期次错误，请重新选择！')

  payload.studentIds.forEach((sid) => {
    const stu = state.termStudents.find((s) => s.id === sid)
    if (!stu) return
    const fromTermEntry = Object.entries(state.termClassMap).find(([, list]) =>
      list.some((c) => c.id === stu.classId)
    )
    const fromTermId = fromTermEntry ? Number(fromTermEntry[0]) : 0
    const fromTerm = state.terms.find((t) => t.id === fromTermId)
    const log = {
      id: state.nextTransferId++,
      customerId: stu.customerId,
      customerName: stu.customerName,
      fromTermId: fromTerm?.id || fromTermId,
      fromTermName: fromTerm ? `${fromTerm.name}(${fromTerm.id})` : '-',
      toTermId: toTerm.id,
      toTermName: `${toTerm.name}(${toTerm.id})`,
      fromClassId: stu.classId,
      fromClassName: stu.className,
      toClassId: toClass.id,
      toClassName: `${toClass.name}(${toClass.id})`,
      fromTeacherLabel: stu.teacherLabel,
      toTeacherLabel: toClass.teacherLabel,
      currentTermName: `${toTerm.name}(${toTerm.id})`,
      currentClassName: `${toClass.name}(${toClass.id})`,
      currentTeacherLabel: toClass.teacherLabel,
      joinTime: stu.joinTime,
      transferTime: nowText(),
      transferType: '调期转班',
      reason
    }
    state.transfers.unshift(log)
    stu.classId = toClass.id
    stu.className = `${toClass.name}(${toClass.id})`
    stu.teacherId = toClass.teacherId
    stu.teacherLabel = toClass.teacherLabel
    const listStu = state.students.find((s) => s.customerId === stu.customerId)
    if (listStu) {
      listStu.currentTermId = toTerm.id
      listStu.currentTermName = `${toTerm.name}(${toTerm.id})`
      listStu.currentClassId = toClass.id
      listStu.currentClassName = `${toClass.name}(${toClass.id})`
      listStu.teacherLabel = toClass.teacherLabel
    }
  })
}
