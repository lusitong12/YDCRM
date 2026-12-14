/** 客户详情页（布局升级）聚合类型 */

import type { CustomerBrief } from '@/types/wecom-push'

export interface CustomerProfile extends CustomerBrief {
  tags: string[]
  industry: string
  intentLevel: string
  lastFollowTime: string
  createBy: string
  createTime: string
  updateBy: string
  updateTime: string
  companyName: string
  channel: string
  className: string
  address: string
  email: string
  scale: string
}

export interface CustomerContact {
  id: number
  name: string
  role: string
  phone: string
  isPrimary: boolean
}

export interface CustomerOpportunity {
  id: number
  name: string
  amount: number
  stage: string
  expectDate: string
  owner: string
}

export interface CustomerProduct {
  id: number
  productName: string
  category: string
  spec: string
  quantity: number
  unitPrice: number
  amount: number
}

export interface CustomerContract {
  id: number
  orderNo: string
  status: string
  amount: number
  signDate: string
  owner: string
}

export interface CustomerActivity {
  id: number
  time: string
  content: string
  actor: string
}

export interface CustomerDetailPage {
  profile: CustomerProfile
  contacts: CustomerContact[]
  opportunities: CustomerOpportunity[]
  products: CustomerProduct[]
  contracts: CustomerContract[]
  activities: CustomerActivity[]
}
