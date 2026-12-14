/** 行为自动标签：字典与客户侧标签 */

export type BehaviorTagCategory = 'bubble' | 'group' | 'booking' | 'watch'

export interface BehaviorTagDictItem {
  id: string
  name: string
  category: BehaviorTagCategory
  /** 同组互斥；无则独立 */
  mutexGroup?: string
}

export interface CustomerBehaviorTagItem {
  tagName: string
  category: BehaviorTagCategory
  className?: string
  enterClassTime?: string
}

export const BEHAVIOR_TAG_CATEGORY_LABEL: Record<BehaviorTagCategory, string> = {
  bubble: '冒泡类',
  group: '入群类',
  booking: '约课',
  watch: '上课'
}

/** 标签字典（固定，与采签 PRD 对齐） */
export const BEHAVIOR_TAG_DICT: BehaviorTagDictItem[] = [
  { id: 'bubble_today_yes', name: '今日冒泡', category: 'bubble', mutexGroup: 'bubble_today' },
  { id: 'bubble_today_no', name: '今日未冒泡', category: 'bubble', mutexGroup: 'bubble_today' },
  { id: 'bubble_today_cont', name: '今日持续冒泡', category: 'bubble' },
  { id: 'bubble_2d', name: '2日内持续冒泡', category: 'bubble', mutexGroup: 'bubble_days' },
  { id: 'bubble_3d', name: '3日内持续冒泡', category: 'bubble', mutexGroup: 'bubble_days' },
  { id: 'bubble_7d', name: '7日内持续冒泡', category: 'bubble', mutexGroup: 'bubble_days' },
  { id: 'group_yes', name: '已入群', category: 'group', mutexGroup: 'group_status' },
  { id: 'group_no', name: '未入群', category: 'group', mutexGroup: 'group_status' },
  { id: 'book_1', name: '约第一节', category: 'booking', mutexGroup: 'booking_lesson' },
  { id: 'book_2', name: '约第二节', category: 'booking', mutexGroup: 'booking_lesson' },
  { id: 'book_3', name: '约第三节', category: 'booking', mutexGroup: 'booking_lesson' },
  { id: 'book_4', name: '约第四节', category: 'booking', mutexGroup: 'booking_lesson' },
  { id: 'book_5', name: '约第五节', category: 'booking', mutexGroup: 'booking_lesson' },
  { id: 'live_not', name: '未正在看直播', category: 'watch' },
  { id: 'live_1_lt30', name: '直第一节30分钟以下', category: 'watch', mutexGroup: 'live_1' },
  { id: 'live_1_3050', name: '直第一节30-50分钟', category: 'watch', mutexGroup: 'live_1' },
  { id: 'live_1_gt50', name: '直第一节50分钟以上', category: 'watch', mutexGroup: 'live_1' },
  { id: 'live_2_lt30', name: '直第二节30分钟以下', category: 'watch', mutexGroup: 'live_2' },
  { id: 'live_2_3050', name: '直第二节30-50分钟', category: 'watch', mutexGroup: 'live_2' },
  { id: 'live_2_gt50', name: '直第二节50分钟以上', category: 'watch', mutexGroup: 'live_2' },
  { id: 'live_3_lt30', name: '直第三节30分钟以下', category: 'watch', mutexGroup: 'live_3' },
  { id: 'live_3_3050', name: '直第三节30-50分钟', category: 'watch', mutexGroup: 'live_3' },
  { id: 'live_3_gt50', name: '直第三节50分钟以上', category: 'watch', mutexGroup: 'live_3' },
  { id: 'live_4_lt30', name: '直第四节30分钟以下', category: 'watch', mutexGroup: 'live_4' },
  { id: 'live_4_3050', name: '直第四节30-50分钟', category: 'watch', mutexGroup: 'live_4' },
  { id: 'live_4_gt50', name: '直第四节50分钟以上', category: 'watch', mutexGroup: 'live_4' },
  { id: 'live_5_lt30', name: '直第五节30分钟以下', category: 'watch', mutexGroup: 'live_5' },
  { id: 'live_5_3050', name: '直第五节30-50分钟', category: 'watch', mutexGroup: 'live_5' },
  { id: 'live_5_gt50', name: '直第五节50分钟以上', category: 'watch', mutexGroup: 'live_5' },
  { id: 'vod_1_lt30', name: '录第一节30分钟以下', category: 'watch', mutexGroup: 'vod_1' },
  { id: 'vod_1_3050', name: '录第一节30-50分钟', category: 'watch', mutexGroup: 'vod_1' },
  { id: 'vod_1_gt50', name: '录第一节50分钟以上', category: 'watch', mutexGroup: 'vod_1' },
  { id: 'vod_2_lt30', name: '录第二节30分钟以下', category: 'watch', mutexGroup: 'vod_2' },
  { id: 'vod_2_3050', name: '录第二节30-50分钟', category: 'watch', mutexGroup: 'vod_2' },
  { id: 'vod_2_gt50', name: '录第二节50分钟以上', category: 'watch', mutexGroup: 'vod_2' },
  { id: 'vod_3_lt30', name: '录第三节30分钟以下', category: 'watch', mutexGroup: 'vod_3' },
  { id: 'vod_3_3050', name: '录第三节30-50分钟', category: 'watch', mutexGroup: 'vod_3' },
  { id: 'vod_3_gt50', name: '录第三节50分钟以上', category: 'watch', mutexGroup: 'vod_3' },
  { id: 'vod_4_lt30', name: '录第四节30分钟以下', category: 'watch', mutexGroup: 'vod_4' },
  { id: 'vod_4_3050', name: '录第四节30-50分钟', category: 'watch', mutexGroup: 'vod_4' },
  { id: 'vod_4_gt50', name: '录第四节50分钟以上', category: 'watch', mutexGroup: 'vod_4' },
  { id: 'vod_5_lt30', name: '录第五节30分钟以下', category: 'watch', mutexGroup: 'vod_5' },
  { id: 'vod_5_3050', name: '录第五节30-50分钟', category: 'watch', mutexGroup: 'vod_5' },
  { id: 'vod_5_gt50', name: '录第五节50分钟以上', category: 'watch', mutexGroup: 'vod_5' }
]
