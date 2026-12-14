import type { IntelliSopDynamicParam } from '@/types/intelligent-sop'

let params: IntelliSopDynamicParam[] = [
  {
    id: 'dp-strategy',
    name: '主策略名',
    value: '龙震九霄',
    description: '当前执行策略名称',
    updatedAt: '2026-12-12 10:00'
  },
  {
    id: 'dp-trigger',
    name: '触发日',
    value: '8.7',
    description: '',
    updatedAt: '2026-12-12 10:00'
  },
  {
    id: 'dp-yield-from',
    name: '收益起点',
    value: '447.57%',
    description: '',
    updatedAt: '2026-12-12 10:00'
  },
  {
    id: 'dp-yield-to',
    name: '收益终点',
    value: '616.45%',
    description: '',
    updatedAt: '2026-12-12 10:00'
  }
]

function nowStamp() {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`
}

export function fetchDynamicParamsMock() {
  return params.map((row) => ({ ...row }))
}

export function saveDynamicParamMock(
  row: Partial<IntelliSopDynamicParam> & { name: string; value: string }
) {
  const name = row.name.trim()
  const value = row.value
  if (!name) throw new Error('请填写参数名')
  if (value === undefined || value === null || String(value).trim() === '') {
    throw new Error('请填写参数值')
  }
  const updatedAt = nowStamp()
  if (row.id) {
    const hit = params.find((item) => item.id === row.id)
    if (!hit) throw new Error('参数不存在')
    if (params.some((item) => item.id !== hit.id && item.name === name)) {
      throw new Error('参数名已存在')
    }
    hit.name = name
    hit.value = String(value)
    hit.description = row.description ?? ''
    hit.updatedAt = updatedAt
    return { ...hit }
  }
  if (params.some((item) => item.name === name)) throw new Error('参数名已存在')
  const created: IntelliSopDynamicParam = {
    id: `dp-${Date.now()}`,
    name,
    value: String(value),
    description: row.description ?? '',
    updatedAt
  }
  params = [created, ...params]
  return { ...created }
}

export function deleteDynamicParamMock(id: string) {
  params = params.filter((item) => item.id !== id)
  return true
}
