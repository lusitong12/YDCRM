import type { OrgDimension } from '@/types/sales-dashboard'

/** 原型演示：层级可见（员工 → 组长 → 经理 → 总监） */
export type DashboardDemoRole = 'staff' | 'team_lead' | 'manager' | 'director'

export interface DashboardRoleMeta {
  key: DashboardDemoRole
  label: string
  scopeHint: string
}

export const DASHBOARD_DEMO_ROLES: DashboardRoleMeta[] = [
  { key: 'staff', label: '员工', scopeHint: '仅本人转化与进线承接' },
  { key: 'team_lead', label: '组长', scopeHint: '本小组汇总 + 组员排行' },
  { key: 'manager', label: '经理', scopeHint: '本部门/大组 + 锁定需辅导人员' },
  { key: 'director', label: '总监', scopeHint: '多部门对比 + 组织漏斗' }
]

export interface PersonalScopeFilter {
  deptId: string | null
  salesId: string | null
}

export interface LeaderScopeFilter {
  deptId: string | null
  salesId: string | null
  dimension: OrgDimension
}

/** 与 Mock 字典 d1/d2/d3、s1 对齐 */
export function applyPersonalRoleScope(role: DashboardDemoRole, target: PersonalScopeFilter): void {
  switch (role) {
    case 'staff':
      target.deptId = 'd1'
      target.salesId = 's1'
      break
    case 'team_lead':
      target.deptId = 'd1'
      target.salesId = null
      break
    case 'manager':
      target.deptId = 'd2'
      target.salesId = null
      break
    case 'director':
      target.deptId = null
      target.salesId = null
      break
    default:
      break
  }
}

export function applyLeaderRoleScope(role: DashboardDemoRole, target: LeaderScopeFilter): boolean {
  switch (role) {
    case 'staff':
      return false
    case 'team_lead':
      target.deptId = 'd1'
      target.salesId = null
      target.dimension = 'team'
      return true
    case 'manager':
      target.deptId = 'd2'
      target.salesId = null
      target.dimension = 'group'
      return true
    case 'director':
      target.deptId = null
      target.salesId = null
      target.dimension = 'dept'
      return true
    default:
      return true
  }
}

export function suggestedLeaderRoute(role: DashboardDemoRole): string | null {
  if (role === 'staff') return '/sales-data-center/new-purchase-dashboard'
  return null
}
