/**
 * 销售意向 Mock 可变数据存储
 */

import type {
  ClassManageItem,
  CourseTypeItem,
  CustomerPoolItem,
  FieldEngineItem,
  IntentLayerItem,
  SopItem,
  StageItem,
  UpgradeWechatStatRow
} from '@/types/sales-intent'

export const bizDeptOptions = [
  { id: 'd1', name: '营销服务中心' },
  { id: 'd2', name: '营销服务中心-销售服务部' },
  { id: 'd3', name: '营销服务中心-销售服务部-销售一部' },
  { id: 'd4', name: '客服中心-客服一组' }
]

export const employeeOptions = [
  { id: 'e1', name: '张销售' },
  { id: 'e2', name: '李销售' },
  { id: 'e3', name: '王客服' }
]

export const db: {
  courseTypeList: CourseTypeItem[]
  classList: ClassManageItem[]
  sopList: SopItem[]
  stageList: StageItem[]
  intentLayerList: IntentLayerItem[]
  fieldEngineList: FieldEngineItem[]
  customerPoolList: CustomerPoolItem[]
  wechatStatRows: UpgradeWechatStatRow[]
} = {
  courseTypeList: [
    { id: 1, name: '训练营（新购）', classDays: 7, updateTime: '2026-08-01 10:00:00' },
    { id: 2, name: '实战掘金（升级）', classDays: 14, updateTime: '2026-08-01 10:00:00' },
    { id: 3, name: '策略解盘（升级）', classDays: 10, updateTime: '2026-08-01 10:00:00' },
    { id: 4, name: '量化掘金（升级）', classDays: 21, updateTime: '2026-08-01 10:00:00' }
  ],

  classList: [
    {
      id: 1,
      name: '量化三星2班（升级）',
      courseType: '量化掘金（升级）',
      courseTypeId: 4,
      enrollStartTime: '2026-07-01',
      startTime: '2026-07-10',
      endTime: '2026-08-20',
      createTime: '2026-06-28 09:00:00'
    },
    {
      id: 2,
      name: '六星服务A班（升级）',
      courseType: '实战掘金（升级）',
      courseTypeId: 2,
      enrollStartTime: '2026-07-05',
      startTime: '2026-07-15',
      endTime: '2026-08-25',
      createTime: '2026-07-01 11:20:00'
    },
    {
      id: 3,
      name: '新购体验5班',
      courseType: '训练营（新购）',
      courseTypeId: 1,
      enrollStartTime: '2026-08-01',
      startTime: '2026-08-05',
      endTime: '2026-08-18',
      createTime: '2026-07-20 15:00:00'
    }
  ],

  sopList: [
    {
      id: 1,
      name: '升级营销SOP',
      description: '升级期次销售跟进SOP',
      type: '班服SOP',
      courseType: '实战掘金',
      deptIds: ['d2'],
      deptNames: ['营销服务中心-销售服务部'],
      status: 'enabled',
      createTime: '2026-07-10 10:00:00',
      hasLeadData: true,
      referencedByStage: true
    },
    {
      id: 2,
      name: '新购训练营SOP',
      description: '新购训练营跟进',
      type: '班服SOP',
      courseType: '训练营',
      deptIds: ['d3'],
      deptNames: ['营销服务中心-销售服务部-销售一部'],
      status: 'enabled',
      createTime: '2026-07-12 14:00:00',
      hasLeadData: false,
      referencedByStage: false
    }
  ],

  stageList: [
    {
      id: 1,
      name: '理念期',
      sopId: 1,
      sopName: '升级营销SOP',
      courseType: '实战掘金（升级）',
      startRule: '售卖起始时间（实际）-此刻',
      endRule: '理念期第1节课-后0天 23:45',
      startConfig: { anchor: '售卖起始时间（实际）', mode: 'now' },
      endConfig: { anchor: '理念期第1节课', mode: 'after', days: 0, time: '23:45' },
      createTime: '2026-07-11 09:00:00',
      hasIntentLayer: true
    },
    {
      id: 2,
      name: '售卖期',
      sopId: 1,
      sopName: '升级营销SOP',
      courseType: '实战掘金（升级）',
      startRule: '售卖期第1节课-此刻',
      endRule: '售卖期最后1节课-此刻',
      startConfig: { anchor: '售卖期第1节课', mode: 'now' },
      endConfig: { anchor: '售卖期最后1节课', mode: 'now' },
      createTime: '2026-07-11 09:30:00',
      hasIntentLayer: false
    }
  ],

  intentLayerList: [
    {
      id: 1,
      sort: 0,
      tagName: '超S+',
      sopId: 1,
      sopName: '升级营销SOP',
      stageId: 1,
      stageName: '理念期',
      color: '#9EEDE4',
      remark: '超S+高意向',
      status: 'enabled',
      conditions: {
        openedAccount: 'yes',
        bubbleCountOp: 'gte',
        bubbleCount: 5,
        continuousBubbleDays: undefined,
        watchedPreview: 'yes',
        installedBlueDisk: '',
        claimedIndicator: '',
        ordered: '',
        day1WatchMin: 30,
        fundAmountOp: 'gte',
        fundAmountLevel: '10-50万'
      },
      conditionsSummary: '开户=是；累计冒泡≥5；看先导=是；第1天看课≥30min；资金量≥10-50万',
      createTime: '2026-07-12 10:00:00'
    },
    {
      id: 2,
      sort: 1,
      tagName: 'A1',
      sopId: 1,
      sopName: '升级营销SOP',
      stageId: 1,
      stageName: '理念期',
      color: '#9EEDE4',
      remark: 'A1跟进',
      status: 'enabled',
      conditions: {
        openedAccount: '',
        bubbleCountOp: 'gte',
        bubbleCount: 2,
        continuousBubbleDays: undefined,
        watchedPreview: '',
        installedBlueDisk: '',
        claimedIndicator: 'yes',
        ordered: '',
        day1WatchMin: undefined,
        fundAmountOp: '',
        fundAmountLevel: undefined
      },
      conditionsSummary: '累计冒泡≥2；领指标=是',
      createTime: '2026-07-12 10:10:00'
    },
    {
      id: 3,
      sort: 2,
      tagName: 'C',
      sopId: 2,
      sopName: '新购训练营SOP',
      stageId: undefined,
      stageName: '',
      color: '#9EEDE4',
      remark: '观望客户',
      status: 'disabled',
      conditions: {
        openedAccount: 'no',
        bubbleCountOp: '',
        bubbleCount: undefined,
        continuousBubbleDays: undefined,
        watchedPreview: '',
        installedBlueDisk: '',
        claimedIndicator: '',
        ordered: '',
        day1WatchMin: undefined,
        fundAmountOp: '',
        fundAmountLevel: undefined
      },
      conditionsSummary: '开户=否',
      createTime: '2026-07-13 11:00:00'
    }
  ],

  fieldEngineList: [
    { id: 1, fieldName: '客户昵称', apiName: 'customerNickname', showInList: true, showInQuery: true, sort: 1, fixed: true },
    { id: 2, fieldName: '企微昵称', apiName: 'wecomNickname', showInList: false, showInQuery: false, sort: 2 },
    { id: 3, fieldName: '姓名', apiName: 'customerName', showInList: true, showInQuery: true, sort: 3 },
    { id: 4, fieldName: '手机号', apiName: 'mobile', showInList: true, showInQuery: false, sort: 4 },
    { id: 5, fieldName: '行为标签', apiName: 'clueTags', showInList: true, showInQuery: false, sort: 5 },
    { id: 6, fieldName: '期次名称', apiName: 'className', showInList: true, showInQuery: true, sort: 6 },
    { id: 7, fieldName: '客户分级', apiName: 'customerGrade', showInList: true, showInQuery: false, sort: 7 },
    { id: 19, fieldName: '新购等级', apiName: 'newPurchaseLevel', showInList: false, showInQuery: false, sort: 7.5 },
    { id: 20, fieldName: '客户分析', apiName: 'customerAnalysis', showInList: true, showInQuery: false, sort: 7.6 },
    { id: 8, fieldName: '意向分层', apiName: 'intentTag', showInList: true, showInQuery: true, sort: 8 },
    { id: 9, fieldName: '累计冒泡数', apiName: 'bubbleCount', showInList: true, showInQuery: true, sort: 9 },
    { id: 10, fieldName: '连续冒泡', apiName: 'continuousBubble', showInList: true, showInQuery: true, sort: 10 },
    { id: 11, fieldName: '看先导', apiName: 'watchedPreview', showInList: true, showInQuery: true, sort: 11 },
    { id: 12, fieldName: '安蓝盘', apiName: 'installedBlueDisk', showInList: true, showInQuery: true, sort: 12 },
    { id: 13, fieldName: '领指标', apiName: 'claimedIndicator', showInList: true, showInQuery: true, sort: 13 },
    { id: 14, fieldName: '下单', apiName: 'ordered', showInList: true, showInQuery: true, sort: 14 },
    { id: 15, fieldName: '开户', apiName: 'openedAccount', showInList: true, showInQuery: true, sort: 15 },
    { id: 16, fieldName: '资金量', apiName: 'fundAmount', showInList: true, showInQuery: false, sort: 16 },
    { id: 17, fieldName: '当前服务销售', apiName: 'serviceSales', showInList: true, showInQuery: false, sort: 17, fixed: true },
    { id: 18, fieldName: '加微状态', apiName: 'friendStatus', showInList: true, showInQuery: true, sort: 18, fixed: true }
  ],

  customerPoolList: [
    {
      id: 1,
      customerId: 1,
      customerNickname: '老王量化',
      wecomNickname: '王哥',
      customerName: '王明',
      mobile: '13800001111',
      className: '量化三星2班（升级）',
      courseType: '量化掘金（升级）',
      customerGrade: '',
      intentTag: '意向强烈',
      clueTags: '今日冒泡,约第一节,直第一节50分钟以上',
      behaviorTags: ['今日冒泡', '约第一节', '直第一节50分钟以上', '已入群'],
      bubbleCount: 8,
      continuousBubble: 3,
      watchedPreview: true,
      installedBlueDisk: true,
      claimedIndicator: true,
      ordered: false,
      openedAccount: true,
      fundAmount: '50万+',
      serviceSales: '张销售',
      friendStatus: 'added',
      newPurchaseLevel: '新购S',
      customerAnalysis: '近7天看了320分钟课，冒泡15次',
      sopName: '升级营销SOP',
      deptName: '营销服务中心-销售服务部',
      tab: 'current',
      endDate: '2026-08-20'
    },
    {
      id: 2,
      customerId: 2,
      customerNickname: '芳芳',
      wecomNickname: '李芳',
      customerName: '李芳',
      mobile: '13800002222',
      className: '六星服务A班（升级）',
      courseType: '实战掘金（升级）',
      customerGrade: 'B',
      intentTag: '有意向',
      clueTags: '今日持续冒泡,约第一节',
      behaviorTags: ['今日持续冒泡', '约第一节', '未入群'],
      bubbleCount: 3,
      continuousBubble: 1,
      watchedPreview: true,
      installedBlueDisk: false,
      claimedIndicator: true,
      ordered: true,
      openedAccount: false,
      fundAmount: '10-50万',
      serviceSales: '李销售',
      friendStatus: 'never',
      sopName: '升级营销SOP',
      deptName: '营销服务中心-销售服务部',
      tab: 'current',
      endDate: '2026-08-25'
    },
    {
      id: 3,
      customerId: 3,
      customerNickname: '强哥',
      wecomNickname: '赵强',
      customerName: '赵强',
      mobile: '13800003333',
      className: '新购体验5班',
      courseType: '训练营（新购）',
      customerGrade: 'C',
      intentTag: '观望',
      clueTags: '今日未冒泡',
      behaviorTags: ['今日未冒泡'],
      bubbleCount: 1,
      continuousBubble: 0,
      watchedPreview: false,
      installedBlueDisk: false,
      claimedIndicator: false,
      ordered: false,
      openedAccount: false,
      fundAmount: '10万以下',
      serviceSales: '张销售',
      friendStatus: 'never',
      sopName: '新购训练营SOP',
      deptName: '营销服务中心-销售服务部-销售一部',
      tab: 'month',
      endDate: '2026-08-18'
    },
    {
      id: 4,
      customerId: 4,
      customerNickname: '小雪',
      wecomNickname: '冯雪',
      customerName: '冯雪',
      mobile: '13800004444',
      className: '六星服务A班（升级）',
      courseType: '实战掘金（升级）',
      customerGrade: '',
      intentTag: '有意向',
      clueTags: '3日内持续冒泡,约第一节,录第一节30-50分钟',
      behaviorTags: ['3日内持续冒泡', '约第一节', '录第一节30-50分钟'],
      bubbleCount: 2,
      continuousBubble: 2,
      watchedPreview: true,
      installedBlueDisk: true,
      claimedIndicator: false,
      ordered: false,
      openedAccount: true,
      fundAmount: '10-50万',
      serviceSales: '王客服',
      friendStatus: 'deleted',
      newPurchaseLevel: '新购A',
      customerAnalysis: '近7天冒泡8次，看课120分钟',
      sopName: '升级营销SOP',
      deptName: '客服中心-客服一组',
      tab: 'stock',
      endDate: '2026-06-01'
    }
  ],

  wechatStatRows: [
    {
      id: 'e1',
      deptName: '营销服务中心-销售服务部-销售一部',
      employeeName: '张销售',
      className: '量化三星2班（升级）',
      resourceCount: 40,
      wecomFriendCount: 28,
      beforeFriendCount: 10,
      needAddCount: 30,
      afterNewFriendCount: 18,
      afterSuccessAddCount: 22,
      deleteCount: 4,
      deleteRate: '10.00%',
      afterSuccessRate: '73.33%',
      pushReachCount: 25,
      pushSuccessCount: 12,
      pushSuccessRate: '48.00%',
      push1hCount: 5,
      push2hCount: 7,
      pushSameDayCount: 9,
      push24hCount: 11,
      push1hRate: '20.00%',
      push2hRate: '28.00%',
      pushSameDayRate: '36.00%',
      push24hRate: '44.00%',
      manualSuccessCount: 10,
      manualSuccessRate: '33.33%',
      neverAddCount: 6,
      neverAddRate: '15.00%'
    },
    {
      id: 'e2',
      deptName: '营销服务中心-销售服务部-销售一部',
      employeeName: '李销售',
      className: '六星服务A班（升级）',
      resourceCount: 32,
      wecomFriendCount: 20,
      beforeFriendCount: 8,
      needAddCount: 24,
      afterNewFriendCount: 12,
      afterSuccessAddCount: 15,
      deleteCount: 3,
      deleteRate: '10.71%',
      afterSuccessRate: '62.50%',
      pushReachCount: 20,
      pushSuccessCount: 8,
      pushSuccessRate: '40.00%',
      push1hCount: 3,
      push2hCount: 4,
      pushSameDayCount: 6,
      push24hCount: 8,
      push1hRate: '15.00%',
      push2hRate: '22.00%',
      pushSameDayRate: '30.00%',
      push24hRate: '38.00%',
      manualSuccessCount: 7,
      manualSuccessRate: '29.17%',
      neverAddCount: 5,
      neverAddRate: '15.63%'
    },
    {
      id: 'e3',
      deptName: '客服中心-客服一组',
      employeeName: '王客服',
      className: '六星服务A班（升级）',
      resourceCount: 18,
      wecomFriendCount: 14,
      beforeFriendCount: 6,
      needAddCount: 12,
      afterNewFriendCount: 8,
      afterSuccessAddCount: 9,
      deleteCount: 1,
      deleteRate: '4.55%',
      afterSuccessRate: '75.00%',
      pushReachCount: 10,
      pushSuccessCount: 5,
      pushSuccessRate: '50.00%',
      push1hCount: 3,
      push2hCount: 3,
      pushSameDayCount: 4,
      push24hCount: 5,
      push1hRate: '25.00%',
      push2hRate: '30.00%',
      pushSameDayRate: '40.00%',
      push24hRate: '45.00%',
      manualSuccessCount: 4,
      manualSuccessRate: '33.33%',
      neverAddCount: 2,
      neverAddRate: '11.11%'
    }
  ]
}
