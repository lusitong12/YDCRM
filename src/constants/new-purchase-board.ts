/** 新购销售看板文案字典（页面与 Mock 共用） */

import type {
  InboundPeriodStatus,
  ReceiveStatus,
  WechatAddStatus
} from '@/types/new-purchase-board'

/** 接量状态文案 */
export const RECEIVE_STATUS_LABEL: Record<ReceiveStatus, string> = {
  receiving: '接量中',
  full: '已满量',
  paused: '暂停接量',
  not_started: '未开始'
}

/** 期次进线状态文案 */
export const INBOUND_PERIOD_STATUS_LABEL: Record<InboundPeriodStatus, string> = {
  pending: '未开始',
  ing: '进行中',
  ended: '进线结束'
}

/** 加微状态文案 */
export const WECHAT_STATUS_LABEL: Record<WechatAddStatus, string> = {
  added: '已加微',
  not_added: '未加微',
  deleted: '已删微'
}
