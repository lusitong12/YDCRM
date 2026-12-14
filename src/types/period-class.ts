/** 建期建班：课程阶段 / 期型 / 策略 / 期次 / 班级 / 调期转班 */

export type EnableStatus = 'enabled' | 'disabled'

export interface PageResult<T> {
  list: T[]
  total: number
}

export interface BrandOrgOption {
  id: number
  brandId: number
  brandName: string
  orgId: number
  orgName: string
  /** 品牌名称(品牌Id)-机构名称(机构Id) */
  label: string
  enabled: boolean
  deleted: boolean
}

export interface EmpOption {
  id: number
  name: string
  jobNo: string
  deptName: string
  status: 'active' | 'left'
  /** 姓名(工号)-部门名称 */
  label: string
  /** 含在职/离职 */
  labelWithStatus: string
}

export interface CourseStageItem {
  id: number
  name: string
  brandId: number
  brandLabel: string
  status: EnableStatus
  createTime: string
  createBy: string
  updateTime: string
  updateBy: string
  deleted: boolean
}

export interface CourseStageQuery {
  page?: number
  pageSize?: number
  name?: string
  brandIds?: number[]
  status?: EnableStatus | ''
}

export interface CourseStageSavePayload {
  id?: number
  name: string
  brandId: number
  status: EnableStatus
}

export interface StageLine {
  uid: string
  stageId: number | null
  stageName: string
  days: number
  startTime?: string
  endTime?: string
}

export interface TermTypeItem {
  id: number
  name: string
  brandLabel: string
  stageSummary: string
  totalDays: number
  stages: StageLine[]
  updateTime: string
  status: EnableStatus
}

export interface TermTypeSavePayload {
  id?: number
  name: string
  brandId: number
  stages: StageLine[]
}

export interface AutoStrategyItem {
  id: number
  name: string
  termTypeId: number
  termTypeName: string
  totalDays: number
  stages: StageLine[]
  status: EnableStatus
  updateTime: string
  remark: string
}

export interface AutoStrategySavePayload {
  id?: number
  name: string
  termTypeId: number
  remark: string
  status: EnableStatus
}

export interface ClassBrief {
  id: number
  name: string
  classNo: number
  teacherId: number
  teacherLabel: string
  targetCount: number
  receivedCount: number
  gapCount: number
  intakeStatus: string
  status: EnableStatus
  createTime: string
}

export interface TermItem {
  id: number
  name: string
  termTypeId: number
  termTypeName: string
  teacherId: number
  teacherLabel: string
  intakeStart: string
  intakeEnd: string
  classStart: string
  classEnd: string
  /** 进线开始-结束 */
  intakeRange: string
  /** 上课开始-结束 */
  classRange: string
  classCount: number
  totalDays: number
  stages: StageLine[]
  status: EnableStatus
}

export interface TermQuery {
  page?: number
  pageSize?: number
  name?: string
}

export interface TermSavePayload {
  id?: number
  name: string
  termTypeId: number
  teacherId: number
  intakeStart: string
  intakeEnd: string
  classStart: string
  stages: StageLine[]
}

export interface TermStudentItem {
  id: number
  customerId: string
  customerName: string
  classId: number
  className: string
  teacherId: number
  teacherLabel: string
  deptName: string
  joinTime: string
}

export interface TermPurchaseItem {
  id: number
  customerId: string
  customerName: string
  termId: number
  termName: string
  classId: number
  className: string
  orderNos: string[]
  openTimes: string[]
}

export interface TransferLogItem {
  id: number
  customerId: string
  customerName: string
  fromTermId: number
  fromTermName: string
  toTermId: number
  toTermName: string
  fromClassId: number
  fromClassName: string
  toClassId: number
  toClassName: string
  fromTeacherLabel: string
  toTeacherLabel: string
  currentTermName: string
  currentClassName: string
  currentTeacherLabel: string
  joinTime: string
  transferTime: string
  transferType: string
  reason: string
}

export interface StudentListItem {
  id: number
  customerId: string
  customerName: string
  termTypeName: string
  currentTermId: number
  currentTermName: string
  currentClassId: number
  currentClassName: string
  teacherLabel: string
}

export interface BatchOpResult {
  successCount: number
  failCount: number
  failNames: string[]
}

export const ENABLE_STATUS_LABEL: Record<EnableStatus, string> = {
  enabled: '启用',
  disabled: '禁用'
}
