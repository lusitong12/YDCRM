import type { WecomFriendsPoolItem } from '@/types/wecom-friends-pool'
import { WECOM_ADD_STATUS_LABEL } from '@/types/sales-intent'
import { maskMobile } from '@/utils/dataprocess/format'

export interface WecomFriendColumn {
  key: string
  label: string
  minWidth: number
}

const COLUMN_LABELS = [
  '客户昵称',
  '负责销售人员',
  '当前企微好友',
  '企微昵称',
  '企微备注',
  '企微描述',
  '姓名',
  '手机号',
  '客户分级',
  '客户分析',
  '线索标签',
  '开户（自动化交易）',
  '策略执行',
  '资金量',
  '上次产品开通价格',
  '上次产品开通时间',
  '量化认可',
  '班次名称',
  '流量平台',
  '理念期平均使用频次',
  '第1个策略',
  '第2个策略',
  '看先导',
  '累计冒泡数',
  '连续冒泡',
  '高精尖因子认可',
  '高精尖认可缘由',
  '安软件',
  '理念期平均看课时长',
  '领指标',
  '安装时间',
  '跟单期平均看课时长',
  '点击预约',
  '客户股票',
  '收藏策略',
  '表单认证',
  '预约日志',
  '下单次数（天）',
  '下单',
  '下单日志',
  '预约/下单次数（天）',
  '平均拨打次数',
  '付款',
  '平均拨打时长',
  '负责销售部门',
  '当日冒泡',
  '当日拨打',
  '当日用平台',
  '当日约课方式',
  '当日看课状态',
  '直播间状态',
  '当日作业状态',
  '上课天数',
  '当前阶段',
  '平均拨通时长',
  '拨通次数',
  '拨通时长',
  '量化认可缘由',
  '好友状态',
  '用户类型',
  '学历',
  '年龄',
  '开户情况',
  '认可产品'
] as const

export const WECOM_FRIEND_COLUMNS: WecomFriendColumn[] = COLUMN_LABELS.map((label, index) => ({
  key: `col-${index}`,
  label,
  minWidth:
    label === '当前企微好友'
      ? 180
      : label === '负责销售人员'
        ? 120
        : Math.max(96, label.length * 16 + 28)
}))

function yn(value: boolean) {
  return value ? '是' : '否'
}

function text(value: string | number | undefined | null) {
  if (value === undefined || value === null || value === '') return '-'
  return String(value)
}

function clueText(row: WecomFriendsPoolItem) {
  const tags = row.behaviorTags?.length
    ? row.behaviorTags
    : row.clueTags
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)
  return tags.length ? tags.join('、') : '-'
}

const CELL_TEXT: Record<string, (row: WecomFriendsPoolItem) => string> = {
  客户昵称: (row) => text(row.customerNickname),
  负责销售人员: (row) => text(row.serviceSales),
  企微昵称: (row) => text(row.wecomNickname),
  姓名: (row) => text(row.customerName),
  手机号: (row) => {
    const masked = maskMobile(row.mobile)
    return masked || '-'
  },
  客户分级: (row) => text(row.customerGrade),
  客户分析: (row) => text(row.customerAnalysis),
  线索标签: clueText,
  '开户（自动化交易）': (row) => yn(row.openedAccount),
  资金量: (row) => text(row.fundAmount),
  班次名称: (row) => text(row.className),
  看先导: (row) => yn(row.watchedPreview),
  累计冒泡数: (row) => text(row.bubbleCount),
  连续冒泡: (row) => text(row.continuousBubble),
  安软件: (row) => yn(row.installedBlueDisk),
  领指标: (row) => yn(row.claimedIndicator),
  下单: (row) => yn(row.ordered),
  负责销售部门: (row) => text(row.deptName),
  好友状态: (row) => WECOM_ADD_STATUS_LABEL[row.friendStatus] || '-',
  开户情况: (row) => (row.openedAccount ? '已开户' : '未开户')
}

/** 按表头取单元格文案。没有对应数据的字段显示 -。 */
export function wecomFriendCellText(row: WecomFriendsPoolItem, label: string) {
  return CELL_TEXT[label]?.(row) ?? '-'
}
