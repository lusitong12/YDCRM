import { AppRouteRecord } from '@/types/router'
import { engineConfigWecomNotAddedAlertRoute } from './engine-config-wecom-not-added'

/**
 * 引擎配置
 * 课程类型 / 阶段配置 / 行为库 / 事件配置 / 客响预警 / 推企微码策略 …
 */
export const engineConfigRoutes: AppRouteRecord = {
  path: '/engine-config',
  name: 'EngineConfig',
  component: () => import('@/views/index/index.vue'),
  meta: {
    title: 'menus.engineConfig.title',
    icon: '&#xe7c0;',
    isFirstLevel: true
  },
  children: [
    {
      path: 'course-type',
      name: 'EngineConfigCourseType',
      component: () => import('@/views/biz-config/course-type/index.vue'),
      meta: { title: 'menus.engineConfig.courseType', keepAlive: true }
    },
    {
      path: 'question-maintain',
      name: 'EngineConfigQuestionMaintain',
      component: () => import('@/views/engine-config/question-maintain/index.vue'),
      meta: { title: 'menus.engineConfig.questionMaintain', keepAlive: true }
    },
    {
      path: 'stage',
      name: 'EngineConfigStage',
      component: () => import('@/views/engine-config/stage/index.vue'),
      meta: { title: 'menus.engineConfig.stage', keepAlive: true }
    },
    {
      path: 'behavior-lib',
      name: 'EngineConfigBehaviorLib',
      component: () => import('@/views/engine-config/behavior-lib/index.vue'),
      meta: { title: 'menus.engineConfig.behaviorLib', keepAlive: true }
    },
    {
      path: 'behavior-lib/form',
      name: 'EngineConfigBehaviorLibForm',
      component: () => import('@/views/engine-config/behavior-lib/form.vue'),
      meta: {
        title: 'menus.engineConfig.behaviorLibForm',
        keepAlive: false,
        isHide: true,
        activePath: '/engine-config/behavior-lib'
      }
    },
    {
      path: 'event-config',
      name: 'EngineConfigEventConfig',
      component: () => import('@/views/engine-config/event-config/index.vue'),
      meta: { title: 'menus.engineConfig.eventConfig', keepAlive: true }
    },
    {
      path: 'event-config/form',
      name: 'EngineConfigEventConfigForm',
      component: () => import('@/views/engine-config/event-config/form.vue'),
      meta: {
        title: 'menus.engineConfig.eventConfigForm',
        keepAlive: false,
        isHide: true,
        activePath: '/engine-config/event-config'
      }
    },
    {
      path: 'predict-whitelist',
      name: 'EngineConfigPredictWhitelist',
      component: () => import('@/views/engine-config/predict-whitelist/index.vue'),
      meta: { title: 'menus.engineConfig.predictWhitelist', keepAlive: true }
    },
    {
      path: 'predict-ab-monitor',
      name: 'EngineConfigPredictAbMonitor',
      component: () => import('@/views/engine-config/predict-ab-monitor/index.vue'),
      meta: { title: 'menus.engineConfig.predictAbMonitor', keepAlive: true }
    },
    {
      path: 'predict-model-logs',
      name: 'EngineConfigPredictModelLogs',
      component: () => import('@/views/engine-config/predict-model-logs/index.vue'),
      meta: { title: 'menus.engineConfig.predictModelLogs', keepAlive: true }
    },
    {
      path: 'customer-recognition',
      name: 'EngineConfigCustomerRecognition',
      component: () => import('@/views/engine-config/customer-recognition/index.vue'),
      meta: { title: 'menus.engineConfig.customerRecognition', keepAlive: true }
    },
    {
      path: 'kexiang-alert',
      name: 'EngineConfigKexiangAlert',
      component: () => import('@/views/engine-config/kexiang-alert/index.vue'),
      meta: { title: 'menus.engineConfig.kexiangAlert', keepAlive: true }
    },
    {
      path: 'kexiang-keyword',
      name: 'EngineConfigKexiangKeyword',
      component: () => import('@/views/engine-config/kexiang-keyword/index.vue'),
      meta: {
        title: 'menus.engineConfig.kexiangKeyword',
        keepAlive: true,
        isHide: true
      }
    },
    { ...engineConfigWecomNotAddedAlertRoute },
    {
      path: 'wecom-push-strategy',
      name: 'EngineConfigWecomPushStrategy',
      component: () => import('@/views/engine-config/wecom-push-strategy/index.vue'),
      meta: { title: 'menus.engineConfig.wecomPushStrategy', keepAlive: true }
    },
    {
      path: 'wecom-push-stats',
      name: 'EngineConfigWecomPushStats',
      component: () => import('@/views/engine-config/wecom-push-stats/index.vue'),
      meta: {
        title: 'menus.engineConfig.wecomPushStats',
        keepAlive: true,
        /** 通过推企微码策略配置页内 Tab 进入，不单独占侧栏 */
        isHide: true
      }
    },
    {
      path: 'wecom-push-stats/detail/:batchId',
      name: 'EngineConfigWecomPushStatsDetail',
      component: () => import('@/views/engine-config/wecom-push-stats/detail.vue'),
      meta: {
        title: 'menus.engineConfig.wecomPushStatsDetail',
        keepAlive: false,
        isHide: true,
        activePath: '/engine-config/wecom-push-strategy'
      }
    }
  ]
}
