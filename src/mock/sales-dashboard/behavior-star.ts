import type { BehaviorStarDetail } from '@/types/sales-dashboard'

const STAR_MAP: Record<string, BehaviorStarDetail> = {
  C10021: {
    customerId: 'C10021',
    nickname: '海风',
    ownerName: '周八',
    layer: 'S',
    events: [
      { id: 'e1', time: '2026-08-05 09:12', type: '加微', title: '通过好友申请' },
      {
        id: 'e2',
        time: '2026-08-06 14:20',
        type: '跟进',
        title: '首次沟通',
        desc: '了解资金量与交易经验'
      },
      { id: 'e3', time: '2026-08-08 20:05', type: '冒泡', title: '群聊主动发言' },
      { id: 'e4', time: '2026-08-10 11:30', type: '约课', title: '约课成功·第3课' },
      { id: 'e5', time: '2026-08-10 19:00', type: '预习', title: '预习完成 80%' },
      {
        id: 'e6',
        time: '2026-08-11 19:05',
        type: '到课',
        title: '未到课',
        desc: '已约课未进入教室'
      },
      { id: 'e7', time: '2026-08-12 10:15', type: '跟进', title: '催到课跟进' },
      { id: 'e8', time: '2026-08-13 10:20', type: '约课', title: '再次约课·第4课' }
    ]
  },
  C10035: {
    customerId: 'C10035',
    nickname: '小满',
    ownerName: '周八',
    layer: 'A',
    events: [
      { id: 'e1', time: '2026-08-07 08:40', type: '加微', title: '通过好友申请' },
      { id: 'e2', time: '2026-08-09 16:10', type: '冒泡', title: '私聊咨询课程' },
      { id: 'e3', time: '2026-08-11 19:20', type: '到课', title: '直播到课 62 分钟' },
      {
        id: 'e4',
        time: '2026-08-13 08:19',
        type: '客响超时',
        title: '客户消息超时',
        desc: '超时 46 分钟后回复'
      },
      { id: 'e5', time: '2026-08-13 09:05', type: '跟进', title: '补回超时消息' }
    ]
  },
  C10048: {
    customerId: 'C10048',
    nickname: '阿杰',
    ownerName: '张三',
    layer: 'S+',
    events: [
      { id: 'e1', time: '2026-08-04 10:00', type: '加微', title: '通过好友申请' },
      { id: 'e2', time: '2026-08-10 21:00', type: '冒泡', title: '连续冒泡第1次' },
      { id: 'e3', time: '2026-08-11 21:10', type: '冒泡', title: '连续冒泡第2次' },
      {
        id: 'e4',
        time: '2026-08-12 21:40',
        type: '冒泡',
        title: '连续冒泡第3次',
        desc: '尚无销售跟进记录'
      }
    ]
  },
  C10052: {
    customerId: 'C10052',
    nickname: '林溪',
    ownerName: '张三',
    layer: 'A',
    events: [
      { id: 'e1', time: '2026-08-06 09:30', type: '加微', title: '通过好友申请' },
      { id: 'e2', time: '2026-08-08 15:00', type: '跟进', title: 'SOP 节点开始' },
      {
        id: 'e3',
        time: '2026-08-12 18:00',
        type: '跟进',
        title: 'SOP 节点逾期',
        desc: '待办未完成'
      }
    ]
  },
  C20011: {
    customerId: 'C20011',
    nickname: '北辰',
    ownerName: '吴九',
    layer: 'S+',
    events: [
      { id: 'e1', time: '2026-08-01 11:00', type: '加微', title: '通过好友申请' },
      { id: 'e2', time: '2026-08-05 19:30', type: '到课', title: '连续到课 3 节' },
      { id: 'e3', time: '2026-08-09 14:20', type: '开户', title: '山证开户进行中' },
      { id: 'e4', time: '2026-08-13 11:10', type: '跟进', title: '催入金跟进', desc: '尚未入金' }
    ]
  },
  C20028: {
    customerId: 'C20028',
    nickname: '清歌',
    ownerName: '郑十',
    layer: 'A',
    events: [
      { id: 'e1', time: '2026-08-03 09:50', type: '加微', title: '通过好友申请' },
      { id: 'e2', time: '2026-08-11 20:00', type: '冒泡', title: '连续冒泡' },
      { id: 'e3', time: '2026-08-12 20:30', type: '冒泡', title: '连续冒泡' },
      {
        id: 'e4',
        time: '2026-08-13 08:40',
        type: '冒泡',
        title: '连续冒泡第4次',
        desc: '建议立即跟进'
      }
    ]
  }
}

export function fetchBehaviorStarMock(customerId: string): BehaviorStarDetail {
  const hit = STAR_MAP[customerId]
  if (hit) return hit
  return {
    customerId,
    nickname: customerId,
    ownerName: '—',
    layer: '—',
    events: [{ id: 'e0', time: '2026-08-13 12:00', type: '跟进', title: '暂无更多行为轨迹' }]
  }
}
