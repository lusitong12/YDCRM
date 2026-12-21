/** 未付款类别：仅末级可选 */

export interface UnpaidCategoryNode {
  label: string
  value: string
  children?: UnpaidCategoryNode[]
  /** 兼容 ElCascader Option 的索引签名 */
  [key: string]: unknown
}

export const SOP_UNPAID_CATEGORY_OPTIONS: UnpaidCategoryNode[] = [
  {
    label: '价格与资金问题',
    value: '价格与资金问题',
    children: [
      { label: '产品价格过高', value: '产品价格过高' },
      { label: '客户预算不足', value: '客户预算不足' },
      { label: '希望分期支付', value: '希望分期支付' },
      { label: '不愿花钱/白嫖心态', value: '不愿花钱/白嫖心态' }
    ]
  },
  {
    label: '信任与风险担忧',
    value: '信任与风险担忧',
    children: [
      { label: '担心亏损或被套', value: '担心亏损或被套' },
      { label: '质疑公司/产品实力', value: '质疑公司/产品实力' },
      { label: '担心自己操作不好', value: '担心自己操作不好' },
      { label: '要求保本/保证收益', value: '要求保本/保证收益' }
    ]
  },
  {
    label: '售后与政策诉求',
    value: '售后与政策诉求',
    children: [
      { label: '要求无理由退款', value: '要求无理由退款' },
      { label: '要求先试用/短期体验', value: '要求先试用/短期体验' }
    ]
  },
  {
    label: '需求与意愿不匹配',
    value: '需求与意愿不匹配',
    children: [
      { label: '暂无需求/正在观望', value: '暂无需求/正在观望' },
      { label: '已有替代产品/不需要', value: '已有替代产品/不需要' }
    ]
  },
  { label: '其他', value: '其他' }
]

/** 级联选择：仅叶子可点选；支持多选（或） */
export const SOP_UNPAID_CATEGORY_CASCADER_PROPS = {
  multiple: true,
  emitPath: false,
  checkStrictly: false,
  expandTrigger: 'hover' as const
}

export function unpaidCategoryParentLabel(leaf: string) {
  for (const group of SOP_UNPAID_CATEGORY_OPTIONS) {
    if (!group.children?.length) {
      if (group.value === leaf) return ''
      continue
    }
    if (group.children.some((c) => c.value === leaf)) return group.label
  }
  return ''
}

export function formatUnpaidCategoryLabel(leaf: string) {
  const parent = unpaidCategoryParentLabel(leaf)
  return parent ? `${parent} / ${leaf}` : leaf
}

export function isUnpaidCategoryLeaf(value: string) {
  for (const group of SOP_UNPAID_CATEGORY_OPTIONS) {
    if (!group.children?.length) {
      if (group.value === value) return true
      continue
    }
    if (group.children.some((c) => c.value === value)) return true
  }
  return false
}
