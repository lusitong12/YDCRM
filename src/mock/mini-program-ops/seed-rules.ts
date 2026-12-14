/**
 * 作业规则策略 Mock 种子 —— 课程类型、适用期型、可选课节与规则样例
 * 说明：一条规则 = 课程类型 + 适用期型（受课程类型约束）+ 单个课节作业
 */
import type {
  HomeworkRule,
  LessonTiming,
  PublishContentItem,
  RuleLesson
} from '@/types/mini-program-ops'

/** 课程类型 */
export const RULE_COURSE_TYPES: string[] = ['训练营', '实战掘金', '策略解盘', '量化掘金']

/**
 * 课程类型 → 可选适用期型（联动约束）
 * 训练营按开户/社群分期，其余课程类型走服务期/营销期
 */
export const RULE_TERM_TYPES_BY_COURSE: Record<string, string[]> = {
  训练营: ['开户期', '社群期'],
  实战掘金: ['服务期', '营销期'],
  策略解盘: ['服务期', '营销期'],
  量化掘金: ['服务期', '营销期']
}

/** 可选课节序号 */
export const RULE_LESSON_NOS: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]

/** 到达时间模式的可选偏移单位 */
export const RULE_TIMING_UNITS: string[] = ['minute', 'hour', 'day']

/** 暗号模式的可选有效期单位 */
export const RULE_KEYWORD_VALID_UNITS: string[] = ['hour', 'day']

/** 允许发布的作业类型：执行型 + 企微型 + 问卷型 */
export const RULE_ENABLED_KINDS: string[] = ['strategy', 'wecom', 'survey']

/** 软件执行型可选回测策略（匹配埋点） */
export const RULE_STRATEGY_OPTIONS: string[] = [
  '买卖方法回测',
  '市净率战法',
  '因子组合回测',
  '择时策略回测',
  '动量因子回测'
]

/** 默认可排除的客户标签 */
export const RULE_CUSTOMER_TAGS: string[] = [
  '高意向成交',
  '已成交客户',
  '黑名单',
  '勿扰',
  '体验期学员',
  '服务期学员'
]

/** 权限内可选适用部门树（业务 X 部） */
export const RULE_DEPT_TREE = [
  {
    id: 1,
    label: '业务一部',
    children: [
      { id: 11, label: '综合部' },
      {
        id: 12,
        label: '销售运营部',
        children: [
          { id: 121, label: '内容运营组' },
          { id: 122, label: '策略运营组' }
        ]
      }
    ]
  },
  {
    id: 4,
    label: '销售四部',
    children: [
      {
        id: 41,
        label: '销售四部三组',
        children: [
          { id: 411, label: '销售四部三组一小组' },
          { id: 413, label: '销售四部三组三小组' }
        ]
      }
    ]
  },
  {
    id: 2,
    label: '业务二部',
    children: [
      { id: 21, label: '业务二部一组' },
      { id: 22, label: '业务二部二组' }
    ]
  },
  {
    id: 3,
    label: '业务三部',
    children: [{ id: 31, label: '业务三部一组' }]
  }
]

/** 扁平化部门标签（校验用） */
export function flattenDeptLabels(
  nodes: { label: string; children?: { label: string; children?: unknown[] }[] }[]
): string[] {
  const labels: string[] = []
  nodes.forEach((node) => {
    labels.push(node.label)
    if (node.children?.length) {
      labels.push(...flattenDeptLabels(node.children as typeof nodes))
    }
  })
  return labels
}

/** @deprecated 兼容旧平铺选项 */
export const RULE_DEPT_OPTIONS: string[] = flattenDeptLabels(RULE_DEPT_TREE)

/** 默认有效期：课后 0 ~ 24 小时 */
export const RULE_VALID_FROM_DEFAULT = 0
export const RULE_VALID_TO_DEFAULT = 24

/**
 * 指定期次可选期次：课程类型 → 适用期型 → 期次列表
 * 指定期次候选池按「课程类型 + 适用期型」两级过滤
 */
export const RULE_TERM_OPTIONS: Record<string, Record<string, string[]>> = {
  训练营: {
    开户期: ['2026年第32期·新购训练营（开户期）', '2026年第30期·体验训练营（开户期）'],
    社群期: ['2026年第32期·新购训练营（社群期）', '2026年第31期·新购训练营（社群期）']
  },
  实战掘金: {
    服务期: ['2026年第31期·实战掘金（服务期）', '2026年第30期·实战掘金（服务期）'],
    营销期: ['2026年第29期·实战掘金（营销期）']
  },
  策略解盘: {
    服务期: ['2026年第27期·策略解盘（服务期）'],
    营销期: ['2026年第26期·策略解盘（营销期）']
  },
  量化掘金: {
    服务期: ['2026年第25期·量化掘金（服务期）'],
    营销期: ['2026年第24期·量化掘金（营销期）']
  }
}

/** 组装一条文本发布内容 */
export function makeTextContent(id: string, text: string, delaySeconds = 0): PublishContentItem {
  return { id, type: 'text', text, delaySeconds }
}

