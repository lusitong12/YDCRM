import type { CustomerPoolItem, PoolTab } from '@/types/sales-intent'

/** 企微好友关系（有效）上的业务人员 */
export interface WecomFriendStaff {
  staffId: string
  staffName: string
  deptPath: string
  addTime: string
  /** 是否为当前登录销售 */
  isSelf?: boolean
}

export interface WecomFriendsPoolItem extends CustomerPoolItem {
  /** 该客户全部有效企微好友（含同事） */
  wecomFriends: WecomFriendStaff[]
  /** 非 CRM 归属人，仅企微好友关系 */
  nonOwned?: boolean
  /** 最近企微互动时间（Mock 排序用） */
  lastWecomInteractAt: string
}

export interface WecomFriendsPoolQuery {
  page?: number
  pageSize?: number
  tab?: PoolTab
  keyword?: string
  className?: string
  sopName?: string
  deptName?: string
  employeeName?: string
  intentTag?: string
  friendStatus?: string
  newPurchaseLevel?: string
  bubbleCountMin?: number
  ordered?: string
  openedAccount?: string
}
