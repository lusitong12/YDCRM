/**
 * 电销资源 Mock 元数据（部门树与下拉选项）
 */

import type { TeleDeptNode, TeleOption } from '@/types/tele-resource'

export const deptTree: TeleDeptNode[] = [
  {
    id: 1,
    label: '源达股份',
    children: [
      {
        id: 10,
        label: '销售中心',
        children: [
          { id: 101, label: '新购一部' },
          { id: 102, label: '新购一部·一组' },
          { id: 103, label: '新购二部' },
          { id: 104, label: '新购三部' },
          { id: 105, label: '高客一部' }
        ]
      },
      {
        id: 20,
        label: '升级服务中心',
        children: [
          { id: 201, label: '升级一部' },
          { id: 202, label: '升级二部' },
          { id: 203, label: '升级三部' },
          { id: 204, label: '高客服务组' },
          { id: 205, label: '客服中心' }
        ]
      }
    ]
  }
]

export const productOptions: TeleOption[] = [
  { label: '实战掘金训练营', value: '实战掘金训练营' },
  { label: '策略解盘旗舰班', value: '策略解盘旗舰班' },
  { label: '量化掘金特训营', value: '量化掘金特训营' },
  { label: '六星投顾服务包', value: '六星投顾服务包' },
  { label: '短线突击特训', value: '短线突击特训' },
  { label: '波段猎手训练营', value: '波段猎手训练营' },
  { label: '期权实战班', value: '期权实战班' },
  { label: '价值投资长训营', value: '价值投资长训营' },
  { label: '龙头战法特训', value: '龙头战法特训' },
  { label: '复盘精进班', value: '复盘精进班' }
]

export const versionOptions: TeleOption[] = [
  { label: '体验版', value: '体验版' },
  { label: '基础版', value: '基础版' },
  { label: '标准版', value: '标准版' },
  { label: '进阶版', value: '进阶版' },
  { label: '旗舰版', value: '旗舰版' },
  { label: '尊享版', value: '尊享版' }
]

export const servicePeriodOptions: TeleOption[] = [
  { label: '2026年第25期', value: '2026年第25期' },
  { label: '2026年第26期', value: '2026年第26期' },
  { label: '2026年第27期', value: '2026年第27期' },
  { label: '2026年第28期', value: '2026年第28期' },
  { label: '2026年第29期', value: '2026年第29期' },
  { label: '2026年第30期', value: '2026年第30期' },
  { label: '2026年第31期', value: '2026年第31期' },
  { label: '2026年第32期', value: '2026年第32期' },
  { label: '2026年第33期', value: '2026年第33期' },
  { label: '2026年第34期', value: '2026年第34期' }
]

export const wecomUpgradeStrategies: TeleOption[] = [
  { label: '升级再分配-标准推码', value: 11 },
  { label: '升级再分配-旗舰推码', value: 12 },
  { label: '升级再分配-量化推码', value: 13 },
  { label: '高客加微引导A', value: 14 },
  { label: '体验课加微策略', value: 15 }
]

export const wecomCsStrategies: TeleOption[] = [
  { label: '自动分配客服推码', value: 21 },
  { label: '旗舰客服加微策略', value: 22 },
  { label: '高客客服加微策略', value: 23 },
  { label: '体验课客服推码', value: 24 }
]

export const productLineOptions: TeleOption[] = [
  { label: '升级产品线', value: '升级产品线' },
  { label: '旗舰升级线', value: '旗舰升级线' },
  { label: '量化产品线', value: '量化产品线' },
  { label: '高客产品线', value: '高客产品线' },
  { label: '体验转化线', value: '体验转化线' },
  { label: '衍生品产品线', value: '衍生品产品线' }
]

export const pollingTableOptions: TeleOption[] = [
  { label: '六星客服轮询表A', value: '六星客服轮询表A' },
  { label: '六星客服轮询表B', value: '六星客服轮询表B' },
  { label: '旗舰客服轮询表', value: '旗舰客服轮询表' },
  { label: '量化客服轮询表', value: '量化客服轮询表' },
  { label: '高客专属轮询表', value: '高客专属轮询表' },
  { label: '体验课客服轮询', value: '体验课客服轮询' },
  { label: '衍生品客服轮询', value: '衍生品客服轮询' }
]

export const preferStrategyOptions: TeleOption[] = [
  { label: '负载均衡择优', value: '负载均衡择优' },
  { label: '技能优先排队', value: '技能优先排队' },
  { label: '轮询顺序固定', value: '轮询顺序固定' },
  { label: 'VIP优先', value: 'VIP优先' }
]

export const coordinatorOptions: TeleOption[] = [
  { label: '客服一组-张敏', value: '客服一组-张敏' },
  { label: '客服二组-李娜', value: '客服二组-李娜' },
  { label: '客服三组-周杰', value: '客服三组-周杰' },
  { label: '高客协调-何静', value: '高客协调-何静' }
]