/** 默认发布时机：到达时间模式，课后 30 分钟 */
export const RULE_TIMING_DEFAULT: LessonTiming = {
  mode: 'schedule',
  anchor: 'after_lesson',
  offset: 30,
  unit: 'minute',
  keywords: [],
  replyLimit: 'unlimited',
  validAnchor: 'after_lesson',
  validFrom: RULE_VALID_FROM_DEFAULT,
  validTo: RULE_VALID_TO_DEFAULT,
  validUnit: 'hour'
}

/** 默认课节作业：新增规则时使用 */
export const RULE_LESSON_DEFAULT: RuleLesson = {
  lessonNo: 1,
  title: '',
  kind: 'strategy',
  strategyNames: [],
  timing: { ...RULE_TIMING_DEFAULT, keywords: [] },
  deadlineMode: 'after_lesson',
  deadlineDays: 3,
  collectKeywords: [],
  wecomText: '',
  contentFiles: [],
  publishContents: [makeTextContent('pc-default', '', 0)]
}

/** 规则样例 */
export const RULE_SEED: HomeworkRule[] = [
  {
    id: 1,
    name: '训练营·社群期第2课回测作业',
    courseType: '训练营',
    termType: '社群期',
    termScope: 'all',
    termNames: [],
    deptNames: ['业务一部', '销售运营部', '内容运营组'],
    excludeTags: ['黑名单', '勿扰'],
    rewardEnabled: true,
    passReturnThreshold: 200,
    rewardThreshold: 300,
    reviewMode: 'manual',
    rewardDispatchMode: 'manual',
    rewardDesc: '达标学员可领取《定制平台因子组合小妙招》',
    rewardFiles: [{ name: '定制平台因子组合小妙招.pdf', url: '' }],
    lesson: {
      lessonNo: 2,
      title: '第2课 · 买卖方法回测',
      kind: 'strategy',
      strategyNames: ['买卖方法回测', '择时策略回测'],
      timing: {
        mode: 'schedule',
        anchor: 'after_lesson',
        offset: 30,
        unit: 'minute',
        keywords: [],
        replyLimit: 'unlimited',
        validAnchor: 'after_lesson',
        validFrom: RULE_VALID_FROM_DEFAULT,
        validTo: RULE_VALID_TO_DEFAULT,
        validUnit: 'hour'
      },
      deadlineMode: 'after_lesson',
      deadlineDays: 3,
      wecomText: '第2课作业：用择时策略做一次买卖方法回测，回测完成后截图发我。',
      contentFiles: [],
      publishContents: [
        makeTextContent(
          'pc-1-1',
          '第2课作业：用择时策略做一次买卖方法回测，回测完成后截图发我。',
          0
        ),
        {
          id: 'pc-1-2',
          type: 'miniprogram',
          mpAppId: 'wxdemo1234567890ab',
          mpTitle: '策略擎',
          mpPath: '/pages/homework/index',
          mpDesc: '领取高端量化工具',
          mpCover: { name: 'homework-cover.png', url: '' },
          delaySeconds: 3
        }
      ]
    },
    status: 'enabled',
    remark: '课后半小时发布；暗号场景见规则2',
    createBy: '运营小王',
    createTime: '2026-09-02 10:20:00',
    updateTime: '2026-09-08 16:40:00'
  },
  {
    id: 2,
    name: '训练营·开户期第4课因子组合回测',
    courseType: '训练营',
    termType: '开户期',
    termScope: 'specified',
    termNames: ['2026年第32期·新购训练营（开户期）'],
    deptNames: ['业务一部', '综合部'],
    excludeTags: ['已成交客户'],
    rewardEnabled: true,
    passReturnThreshold: 150,
    rewardThreshold: 200,
    rewardDesc: '累计收益达标后发送指引文档',
    rewardFiles: [{ name: '因子组合回测操作指引.pdf', url: '' }],
    reviewMode: 'manual',
    rewardDispatchMode: 'manual',
    lesson: {
      lessonNo: 4,
      title: '第4课 · 因子组合回测',
      kind: 'strategy',
      strategyNames: ['因子组合回测'],
      timing: {
        mode: 'keyword',
        anchor: 'after_lesson',
        offset: 0,
        unit: 'hour',
        keywords: ['开始回测', '因子组合'],
        replyLimit: 'once',
        validAnchor: 'after_lesson',
        validFrom: 0,
        validTo: 24,
        validUnit: 'hour'
      },
      deadlineMode: 'after_publish',
      deadlineDays: 3,
      wecomText: '第4课作业：在定制平台搭建因子组合并回测，完成后把回测截图发我。',
      contentFiles: [{ name: '因子组合回测操作指引.pdf', url: '' }],
      publishContents: [
        makeTextContent(
          'pc-2-1',
          '第4课作业：在定制平台搭建因子组合并回测，完成后把回测截图发我。',
          0
        ),
        {
          id: 'pc-2-2',
          type: 'image',
          file: { name: '回测步骤示意.png', url: '' },
          delaySeconds: 5
        }
      ]
    },
    status: 'enabled',
    remark: '学员课后 24 小时内发暗号才下发；仅触发一次；32 期试点',
    createBy: '运营小王',
    createTime: '2026-09-03 09:10:00',
    updateTime: '2026-09-06 11:05:00'
  },
  {
    id: 3,
    name: '实战掘金·服务期第1课择时策略回测',
    courseType: '实战掘金',
    termType: '服务期',
    termScope: 'all',
    termNames: [],
    deptNames: ['业务三部', '业务三部一组'],
    excludeTags: [],
    rewardFiles: [],
    lesson: {
      lessonNo: 1,
      title: '第1课 · 择时策略回测',
      kind: 'strategy',
      strategyNames: ['择时策略回测', '动量因子回测'],
      timing: {
        mode: 'schedule',
        anchor: 'before_lesson',
        offset: 1,
        unit: 'day',
        atTime: '09:00',
        keywords: [],
        replyLimit: 'unlimited',
        validAnchor: 'after_lesson',
        validFrom: RULE_VALID_FROM_DEFAULT,
        validTo: RULE_VALID_TO_DEFAULT,
        validUnit: 'hour'
      },
      deadlineMode: 'after_lesson',
      deadlineDays: 2,
      wecomText: '第1课作业：用择时策略完成一次回测，回测区间与课上一致。',
      contentFiles: [],
      publishContents: [
        makeTextContent(
          'pc-3-1',
          '第1课作业：用择时策略完成一次回测，回测区间与课上一致。',
          0
        )
      ]
    },
    status: 'disabled',
    remark: '课表确认后再启用',
    createBy: '运营小李',
    createTime: '2026-09-05 15:30:00',
    updateTime: '2026-09-05 15:30:00'
  },
  {
    id: 4,
    name: '训练营·社群期第7课企微问答',
    courseType: '训练营',
    termType: '社群期',
    termScope: 'all',
    termNames: [],
    deptNames: ['业务一部', '销售运营部'],
    excludeTags: ['黑名单'],
    rewardEnabled: true,
    rewardDesc: '答对可领取市净率战法要点',
    rewardFiles: [{ name: '市净率战法要点.pdf', url: '' }],
    reviewMode: 'manual',
    rewardDispatchMode: 'manual',
    lesson: {
      lessonNo: 7,
      title: '第7课 · 市净率战法问答',
      kind: 'wecom',
      timing: {
        mode: 'schedule',
        anchor: 'after_lesson',
        offset: 10,
        unit: 'minute',
        keywords: [],
        replyLimit: 'unlimited',
        validAnchor: 'after_lesson',
        validFrom: RULE_VALID_FROM_DEFAULT,
        validTo: RULE_VALID_TO_DEFAULT,
        validUnit: 'hour'
      },
      deadlineMode: 'after_publish',
      deadlineDays: 2,
      collectKeywords: ['A', 'B'],
      correctAnswers: ['A'],
      wecomText: '市净率战法适合何种行情？请回复 A 或 B。',
      contentFiles: [],
      publishContents: [
        makeTextContent('pc-4-1', '市净率战法适合何种行情？请回复 A 或 B。', 0)
      ]
    },
    status: 'enabled',
    remark: '企微消息互动型：客户回复命中回收关键词即完成',
    createBy: '运营小王',
    createTime: '2026-09-08 10:00:00',
    updateTime: '2026-09-11 16:00:00'
  },
  {
    id: 8,
    name: '训练营·社群期第1课理念测评（火山）',
    courseType: '训练营',
    termType: '社群期',
    termScope: 'all',
    termNames: [],
    deptNames: ['业务一部', '销售运营部'],
    excludeTags: [],
    rewardFiles: [],
    reviewMode: 'manual',
    rewardDispatchMode: 'manual',
    lesson: {
      lessonNo: 1,
      title: '第1课 · 理念课学习测评（火山）',
      kind: 'survey',
      surveyChannel: 'volcano',
      externalSurveyId: 'V202609-IDEA-01',
      externalSurveyName: '理念课学习测评',
      timing: {
        mode: 'schedule',
        anchor: 'after_lesson',
        offset: 30,
        unit: 'minute',
        keywords: [],
        replyLimit: 'unlimited',
        validAnchor: 'after_lesson',
        validFrom: RULE_VALID_FROM_DEFAULT,
        validTo: RULE_VALID_TO_DEFAULT,
        validUnit: 'hour'
      },
      deadlineMode: 'after_lesson',
      deadlineDays: 3,
      wecomText: '请完成理念课学习测评（火山链接）。',
      contentFiles: [],
      publishContents: [
        makeTextContent(
          'pc-8-1',
          '第1课课后请打开链接完成学习测评，提交后顾问会结合您的回答做反馈。',
          0
        )
      ]
    },
    status: 'enabled',
    remark: '外渠问卷：无标答，CRM 仅回收与分析选项分布',
    createBy: '运营小王',
    createTime: '2026-09-02 15:00:00',
    updateTime: '2026-09-02 15:00:00'
  }
]
