import { AppRouteRecord } from '@/types/router'
import { INTELLIGENT_SOP_OVERVIEW, INTELLIGENT_SOP_PLANS } from '@/constants/intelligent-sop-paths'

/**
 * 消息触达：素材 → 触达内容配置(私聊SOP / 发送设置) → 待审核发送 → 执行报表
 */
export const intelligentSopRoutes: AppRouteRecord = {
  path: '/intelligent-sop',
  name: 'IntelligentSop',
  component: () => import('@/views/index/index.vue'),
  meta: {
    title: 'menus.intelligentSop.title',
    icon: '&#xe6b2;',
    isFirstLevel: true
  },
  children: [
    {
      path: '',
      name: 'IntelligentSopRoot',
      redirect: INTELLIGENT_SOP_OVERVIEW,
      meta: { title: 'menus.intelligentSop.title', isHide: true }
    },
    {
      path: 'overview',
      name: 'IntelligentSopOverview',
      component: () => import('@/views/intelligent-sop/OverviewPane.vue'),
      meta: { title: 'menus.intelligentSop.overview', keepAlive: true }
    },
    {
      path: 'materials',
      name: 'IntelligentSopMaterials',
      component: () => import('@/views/intelligent-sop/MaterialLibraryPane.vue'),
      meta: { title: 'menus.intelligentSop.materials', keepAlive: true }
    },
    {
      // AI 中台对接内容已并入「原型总览」；此路由保留以便旧链接直达，不再出现在侧栏菜单
      path: 'harness',
      name: 'IntelligentSopHarness',
      component: () => import('@/views/intelligent-sop/HarnessPane.vue'),
      meta: { title: 'menus.intelligentSop.harness', keepAlive: true, isHide: true }
    },
    {
      path: 'sop',
      name: 'IntelligentSopDefinition',
      component: () => import('@/views/intelligent-sop/ReachContentConfigPane.vue'),
      meta: { title: 'menus.intelligentSop.sop', keepAlive: true }
    },
    {
      path: 'sop/edit/:id',
      name: 'IntelligentSopTemplateEditor',
      component: () => import('@/views/intelligent-sop/SopTemplateEditor.vue'),
      meta: {
        title: 'menus.intelligentSop.templateEdit',
        keepAlive: false,
        isHide: true,
        activePath: '/intelligent-sop/sop',
        pageFlow: true
      }
    },
    {
      path: 'review-send',
      name: 'IntelligentSopReviewSend',
      component: () => import('@/views/intelligent-sop/SopSubTaskSendPane.vue'),
      meta: { title: 'menus.intelligentSop.reviewSend', keepAlive: true }
    },
    {
      path: 'plans',
      name: 'IntelligentSopPlans',
      redirect: { path: '/intelligent-sop/report', query: { tab: 'overview' } },
      meta: { title: 'menus.intelligentSop.report', isHide: true }
    },
    {
      path: 'plans/detail/:id',
      name: 'IntelligentSopPlanDetail',
      component: () => import('@/views/intelligent-sop/SopPlanDetailPane.vue'),
      meta: {
        title: 'menus.intelligentSop.planDetail',
        keepAlive: false,
        isHide: true,
        activePath: '/intelligent-sop/report'
      }
    },
    {
      path: 'plans/detail/:id/task/:taskRunId',
      name: 'IntelligentSopPlanTaskRecipients',
      component: () => import('@/views/intelligent-sop/SopPlanTaskRecipientsPane.vue'),
      meta: {
        title: 'menus.intelligentSop.taskRecipients',
        keepAlive: false,
        isHide: true,
        activePath: '/intelligent-sop/review-send'
      }
    },
    {
      path: 'orchestration',
      redirect: INTELLIGENT_SOP_PLANS,
      meta: { title: 'menus.intelligentSop.report', isHide: true }
    },
    {
      path: 'execution',
      name: 'IntelligentSopExecution',
      redirect: { path: '/intelligent-sop/review-send' },
      meta: { title: 'menus.intelligentSop.reviewSend', isHide: true }
    },
    {
      path: 'execution/batch/:id',
      name: 'IntelligentSopExecutionDetail',
      component: () => import('@/views/new-workbench/sop-standard/detail.vue'),
      meta: {
        title: 'menus.intelligentSop.executionDetail',
        keepAlive: false,
        isHide: true,
        activePath: '/intelligent-sop/review-send'
      }
    },
    {
      path: 'report',
      name: 'IntelligentSopReport',
      component: () => import('@/views/intelligent-sop/SopReportHubPane.vue'),
      meta: { title: 'menus.intelligentSop.report', keepAlive: true }
    }
  ]
}
