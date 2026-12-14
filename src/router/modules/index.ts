import { AppRouteRecord } from '@/types/router'
import { systemHomeRoutes } from './system-home'
import { productHubRoutes } from './product-hub'
import { organizationTemplateRoutes } from './organization-template'
import { permissionTemplateRoutes } from './permission-template'
import { systemConfigRoutes } from './system-config'
import { businessStatsRoutes } from './business-stats'
import { salesDataCenterRoutes } from './sales-data-center'
import { engineMgmtRoutes } from './engine-mgmt'
import { engineConfigRoutes } from './engine-config'
import { newWorkbenchRoutes } from './new-workbench'
import { intelligentSopRoutes } from './intelligent-sop'
import { teleResourceRoutes } from './tele-resource'
import { customerMgmtRoutes } from './customer-mgmt'
import { periodClassRoutes } from './period-class'
import { teachingOpsRoutes } from './teaching-ops'
import { salesWorkbenchRoutes } from './sales-workbench'
import { sopTaskSuperviseRoutes } from './sop-task-supervise'
import { reportRoutes } from './report'

/**
 * 06YDCRM：仅保留源达 CRM 现行系统相关路由
 * 菜单顺序：产品工作台 → CRM 业务线 → 系统配置
 */
export const routeModules: AppRouteRecord[] = [
  productHubRoutes,
  systemHomeRoutes,
  customerMgmtRoutes,
  newWorkbenchRoutes,
  intelligentSopRoutes,
  salesDataCenterRoutes,
  businessStatsRoutes,
  teachingOpsRoutes,
  engineMgmtRoutes,
  engineConfigRoutes,
  periodClassRoutes,
  teleResourceRoutes,
  salesWorkbenchRoutes,
  sopTaskSuperviseRoutes,
  reportRoutes,
  permissionTemplateRoutes,
  organizationTemplateRoutes,
  systemConfigRoutes
]
