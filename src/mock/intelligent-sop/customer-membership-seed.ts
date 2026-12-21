import type { CustomerTermMembership } from '@/utils/intelligent-sop-customer-ownership'

/**
 * Mock：客户进班记录（客户 ↔ 期次）。
 *
 * 原型用途：支撑「客户唯一归属判定」这一条核心规则，
 * 让计划详情页的「生成时归属期次」由真实归属推导，而不是写死文本。
 *
 * 覆盖三类典型场景（对应文档 2.5.3 客户唯一归属判定）：
 *   1. 单期次客户：只有一条进班记录 → 归属该期次，生成时按该期次锁定名单；
 *   2. 中途进新期次：旧期次 + 新期次各一条，新期次进班时间更晚且未结束 → 归新期次；
 *      旧期次已生成的任务不受影响，按生成时的名单正常发完；
 *   3. 无任何进班记录 → 归属为空，五关判定②不通过，不生成任务。
 *
 * 期次 id 需与 intelligent-sop-term-calendar 的 TERM_SCHEDULE_BASE 对齐，
 * 否则归属期次无法判定在期/完期状态。
 */
export const CUSTOMER_MEMBERSHIP_SEED: CustomerTermMembership[] = [
  // ——— 场景 1：单期次客户（归属 term-32-soc，在期）———
  { customerId: 'C10086401', termId: 'term-32-soc', joinTime: '2026-12-05 09:12:00' },
  { customerId: 'C10086402', termId: 'term-32-soc', joinTime: '2026-12-05 09:15:00' },
  { customerId: 'C10086403', termId: 'term-32-soc', joinTime: '2026-12-05 09:20:00' },

  // ——— 场景 2：中途进新期次（历史期次 term-31-soc + 新期次 term-32-soc，取进班最晚者）———
  { customerId: 'C10086301', termId: 'term-31-soc', joinTime: '2026-11-28 10:00:00' },
  { customerId: 'C10086301', termId: 'term-32-soc', joinTime: '2026-12-05 08:30:00' },

  { customerId: 'C10086302', termId: 'term-31-soc', joinTime: '2026-11-28 10:20:00' },
  { customerId: 'C10086302', termId: 'term-32-soc', joinTime: '2026-12-05 08:35:00' },

  // ——— 场景 3：仅有一条历史期次记录（归属该期次）———
  { customerId: 'C10086501', termId: 'term-31-soc', joinTime: '2026-11-28 11:00:00' },

  // ——— 计划详情待发送样例（run-3 / plan-demo-1 → term-32-soc）———
  // C10086101 留在 term-32-soc → 生成时归属期次锁定为该期
  { customerId: 'C10086101', termId: 'term-32-soc', joinTime: '2026-12-05 07:40:00' },
  // C10086102 后来进了 term-12-up（进班时间更晚且在期）→ 已生成的任务照常发出
  { customerId: 'C10086102', termId: 'term-31-soc', joinTime: '2026-11-29 09:00:00' },
  { customerId: 'C10086102', termId: 'term-12-up', joinTime: '2026-12-05 09:50:00' },
  // C10086103 不在此表中（无任何进班记录）→ 五关判定②不通过，不生成任务

  // ——— 计划详情待发送样例（run-mk-reviewed-wait / plan-demo-2 → term-32-open）———
  // 这两位都在 term-32-open 内 → 生成时归属期次锁定为该期
  { customerId: 'C10086201', termId: 'term-32-open', joinTime: '2026-12-01 10:00:00' },
  { customerId: 'C10086202', termId: 'term-32-open', joinTime: '2026-12-01 10:05:00' },

  // ——— 库存 SOP 场景：只停留在历史已完期期次（term-30-soc / term-29-open）———
  // 这些客户没有更晚的进班记录，最近一次进班落在已完期期次 → 归「库存 SOP」
  { customerId: 'C10086601', termId: 'term-30-soc', joinTime: '2026-11-10 09:30:00' },
  { customerId: 'C10086602', termId: 'term-30-soc', joinTime: '2026-11-10 09:45:00' },
  { customerId: 'C10086603', termId: 'term-29-open', joinTime: '2026-11-02 10:10:00' },
  { customerId: 'C10086604', termId: 'term-29-open', joinTime: '2026-11-02 10:25:00' },
  // 先在第 29 期（已完期），后又进了第 30 期（同样已完期）→ 取最近一次，仍归库存
  { customerId: 'C10086605', termId: 'term-29-open', joinTime: '2026-11-02 11:00:00' },
  { customerId: 'C10086605', termId: 'term-30-soc', joinTime: '2026-11-10 10:00:00' },
  // 历史已完期 + 当前在期各一条 → 取进班最晚的在期期次，归「在期 SOP」而非库存
  { customerId: 'C10086606', termId: 'term-30-soc', joinTime: '2026-11-10 10:30:00' },
  { customerId: 'C10086606', termId: 'term-32-soc', joinTime: '2026-12-05 08:50:00' }
]

/** 按客户 id 取该客户的全部进班记录 */
export function listMembershipsByCustomer(customerId: string): CustomerTermMembership[] {
  return CUSTOMER_MEMBERSHIP_SEED.filter((m) => m.customerId === customerId)
}
