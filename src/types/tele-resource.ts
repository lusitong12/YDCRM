/** 电销资源管理 — 升级再分配 / 客服轮询 */

/** 部门树节点 */
export interface TeleDeptNode {
  id: number
  label: string
  children?: TeleDeptNode[]
}

/** 分配方式 */
export type AssignMode = 'manual' | 'auto_staff'

/** 接收对象 */
export type ReceiveTarget = 'department' | 'staff'

/** 分配时间 */
export type AssignTiming = 'on_open' | 'after_pay' | 'scheduled'

/** 升级资源再分配规则 */
export interface UpgradeReassignRule {
  id: number
  /** 成单/产品名称 */
  productName: string
  /** 版本名称 */
  versionName: string
  /** 售后服务期 */
  servicePeriod: string
  /** 销售价格文案，多价格用顿号拼接展示 */
  salePriceText: string
  /** 售卖价格列表（表单） */
  salePrices: string[]
  /** 升级前负责部门 */
  beforeDeptName: string
  /** 升级后负责部门/人 */
  afterDeptOrStaff: string
  /** 分配方式 */
  assignMode: AssignMode
  /** 轮询规则 */
  pollingRule: string
  /** 企微引导过期/加微策略名称 */
  wecomStrategyName: string
  wecomStrategyId?: number
  /** 待分配规则标记（筛选用） */
  pendingAssign: boolean
  /** 左侧勾选的升级前部门 id */
  beforeDeptIds: number[]
  /** 接收产品线 */
  receiveProductLine: string
  /** 接收对象 */
  receiveTarget: ReceiveTarget
  /** 部门名称（接收侧） */
  receiveDeptName: string
  /** 分配时间 */
  assignTiming: AssignTiming
  /** 员工范围 */
  staffScope: string
  updateBy: string
  updateTime: string
}

export interface UpgradeReassignQuery {
  productName?: string
  beforeDeptName?: string
  afterDeptName?: string
  versionName?: string
  /** 待分配规则：1 是 / 0 否 / 空全部 */
  pendingAssign?: number | string | null
  page?: number
  pageSize?: number
}

export type UpgradeReassignPayload = Partial<UpgradeReassignRule> & {
  productName: string
  receiveProductLine: string
  receiveDeptName: string
}

/** 客服轮询方案 */
export interface CsPollingPlan {
  id: number
  productName: string
  versionName: string
  servicePeriod: string
  /** 轮询表名 */
  pollingTableName: string
  pollingTableId?: number
  /** 择优/排队策略名 */
  preferStrategyName: string
  /** 协调/约课客服 */
  coordinatorCs: string
  wecomStrategyName: string
  wecomStrategyId?: number
  updateBy: string
  updateTime: string
  createBy: string
  createTime: string
}

export interface CsPollingQuery {
  productName?: string
  pollingTableName?: string
  preferStrategyName?: string
  versionName?: string
  servicePeriod?: string
  page?: number
  pageSize?: number
}

export type CsPollingPayload = Partial<CsPollingPlan> & {
  productName: string
  pollingTableName: string
}

/** 下拉选项 */
export interface TeleOption {
  label: string
  value: string | number
}

export const ASSIGN_MODE_LABEL: Record<AssignMode, string> = {
  manual: '手动分配',
  auto_staff: '自动到员工'
}

export const RECEIVE_TARGET_LABEL: Record<ReceiveTarget, string> = {
  department: '部门',
  staff: '指定员工'
}

export const ASSIGN_TIMING_LABEL: Record<AssignTiming, string> = {
  on_open: '订单开通时立即',
  after_pay: '支付成功后',
  scheduled: '定时分配'
}
