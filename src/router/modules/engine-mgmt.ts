import { AppRouteRecord } from '@/types/router'

/**
 * 引擎管理
 * 意向分层引擎（标签 + 待办流程）/ 字段引擎 / AI行为捕捉 / 企微同步
 */
export const engineMgmtRoutes: AppRouteRecord = {
  path: '/engine-mgmt',
  name: 'EngineMgmt',
  component: () => import('@/views/index/index.vue'),
  meta: {
    title: 'menus.engineMgmt.title',
    icon: '&#xe7b9;',
    isFirstLevel: true
  },
  children: [
    {
      path: 'field-engine',
      name: 'EngineMgmtFieldEngine',
      component: () => import('@/views/engine-mgmt/field-engine/index.vue'),
      meta: { title: 'menus.engineMgmt.fieldEngine', keepAlive: true }
    },
    {
      path: 'field-engine/master',
      name: 'EngineMgmtFieldMaster',
      component: () => import('@/views/engine-mgmt/field-engine/master.vue'),
      meta: {
        title: 'menus.engineMgmt.fieldMaster',
        keepAlive: true,
        isHide: true,
        activePath: '/engine-mgmt/field-engine'
      }
    },
    {
      path: 'intent-layer',
      name: 'EngineMgmtIntentLayer',
      component: () => import('@/views/engine-config/intent-layer/index.vue'),
      meta: { title: 'menus.engineMgmt.intentLayer', keepAlive: true }
    },
    {
      path: 'sop',
      name: 'EngineMgmtSop',
      component: () => import('@/views/engine-config/sop/index.vue'),
      meta: { title: 'menus.engineMgmt.sop', keepAlive: true }
    },
    {
      path: 'sop/stage-flow/:sopId',
      name: 'EngineMgmtSopStageFlow',
      component: () => import('@/views/engine-mgmt/sop/stage-flow.vue'),
      meta: {
        title: 'menus.engineMgmt.sopStageFlow',
        keepAlive: false,
        isHide: true,
        activePath: '/engine-mgmt/sop'
      }
    },
    {
      path: 'sop/sub-flow/:sopId/:nodeId',
      name: 'EngineMgmtSopSubFlow',
      component: () => import('@/views/engine-mgmt/sop/sub-flow.vue'),
      meta: {
        title: 'menus.engineMgmt.sopSubFlow',
        keepAlive: false,
        isHide: true,
        activePath: '/engine-mgmt/sop'
      }
    },
    {
      path: 'ai-behavior',
      name: 'EngineMgmtAiBehavior',
      component: () => import('@/views/engine-mgmt/ai-behavior/index.vue'),
      meta: { title: 'menus.engineMgmt.aiBehavior', keepAlive: true }
    },
    {
      path: 'ai-behavior/logs',
      name: 'EngineMgmtAiBehaviorLogs',
      component: () => import('@/views/engine-mgmt/ai-behavior/logs.vue'),
      meta: {
        title: 'menus.engineMgmt.aiBehaviorLogs',
        keepAlive: true,
        isHide: true,
        activePath: '/engine-mgmt/ai-behavior'
      }
    },
    {
      path: 'wecom-sync',
      name: 'EngineMgmtWecomSync',
      component: () => import('@/views/engine-mgmt/wecom-sync/index.vue'),
      meta: { title: 'menus.engineMgmt.wecomSync', keepAlive: true }
    }
  ]
}
