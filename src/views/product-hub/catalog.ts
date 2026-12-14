/**
 * 产品工作台 · 类型与门户入口（06YDCRM：源达 CRM）
 */

export type PortalKey = 'crm' | 'docs'

export type HubLinkKind = 'route' | 'doc'

export interface PortalEntry {
  key: PortalKey
  title: string
  description: string
}

export interface HubLinkItem {
  id: string
  title: string
  description: string
  kind: HubLinkKind
  /** kind=route 为路由 path；kind=doc 为文档登记 id */
  target: string
  version?: string
}

export interface HubLinkGroup {
  id: string
  title: string
  items: HubLinkItem[]
}

export interface HubDocItem {
  id: string
  title: string
  description: string
  /** 相对仓库 docs 的路径 */
  docPath: string
  version?: string
}

export interface HubDocGroup {
  id: string
  title: string
  items: HubDocItem[]
}

/** 门户首页入口（本仓库仅源达 CRM） */
export const PORTAL_ENTRIES: PortalEntry[] = [
  {
    key: 'crm',
    title: 'CRM',
    description: '源达 CRM 现行系统：销售作业、数据看板、引擎配置、建期建班、教学运营'
  },
  {
    key: 'docs',
    title: '产品文档',
    description: '规划、需求、设计、手册与算法说明'
  }
]

/** 文档登记（预览用）；产品文档二级目录由此生成 */
export const DOC_GROUPS: HubDocGroup[] = [
  {
    id: 'nav',
    title: '总导航',
    items: [
      {
        id: 'docs-readme',
        title: '项目文档全流程导航',
        description: '规划→需求→设计→手册→算法总入口',
        docPath: 'README.md'
      },
      {
        id: 'hub-catalog',
        title: '产品工作台目录清单',
        description: '系统入口与文档登记表',
        docPath: '00-项目整体规划/产品工作台/catalog.md'
      },
      {
        id: 'hub-design',
        title: '产品工作台门户设计方案',
        description: '五入口 + 二级目录设计',
        docPath: '01-产品需求文件/设计方案/2026-08-14-源达CRM-产品工作台门户-设计方案-v1.0.md',
        version: 'v1.0'
      }
    ]
  },
  {
    id: 'plan',
    title: '项目整体规划',
    items: [
      {
        id: 'strategy-plan',
        title: '策略引导整体规划与实施方案',
        description: '双轨策略、12 周节奏',
        docPath: '00-项目整体规划/2026-08-14-源达CRM-策略引导整体规划与实施方案-v1.0.md',
        version: 'v1.0'
      }
    ]
  },
  {
    id: 'srs',
    title: '产品需求',
    items: [
      {
        id: 'srs-v2',
        title: '源达CRM SRS 最终版',
        description: '需求单一事实来源',
        docPath: '01-产品需求文件/SRS/2026-08-13-源达CRM-SRS需求规格说明书-最终版-V2.0.md',
        version: 'V2.0'
      }
    ]
  },
  {
    id: 'design',
    title: '设计方案',
    items: [
      {
        id: 'dashboard-v12',
        title: '销售数据中心仪表盘设计方案',
        description: '个人/领导仪表盘与转化专区',
        docPath: '01-产品需求文件/设计方案/2026-08-13-源达CRM-销售数据中心仪表盘-设计方案-v1.2.md',
        version: 'v1.2'
      },
      {
        id: 'homework-system',
        title: '作业体系整体方案设计',
        description: '分批上线；含调研回测口径',
        docPath:
          '01-产品需求文件/设计方案/2026-08-17-源达CRM-作业体系-整体方案设计-分批上线-V1.0.0.md',
        version: 'V1.0.0'
      },
      {
        id: 'lehaoke-design',
        title: '乐好课CRM设计方案',
        description: '按八个业务中心对齐的营期主链',
        docPath: '01-产品需求文件/设计方案/2026-10-10-乐好课CRM-设计方案-v1.0.md',
        version: 'v1.0'
      },
      {
        id: 'lehaoke-analysis',
        title: '乐好课CRM系统分析报告',
        description: '训练营业务链、指标与原型范围',
        docPath: '04-知识库/竞品分析/2026-10-10-乐好课CRM-系统分析报告.md',
        version: 'v1.0'
      },
      {
        id: 'domestic-crm-analysis',
        title: '国内企业级与轻量CRM竞品分析',
        description: '八个产品的问题、解法、对比和自有产品取舍',
        docPath: '04-知识库/竞品分析/2026-10-10-国内企业级与轻量CRM竞品分析-v1.0.md',
        version: 'v1.0'
      },
      {
        id: 'new-purchase-perf-v100',
        title: '新购销售看板业绩指标 V1.0.0 原型对齐',
        description: '按 2026.10.28 PRD 对齐筛选、五列组、完班/本月双口径',
        docPath:
          '01-产品需求文件/设计方案/2026-10-28-新购销售看板-业绩指标-V1.0.0-原型对齐.md',
        version: 'V1.0.0'
      },
      {
        id: 'mantis-crm-analysis',
        title: '螳螂CRM产品分析',
        description: '螳螂营销云实机梳理：菜单、业务逻辑、镜像原型方案',
        docPath: '04-知识库/竞品分析/2026-10-10-螳螂CRM-产品分析-v1.0.md',
        version: 'v1.0'
      },
      {
        id: 'micro-crm-architecture',
        title: '微销CRM总体架构规划',
        description: '动态分层引擎 + 十一大中心 + 源达CRM对照',
        docPath: '00-项目整体规划/微销CRM-总体架构规划-V1.0.md',
        version: 'V1.0'
      },
      {
        id: 'whitelist-import',
        title: '预测白名单导入分组设计方案',
        description: '按工号导入实验组/对照组',
        docPath: '01-产品需求文件/设计方案/2026-08-25-源达CRM-预测白名单导入分组-设计方案-v1.0.md',
        version: 'v1.0'
      }
    ]
  },
  {
    id: 'manual',
    title: '操作手册',
    items: [
      {
        id: 'ops-manual-v12',
        title: '用户操作手册',
        description: '场景流程 + 功能详解',
        docPath: '03-操作手册/20260814-源达CRM-用户操作手册-V1.2.md',
        version: 'V1.2'
      }
    ]
  },
  {
    id: 'delivery',
    title: '上线交付与知识库',
    items: [
      {
        id: 'delivery-plan',
        title: '建期建班交付计划',
        description: '一期原型进度',
        docPath: '02-上线交付物/delivery-plan.md'
      },
      {
        id: 'algo-readme',
        title: '算法与模型说明',
        description: 'V59 索引与产品衔接',
        docPath: '04-知识库/学习笔记/算法与模型说明/README.md'
      }
    ]
  }
]

export function findPortal(key: string): PortalEntry | undefined {
  return PORTAL_ENTRIES.find((p) => p.key === key)
}

export function isPortalKey(key: string): key is PortalKey {
  return PORTAL_ENTRIES.some((p) => p.key === key)
}

export function findDocById(id: string): HubDocItem | undefined {
  for (const g of DOC_GROUPS) {
    const hit = g.items.find((i) => i.id === id)
    if (hit) return hit
  }
  return undefined
}

export function docGroupsToLinkGroups(groups: HubDocGroup[]): HubLinkGroup[] {
  return groups.map((g) => ({
    id: g.id,
    title: g.title,
    items: g.items.map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description,
      kind: 'doc' as const,
      target: item.id,
      version: item.version
    }))
  }))
}
