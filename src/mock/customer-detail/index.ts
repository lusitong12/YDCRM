/**
 * 客户详情页 Mock 聚合
 * 优先对齐「新工作台-客户池」客户，保证昵称/姓名与列表一致
 */

import type { CustomerDetailPage } from '@/types/customer-detail'
import { db } from '@/mock/sales-intent/store'
import { customers } from '@/mock/wecom-push/store'
import type { CustomerBrief } from '@/types/wecom-push'

function resolveBase(id: number): CustomerBrief {
  const pool = db.customerPoolList.find((c) => c.customerId === id)
  const wecom = customers.find((c) => c.id === id)
  if (pool) {
    return {
      id: pool.customerId,
      name: pool.customerName,
      customerNo: `C${10000 + pool.customerId}`,
      phones: [pool.mobile],
      wecomNickname: pool.wecomNickname || pool.customerNickname,
      salesId: 's1',
      salesName: pool.serviceSales,
      deptName: pool.deptName,
      isFriend: pool.friendStatus === 'added',
      addSource: pool.friendStatus === 'added' ? '企微推码/销售加微' : '',
      addTime: pool.friendStatus === 'added' ? '2026-08-10 14:20:00' : ''
    }
  }
  if (wecom) return wecom
  throw new Error('客户不存在')
}

export function getCustomerDetailPageMock(id: number): CustomerDetailPage {
  const cid = Number(id)
  const base = resolveBase(cid)
  const pool = db.customerPoolList.find((c) => c.customerId === cid)
  const isVip = cid === 1 || cid === 2

  const tags = [
    ...(base.isFriend ? ['已加微'] : ['待加微']),
    ...(pool?.intentTag ? [pool.intentTag] : []),
    ...(pool?.newPurchaseLevel ? [pool.newPurchaseLevel] : []),
    ...(isVip ? ['核心客户'] : [])
  ]

  return {
    profile: {
      ...base,
      companyName: isVip ? '杭州某某网络科技有限公司' : `${base.name}（个人客户）`,
      tags: Array.from(new Set(tags)),
      industry: isVip ? '互联网/教育' : '金融服务',
      intentLevel: pool?.intentTag || (isVip ? '意向A' : '意向C'),
      lastFollowTime: isVip ? '2026-08-12 16:40:00' : '2026-08-11 10:20:00',
      createBy: '系统同步',
      createTime: '2026-08-01 09:00:00',
      updateBy: base.salesName,
      updateTime: isVip ? '2026-08-12 16:40:00' : '2026-08-11 10:20:00',
      channel: base.addSource || '进线分配',
      className: pool?.className || (isVip ? '2026年第32期·量化新购' : '2026年第30期·体验营'),
      address: isVip ? '浙江省杭州市西湖区' : '上海市浦东新区',
      email: isVip ? 'vip@example.com' : 'user@example.com',
      scale: isVip ? '50-100人' : '个人'
    },
    contacts: isVip
      ? [
          { id: 1, name: base.name, role: '决策人', phone: base.phones[0] || '-', isPrimary: true },
          { id: 2, name: '周助理', role: '对接人', phone: '13700003333', isPrimary: false }
        ]
      : [{ id: 1, name: base.name, role: '本人', phone: base.phones[0] || '-', isPrimary: true }],
    opportunities: isVip
      ? [
          {
            id: 1,
            name: '量化进阶升期',
            amount: 19800,
            stage: '方案沟通',
            expectDate: '2026-08-20',
            owner: base.salesName
          },
          {
            id: 2,
            name: '六星服务年卡',
            amount: 36800,
            stage: '意向确认',
            expectDate: '2026-09-05',
            owner: base.salesName
          }
        ]
      : [],
    products: isVip
      ? [
          {
            id: 1,
            productName: '量化新购体验营',
            category: '课程',
            spec: '32期',
            quantity: 1,
            unitPrice: 0,
            amount: 0
          },
          {
            id: 2,
            productName: '进阶陪伴服务',
            category: '服务',
            spec: '季度',
            quantity: 1,
            unitPrice: 19800,
            amount: 19800
          }
        ]
      : [],
    contracts: isVip
      ? [
          {
            id: 1,
            orderNo: 'ORD20260810001',
            status: '已开通',
            amount: 19800,
            signDate: '2026-08-10',
            owner: base.salesName
          }
        ]
      : [],
    activities: [
      {
        id: 1,
        time: '2026-08-12 16:40:00',
        content: pool?.customerAnalysis || '电话跟进：客户确认本周内决策',
        actor: base.salesName
      },
      {
        id: 2,
        time: base.addTime || '2026-08-10 14:20:00',
        content: base.isFriend ? '企微好友关系建立' : '待完成一键加微',
        actor: base.salesName
      },
      {
        id: 3,
        time: '2026-08-01 09:00:00',
        content: '客户进线入库',
        actor: '系统'
      }
    ]
  }
}
