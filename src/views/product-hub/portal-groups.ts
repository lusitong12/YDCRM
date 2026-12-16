/**
 * 产品工作台 · 门户二级目录（06YDCRM：源达 CRM）
 */

import {
  DOC_GROUPS,
  docGroupsToLinkGroups,
  isPortalKey,
  type HubLinkGroup,
  type PortalKey
} from './catalog'

const CRM_GROUPS: HubLinkGroup[] = [
  {
    id: 'sales-ops',
    title: '销售作业',
    items: [
      {
        id: 'sales-workbench',
        title: '销售工作台',
        description: '客户池 / 企微好友 / 待办 / 我的期次 / 开户池',
        kind: 'route',
        target: '/new-workbench/sales'
      },
      {
        id: 'class-stats',
        title: '期次统计',
        description: '按组织维度查看期次与分层',
        kind: 'route',
        target: '/new-workbench/class-stats'
      },
      {
        id: 'sop-supervise',
        title: '待办任务监管',
        description: '销售人工待办进度统计',
        kind: 'route',
        target: '/new-workbench/sop-supervise'
      },
      {
        id: 'sop-wecom-notify',
        title: '企微通知',
        description: '素材变更 + 内容审核企微卡片 / CRM弹窗示意',
        kind: 'route',
        target: '/sop-task-supervise/wecom/notify'
      }
    ]
  },
  {
    id: 'intelligent-sop',
    title: '消息触达',
    items: [
      {
        id: 'intelligent-sop-overview',
        title: '原型总览',
        description: '流程线框与各页跳转',
        kind: 'route',
        target: '/intelligent-sop/overview'
      },
      {
        id: 'intelligent-sop-materials',
        title: '素材库',
        description: '文本 · 图片 · 复制另存',
        kind: 'route',
        target: '/intelligent-sop/materials'
      },
      {
        id: 'intelligent-sop-sop',
        title: '触达内容配置',
        description: '私聊SOP · 发送设置',
        kind: 'route',
        target: '/intelligent-sop/sop'
      },
      {
        id: 'intelligent-sop-review-send',
        title: '待审核发送',
        description: '仅需审核后发送的任务',
        kind: 'route',
        target: '/intelligent-sop/review-send'
      },
      {
        id: 'intelligent-sop-report',
        title: '执行报表',
        description: '执行总览 · SOP 实例 · 触达发送明细',
        kind: 'route',
        target: '/intelligent-sop/report'
      }
    ]
  },
  {
    id: 'data-analytics',
    title: '数据与分析',
    items: [
      {
        id: 'dashboard-prototypes',
        title: '销售看板原型图',
        description: '五类看板线框总览 · 跳转正式页面',
        kind: 'route',
        target: '/sales-data-center/dashboard-prototypes'
      },
      {
        id: 'new-purchase-dashboard',
        title: '新购销售看板',
        description: '按部门到员工看接量与资源',
        kind: 'route',
        target: '/sales-data-center/new-purchase-dashboard'
      },
      {
        id: 'retransfer-dashboard',
        title: '新购再转销售看板',
        description: '从加微到课上开通，先看卡在哪一步',
        kind: 'route',
        target: '/sales-data-center/retransfer-dashboard'
      },
      {
        id: 'stock-sales-dashboard',
        title: '新购库存销售看板',
        description: '一类二类结构 · 库存开发 · 节次订单',
        kind: 'route',
        target: '/sales-data-center/stock-sales-dashboard'
      },
      {
        id: 'upgrade-dashboard',
        title: '升级销售看板',
        description: '种草理念售卖三阶段 · 目标与排行',
        kind: 'route',
        target: '/sales-data-center/upgrade-dashboard'
      },
      {
        id: 'leader-dashboard',
        title: '领导销售看板',
        description: '组织驾驶舱 · 周例会数据 · 图表化指标',
        kind: 'route',
        target: '/sales-data-center/leader-dashboard'
      },
      {
        id: 'kexiang',
        title: '客响报表统计',
        description: '超时处理与趋势',
        kind: 'route',
        target: '/sales-data-center/kexiang'
      },
      {
        id: 'customer-follow',
        title: '客户跟进数据统计',
        description: '业务统计 · 跟进明细',
        kind: 'route',
        target: '/business-stats/customer-follow'
      },
      {
        id: 'concept-work',
        title: '理念工作执行统计',
        description: '业务统计 · 理念执行',
        kind: 'route',
        target: '/business-stats/concept-work'
      },
      {
        id: 'sales-work',
        title: '售卖工作执行统计',
        description: '业务统计 · 售卖执行',
        kind: 'route',
        target: '/business-stats/sales-work'
      },
      {
        id: 'account-open-follow',
        title: '开户跟进数据统计',
        description: '业务统计 · 开户跟进',
        kind: 'route',
        target: '/business-stats/account-open-follow'
      },
      {
        id: 'urge-customer',
        title: '催到课统计（客户）',
        description: '业务统计 · 催到课客户维',
        kind: 'route',
        target: '/business-stats/urge-customer'
      },
      {
        id: 'urge-session',
        title: '催到课统计（场次）',
        description: '业务统计 · 催到课场次维',
        kind: 'route',
        target: '/business-stats/urge-session'
      },
      {
        id: 'upgrade-wechat-stats',
        title: '升舱加微统计',
        description: '业务统计 · 升舱加微',
        kind: 'route',
        target: '/business-stats/upgrade-wechat-stats'
      }
    ]
  },
  {
    id: 'intent-tier-engine',
    title: '意向分层引擎',
    items: [
      {
        id: 'intent-layer',
        title: '分层标签',
        description: '客户分层规则 · 关联阶段/SOP',
        kind: 'route',
        target: '/engine-mgmt/intent-layer'
      },
      {
        id: 'sop-engine',
        title: '待办流程',
        description: '环节/子流程 · 启用后生成销售待办',
        kind: 'route',
        target: '/engine-mgmt/sop'
      }
    ]
  },
  {
    id: 'engine-config',
    title: '引擎与配置',
    items: [
      {
        id: 'field-engine',
        title: '字段引擎',
        description: '引擎管理 · 字段主数据',
        kind: 'route',
        target: '/engine-mgmt/field-engine'
      },
      {
        id: 'ai-behavior',
        title: 'AI行为捕捉',
        description: '引擎管理 · AI 行为',
        kind: 'route',
        target: '/engine-mgmt/ai-behavior'
      },
      {
        id: 'question-maintain',
        title: '问题维护',
        description: '引擎配置 · 单选/多选/填空',
        kind: 'route',
        target: '/engine-config/question-maintain'
      },
      {
        id: 'behavior-lib',
        title: '行为库',
        description: '引擎配置 · SOP 行为',
        kind: 'route',
        target: '/engine-config/behavior-lib'
      },
      {
        id: 'event-config',
        title: '事件配置',
        description: '引擎配置 · 事件规则',
        kind: 'route',
        target: '/engine-config/event-config'
      },
      {
        id: 'predict-whitelist',
        title: '预测等级白名单',
        description: '引擎配置 · AB 分组',
        kind: 'route',
        target: '/engine-config/predict-whitelist'
      },
      {
        id: 'kexiang-alert',
        title: '客响预警配置',
        description: '引擎配置 · 超时规则',
        kind: 'route',
        target: '/engine-config/kexiang-alert'
      },
      {
        id: 'wecom-push-strategy',
        title: '推企微码策略',
        description: '引擎配置 · 企微推送',
        kind: 'route',
        target: '/engine-config/wecom-push-strategy'
      },
      {
        id: 'wecom-not-added-alert',
        title: '未加微预警配置',
        description: '分配后未加微 · CRM/企微提醒',
        kind: 'route',
        target: '/engine-config/wecom-not-added-alert'
      }
    ]
  },
  {
    id: 'period-class',
    title: '建期建班',
    items: [
      {
        id: 'term',
        title: '期次管理',
        description: '建期、分班与派量',
        kind: 'route',
        target: '/period-class/term'
      },
      {
        id: 'term-type',
        title: '期次类型',
        description: '期次类型主数据',
        kind: 'route',
        target: '/period-class/term-type'
      },
      {
        id: 'course-stage',
        title: '课程阶段',
        description: '阶段配置',
        kind: 'route',
        target: '/period-class/course-stage'
      },
      {
        id: 'auto-strategy',
        title: '自动分班策略',
        description: '自动派量规则',
        kind: 'route',
        target: '/period-class/auto-strategy'
      },
      {
        id: 'students',
        title: '学员列表',
        description: '建期建班 · 学员',
        kind: 'route',
        target: '/period-class/students'
      },
      {
        id: 'transfer-logs',
        title: '调班记录',
        description: '建期建班 · 调班日志',
        kind: 'route',
        target: '/period-class/transfer-logs'
      }
    ]
  },
  {
    id: 'teaching-ops',
    title: '教学运营',
    items: [
      {
        id: 'question-bank',
        title: '题库管理',
        description: '单选 / 多选 / 填空 / 简答 · 启用后可供组卷引用',
        kind: 'route',
        target: '/teaching-ops/question-bank/list'
      },
      {
        id: 'paper-compose',
        title: '组卷管理',
        description: '从题库选题组卷 · 供 CRM 内渠问卷策略关联',
        kind: 'route',
        target: '/teaching-ops/paper-compose/list'
      },
      {
        id: 'homework-rule',
        title: '作业策略管理',
        description: '课程类型 + 适用期型 + 单个课节 + 到达时间/关键词触发 · 策略驱动自动发布',
        kind: 'route',
        target: '/teaching-ops/homework-rule'
      },
      {
        id: 'homework-collect',
        title: '作业批改台',
        description: '发送/打开/完成/正确 · 批改判定 · 策略累计收益',
        kind: 'route',
        target: '/teaching-ops/homework-collect'
      },
      {
        id: 'homework-analytics',
        title: '作业统计',
        description: '发布量 / 打开率 / 提交率 / 完成率',
        kind: 'route',
        target: '/teaching-ops/homework-analytics'
      }
    ]
  },
  {
    id: 'customer-mgmt',
    title: '客户管理',
    items: [
      {
        id: 'all-customers',
        title: '所有客户列表',
        description: '客户管理总览',
        kind: 'route',
        target: '/customer-mgmt/all-customers'
      }
    ]
  },
  {
    id: 'tele-resource',
    title: '电销资源',
    items: [
      {
        id: 'upgrade-reassign',
        title: '升舱改派',
        description: '电销升舱资源改派',
        kind: 'route',
        target: '/tele-resource/upgrade-reassign'
      },
      {
        id: 'cs-polling',
        title: '客服轮询',
        description: '电销客服轮询分配',
        kind: 'route',
        target: '/tele-resource/cs-polling'
      }
    ]
  }
]

export const PORTAL_GROUPS: Record<PortalKey, HubLinkGroup[]> = {
  crm: CRM_GROUPS,
  docs: docGroupsToLinkGroups(DOC_GROUPS)
}

export function getPortalGroups(key: string): HubLinkGroup[] {
  if (!isPortalKey(key)) return []
  return PORTAL_GROUPS[key]
}
