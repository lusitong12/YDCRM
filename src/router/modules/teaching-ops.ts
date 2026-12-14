import { AppRouteRecord } from '@/types/router'

/**
 * 教学运营（CRM）：作业规则策略配置 → 作业批改台 → 作业统计
 * 作业由规则到点自动生成并落到批改台，不再单独维护「作业实例」
 * 作业管理等菜单隐藏，后续版本再开放
 */
export const teachingOpsRoutes: AppRouteRecord = {
  path: '/teaching-ops',
  name: 'TeachingOps',
  component: () => import('@/views/index/index.vue'),
  meta: {
    title: 'menus.teachingOps.title',
    icon: '&#xe7ae;',
    isFirstLevel: true
  },
  children: [
    {
      path: 'question-bank',
      redirect: '/teaching-ops/question-bank/list',
      meta: { title: 'menus.teachingOps.questionBank', isHide: true }
    },
    {
      path: 'question-bank/list',
      name: 'TeachingOpsQuestionBank',
      component: () => import('@/views/mini-program-ops/question-bank/index.vue'),
      meta: { title: 'menus.teachingOps.questionBank', keepAlive: true }
    },
    {
      path: 'paper-compose',
      redirect: '/teaching-ops/paper-compose/list',
      meta: { title: 'menus.teachingOps.paperCompose', isHide: true }
    },
    {
      path: 'paper-compose/list',
      name: 'TeachingOpsPaperCompose',
      component: () => import('@/views/mini-program-ops/paper-compose/index.vue'),
      meta: { title: 'menus.teachingOps.paperCompose', keepAlive: true }
    },
    {
      path: 'homework-manage',
      name: 'TeachingOpsHomeworkManage',
      component: () => import('@/views/mini-program-ops/homework-manage/index.vue'),
      meta: { title: 'menus.teachingOps.homeworkManage', keepAlive: true, isHide: true }
    },
    {
      path: 'homework-rule',
      name: 'TeachingOpsHomeworkRule',
      component: () => import('@/views/mini-program-ops/homework-rule/index.vue'),
      meta: { title: 'menus.teachingOps.homeworkRule', keepAlive: true }
    },
    {
      path: 'homework-rule/form',
      name: 'TeachingOpsHomeworkRuleForm',
      component: () => import('@/views/mini-program-ops/homework-rule/form.vue'),
      meta: {
        title: 'menus.teachingOps.homeworkRuleForm',
        keepAlive: false,
        isHide: true,
        activeMenu: '/teaching-ops/homework-rule'
      }
    },
    {
      path: 'homework-assign',
      redirect: '/teaching-ops/homework-manage',
      meta: { title: 'menus.teachingOps.homeworkManage', isHide: true }
    },
    {
      path: 'homework-collect',
      name: 'TeachingOpsHomeworkCollect',
      component: () => import('@/views/mini-program-ops/homework-collect/index.vue'),
      meta: { title: 'menus.teachingOps.homeworkCollect', keepAlive: true }
    },
    {
      path: 'homework-collect/detail/:taskId',
      name: 'TeachingOpsHomeworkCollectDetail',
      component: () => import('@/views/mini-program-ops/homework-collect/detail.vue'),
      meta: {
        title: 'menus.teachingOps.homeworkCollect',
        isHide: true,
        activeMenu: '/teaching-ops/homework-collect'
      }
    },
    {
      path: 'homework-analytics',
      name: 'TeachingOpsHomeworkAnalytics',
      component: () => import('@/views/mini-program-ops/homework-analytics/index.vue'),
      meta: { title: 'menus.teachingOps.homeworkAnalytics', keepAlive: true }
    },
    {
      path: 'homework-analytics/survey/:taskId',
      name: 'TeachingOpsHomeworkSurveyStats',
      component: () => import('@/views/mini-program-ops/homework-analytics/survey-stats.vue'),
      meta: {
        title: 'menus.teachingOps.homeworkAnalytics',
        isHide: true,
        activeMenu: '/teaching-ops/homework-analytics'
      }
    }
  ]
}
