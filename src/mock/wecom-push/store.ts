/** 推企微码 Mock 共享状态（可变） */
import type {
  CsPollingPlan,
  CustomerBrief,
  IntervalConfig,
  OneClickAddRecord,
  PushBatchStat,
  PushTaskDetail,
  SalesWecomAccount,
  UpgradeReassignRule,
  WecomPushStrategy
} from '@/types/wecom-push'
import { defaultQrTemplate } from '@/types/wecom-push'

export function nowStr() {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

export function paginate<T>(list: T[], page = 1, pageSize = 20) {
  const start = (page - 1) * pageSize
  return { list: list.slice(start, start + pageSize), total: list.length }
}

export let nextStrategyId = 5
export let nextBatchId = 3
export let nextRuleId = 3
export let nextCsId = 3
export let nextRecordId = 3
export let intervalConfig: IntervalConfig = { minSeconds: 25, maxSeconds: 30 }

export let strategies: WecomPushStrategy[] = [
  {
    id: 1,
    name: '新购再转默认推码',
    status: 'enabled',
    ruleType: 'repurchase_preassign',
    triggerMode: 'preassign_upload',
    plans: [
      {
        id: 'p1',
        timeType: 'after_trigger',
        afterMinutes: 0,
        content: '您好，已为您分配新的专属服务顾问，长按识别二维码添加～'
      }
    ],
    qrTemplate: defaultQrTemplate(),
    remark: '预分配名单上传后触发',
    referenced: true,
    createTime: '2026-07-01 10:00:00',
    updateBy: '鲁思彤',
    updateTime: '2026-07-20 11:00:00'
  },
  {
    id: 2,
    name: '升级再分配销售推码',
    status: 'enabled',
    ruleType: 'upgrade_sales',
    triggerMode: 'on_assign',
    plans: [
      {
        id: 'p2',
        timeType: 'after_trigger',
        afterMinutes: 0,
        content:
          '尊敬的VIP客户：感谢您对源达的信任，现已为您配置高级专属服务顾问。您可通过微信添加下方二维码。'
      },
      {
        id: 'p2b',
        timeType: 'after_trigger',
        afterMinutes: 120,
        content: '温馨提醒：请尽快添加专属顾问，以便为您提供一对一服务。'
      }
    ],
    qrTemplate: defaultQrTemplate(),
    remark: '',
    referenced: true,
    createTime: '2026-07-10 09:00:00',
    updateBy: '运营A',
    updateTime: '2026-07-28 15:20:00'
  },
  {
    id: 3,
    name: '自动分配客服推码',
    status: 'enabled',
    ruleType: 'auto_cs',
    triggerMode: 'on_assign',
    plans: [
      {
        id: 'p3',
        timeType: 'after_trigger',
        afterMinutes: 0,
        content: '您好，已为您分配新的专属服务人员，长按识别如下二维码获得新专属服务入口～'
      }
    ],
    qrTemplate: defaultQrTemplate(),
    remark: '',
    referenced: false,
    createTime: '2026-07-12 09:00:00',
    updateBy: '运营A',
    updateTime: '2026-07-28 16:00:00'
  },
  {
    id: 4,
    name: '手动分配销售推码',
    status: 'enabled',
    ruleType: 'manual_sales',
    triggerMode: 'on_assign',
    plans: [
      {
        id: 'p4',
        timeType: 'after_trigger',
        afterMinutes: 0,
        content: '您好，已为您分配新的专属服务顾问，负责后续一对一服务对接。'
      }
    ],
    qrTemplate: defaultQrTemplate(),
    remark: '全局仅允许一个启用',
    referenced: false,
    createTime: '2026-07-15 09:00:00',
    updateBy: '运营A',
    updateTime: '2026-07-29 10:00:00'
  }
]

export let batches: PushBatchStat[] = [
  {
    id: 1,
    triggerTime: '2026-08-11 09:00:00',
    ruleType: 'repurchase_preassign',
    strategyName: '新购再转默认推码',
    assignRuleName: '再转规则-华东',
    pushTotal: 120,
    taskTotal: 110,
    sentTotal: 100,
    successCount: 88,
    failCount: 12,
    notFriendCount: 5,
    notLoginCount: 4,
    receiverErrorCount: 2,
    otherFailCount: 1
  },
  {
    id: 2,
    triggerTime: '2026-08-12 10:30:00',
    ruleType: 'upgrade_sales',
    strategyName: '升级再分配销售推码',
    assignRuleName: '三星升级销售分配',
    pushTotal: 50,
    taskTotal: 48,
    sentTotal: 40,
    successCount: 36,
    failCount: 4,
    notFriendCount: 2,
    notLoginCount: 1,
    receiverErrorCount: 1,
    otherFailCount: 0
  }
]

export let details: PushTaskDetail[] = Array.from({ length: 12 }).map((_, i) => ({
  id: i + 1,
  batchId: i < 8 ? 1 : 2,
  taskNo: (i % 8) + 1,
  triggerTime: i < 8 ? '2026-08-11 09:00:00' : '2026-08-12 10:30:00',
  customerNo: `C${10001 + i}`,
  receiverCrmId: `R${200 + i}`,
  senderCorpName: '源达1',
  senderCorpId: 'corp_1',
  senderWecomId: `sw_${100 + i}`,
  receiverCorpName: i % 3 === 0 ? '源达4' : '源达1',
  receiverCorpId: i % 3 === 0 ? 'corp_4' : 'corp_1',
  receiverWecomId: `rw_${300 + i}`,
  sendStatus: (['success', 'failed', 'pending'] as const)[i % 3],
  failReason:
    i % 3 === 1
      ? (['not_friend', 'not_login', 'receiver_id_error'] as const)[Math.floor(i / 3) % 3]
      : '',
  createTime: '2026-08-11 09:01:00',
  sendTime: i % 3 === 2 ? '' : '2026-08-11 09:05:00'
}))

export let upgradeRules: UpgradeReassignRule[] = [
  {
    id: 1,
    name: '三星升级销售分配',
    productName: '三星',
    status: 'enabled',
    pushStrategyId: 2,
    pushStrategyName: '升级再分配销售推码',
    updateBy: '运营A',
    updateTime: '2026-08-01 12:00:00'
  },
  {
    id: 2,
    name: '六星客服分配（旧）',
    productName: '六星',
    status: 'disabled',
    updateBy: '运营B',
    updateTime: '2026-07-15 10:00:00'
  }
]

export let csPlans: CsPollingPlan[] = [
  {
    id: 1,
    name: '六星客服轮询A',
    status: 'enabled',
    updateBy: '运营A',
    updateTime: '2026-08-05 09:00:00'
  }
]

export let customers: CustomerBrief[] = [
  {
    id: 1,
    name: '张客户',
    customerNo: 'C10001',
    phones: ['13800001111'],
    wecomNickname: '张三丰',
    salesId: 's1',
    salesName: '李销售',
    deptName: '华东一部',
    isFriend: false,
    addSource: '',
    addTime: ''
  },
  {
    id: 2,
    name: '王客户',
    customerNo: 'C10002',
    phones: ['13900002222', '13700003333'],
    wecomNickname: '王哥',
    salesId: 's1',
    salesName: '李销售',
    deptName: '华东一部',
    isFriend: true,
    addSource: '升级再分配（企微推码）',
    addTime: '2026-08-10 14:20:00'
  }
]

export let oneClickRecords: OneClickAddRecord[] = [
  {
    id: 1,
    customerId: 2,
    deptName: '华东一部',
    employeeName: '李销售',
    corpName: '源达1',
    wecomAccount: 'wx_li_01',
    customerAccount: '13900002222',
    wecomNickname: '王哥',
    verifyMsg: '您好，我是您的专属顾问',
    channel: '一键加微',
    sendTime: '2026-08-09 11:00:00'
  }
]

export let salesAccounts: SalesWecomAccount[] = [
  { id: 'a1', salesId: 's1', label: '源达1-wx_li_01（ID:1001）', todayCount: 50, loggedIn: true },
  { id: 'a2', salesId: 's1', label: '源达4-wx_li_04（ID:1004）', todayCount: 12, loggedIn: true },
  { id: 'a3', salesId: 's2', label: '源达1-wx_wang_01（ID:2001）', todayCount: 80, loggedIn: false }
]

export function allocStrategyId() {
  return nextStrategyId++
}
export function allocRuleId() {
  return nextRuleId++
}
export function allocCsId() {
  return nextCsId++
}
export function allocRecordId() {
  return nextRecordId++
}
export function setIntervalConfig(v: IntervalConfig) {
  intervalConfig.minSeconds = v.minSeconds
  intervalConfig.maxSeconds = v.maxSeconds
}
export function replaceStrategies(list: WecomPushStrategy[]) {
  strategies.length = 0
  strategies.push(...list)
}
