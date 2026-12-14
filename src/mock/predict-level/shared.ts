/**
 * 预测等级 Mock 共享数据与状态
 */

import type {
  PredictOption,
  PredictWhitelistItem,
  SalesGroupType,
  WhitelistSalesRow
} from '@/types/predict-level'

export const classOptions: PredictOption[] = [
  { id: 1, name: '量化三星2班（升级）' },
  { id: 2, name: '六星服务A班（升级）' },
  { id: 3, name: '新购体验5班' },
  { id: 4, name: '量化四星1班' },
  { id: 5, name: '进线预备班B' },
  { id: 6, name: '现在就出发' }
]

export const deptOptions: PredictOption[] = [
  { id: 101, name: '销售一部' },
  { id: 102, name: '销售二部' },
  { id: 103, name: '销售三部' }
]

export const salesPool: WhitelistSalesRow[] = [
  {
    salesId: 1,
    employeeNo: '10001',
    salesName: '张伟',
    deptId: 101,
    deptName: '销售一部',
    convertRate3m: 0.32,
    inClassCustomerCount: 28,
    lastGroup: 'experiment',
    group: 'none'
  },
  {
    salesId: 2,
    employeeNo: '10002',
    salesName: '李娜',
    deptId: 101,
    deptName: '销售一部',
    convertRate3m: 0.28,
    inClassCustomerCount: 22,
    lastGroup: 'control',
    group: 'none'
  },
  {
    salesId: 3,
    employeeNo: '10003',
    salesName: '王强',
    deptId: 102,
    deptName: '销售二部',
    convertRate3m: 0.41,
    inClassCustomerCount: 35,
    lastGroup: 'experiment',
    group: 'none'
  },
  {
    salesId: 4,
    employeeNo: '10004',
    salesName: '赵敏',
    deptId: 102,
    deptName: '销售二部',
    convertRate3m: 0.19,
    inClassCustomerCount: 18,
    lastGroup: 'none',
    group: 'none'
  },
  {
    salesId: 5,
    employeeNo: '10005',
    salesName: '陈晨',
    deptId: 103,
    deptName: '销售三部',
    convertRate3m: 0.36,
    inClassCustomerCount: 30,
    lastGroup: 'control',
    group: 'none'
  },
  {
    salesId: 6,
    employeeNo: '10006',
    salesName: '刘洋',
    deptId: 103,
    deptName: '销售三部',
    convertRate3m: 0.24,
    inClassCustomerCount: 16,
    lastGroup: 'experiment',
    group: 'none'
  }
]

export function cloneSales(
  overrides?: Partial<Record<number, SalesGroupType>>
): WhitelistSalesRow[] {
  return salesPool.map((s) => ({
    ...s,
    group: overrides?.[s.salesId] ?? 'none'
  }))
}

export function calcGroupCounts(rows: WhitelistSalesRow[]) {
  const experiment = rows.filter((r) => r.group === 'experiment')
  const control = rows.filter((r) => r.group === 'control')
  return {
    experimentSalesCount: experiment.length,
    experimentCustomerCount: experiment.reduce((sum, r) => sum + r.inClassCustomerCount, 0),
    controlSalesCount: control.length,
    controlCustomerCount: control.reduce((sum, r) => sum + r.inClassCustomerCount, 0)
  }
}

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

export const state = {
  globalPredictEnabled: false,
  nextWhitelistId: 4,
  whitelistList: [
    {
      id: 1,
      classId: 1,
      className: '量化三星2班（升级）',
      intakeStatus: 'in_progress',
      courseStatus: 'in_progress',
      ...calcGroupCounts(
        cloneSales({ 1: 'experiment', 3: 'experiment', 2: 'control', 5: 'control' })
      ),
      updateTime: '2026-08-11 18:20:00',
      remark: '一期实验配置',
      autoAssignByLastGroup: true,
      autoAssignBySystem: false,
      salesList: cloneSales({ 1: 'experiment', 3: 'experiment', 2: 'control', 5: 'control' })
    },
    {
      id: 2,
      classId: 2,
      className: '六星服务A班（升级）',
      intakeStatus: 'ended',
      courseStatus: 'finished',
      ...calcGroupCounts(
        cloneSales({ 1: 'experiment', 6: 'experiment', 2: 'control', 4: 'control' })
      ),
      updateTime: '2026-08-05 10:00:00',
      remark: '已完班历史配置',
      autoAssignByLastGroup: false,
      autoAssignBySystem: true,
      salesList: cloneSales({ 1: 'experiment', 6: 'experiment', 2: 'control', 4: 'control' })
    },
    {
      id: 3,
      classId: 3,
      className: '新购体验5班',
      intakeStatus: 'not_started',
      courseStatus: 'not_started',
      ...calcGroupCounts(cloneSales({ 3: 'experiment', 5: 'control' })),
      updateTime: '2026-08-10 09:30:00',
      remark: '',
      autoAssignByLastGroup: false,
      autoAssignBySystem: false,
      salesList: cloneSales({ 3: 'experiment', 5: 'control' })
    }
  ] as PredictWhitelistItem[]
}
