/**
 * 客响关键词过滤 Mock
 */

import type { KexiangKeywordItem, PageResult } from '@/types/kexiang-keyword'
import { bizDeptOptions } from '@/mock/sales-intent/store'

let keywordList: KexiangKeywordItem[] = [
  {
    id: 1,
    keyword: '好的',
    matchRule: 'exact',
    deptIds: ['d2'],
    deptNames: ['营销服务中心-销售服务部'],
    createTime: '2026-07-02 11:00:00',
    updateBy: '管理员',
    updateTime: '2026-07-02 11:00:00'
  },
  {
    id: 2,
    keyword: '感谢',
    matchRule: 'contains',
    deptIds: ['d3', 'd4'],
    deptNames: ['营销服务中心-销售服务部-销售一部', '客服中心-客服一组'],
    createTime: '2026-07-03 15:30:00',
    updateBy: '运营小李',
    updateTime: '2026-07-06 09:20:00'
  },
  {
    id: 3,
    keyword: '收到',
    matchRule: 'exact',
    deptIds: ['d1'],
    deptNames: ['营销服务中心'],
    createTime: '2026-07-08 10:12:00',
    updateBy: '管理员',
    updateTime: '2026-07-08 10:12:00'
  }
]

function nowText() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

function paginate<T>(list: T[], page = 1, pageSize = 20): PageResult<T> {
  const p = Number(page) || 1
  const size = Number(pageSize) || 20
  const start = (p - 1) * size
  return { list: list.slice(start, start + size), total: list.length }
}

function resolveDeptNames(ids: string[]) {
  return ids.map((id) => bizDeptOptions.find((d) => d.id === id)?.name || id)
}

/** 列表：添加时间降序 */
export function getKexiangKeywordListMock(params: {
  page?: number
  pageSize?: number
  keyword?: string
  deptIds?: string[]
}) {
  let list = [...keywordList].sort((a, b) => (a.createTime < b.createTime ? 1 : -1))
  if (params.keyword) list = list.filter((i) => i.keyword.includes(params.keyword!.trim()))
  if (params.deptIds?.length) {
    list = list.filter((i) => params.deptIds!.some((id) => i.deptIds.includes(id)))
  }
  return paginate(list, params.page, params.pageSize)
}

/** 保存 */
export function saveKexiangKeywordMock(
  payload: Partial<KexiangKeywordItem> & { keyword: string; matchRule: 'exact' | 'contains' }
) {
  const name = payload.keyword?.trim()
  if (!name) throw new Error('请填写关键词名称')
  if (name.length > 50) throw new Error('关键词名称最多50个字符')
  if (!payload.matchRule) throw new Error('请选择匹配规则')
  if (!payload.deptIds?.length) throw new Error('请选择适用部门')

  const conflictDepts: string[] = []
  payload.deptIds.forEach((deptId) => {
    const exist = keywordList.find(
      (i) => i.keyword === name && i.deptIds.includes(deptId) && i.id !== payload.id
    )
    if (exist) {
      const deptName = bizDeptOptions.find((d) => d.id === deptId)?.name || deptId
      conflictDepts.push(deptName)
    }
  })
  if (conflictDepts.length) {
    throw new Error(`${conflictDepts.join('、')}已设置该关键词`)
  }

  const deptIds = [...payload.deptIds]
  const deptNames = resolveDeptNames(deptIds)
  if (payload.id) {
    const item = keywordList.find((i) => i.id === payload.id)
    if (!item) throw new Error('关键词不存在')
    Object.assign(item, {
      keyword: name,
      matchRule: payload.matchRule,
      deptIds,
      deptNames,
      updateBy: '管理员',
      updateTime: nowText()
    })
    return item
  }
  const item: KexiangKeywordItem = {
    id: Date.now(),
    keyword: name,
    matchRule: payload.matchRule,
    deptIds,
    deptNames,
    createTime: nowText(),
    updateBy: '管理员',
    updateTime: nowText()
  }
  keywordList.unshift(item)
  return item
}

/** 批量删除 */
export function batchDeleteKexiangKeywordMock(ids: number[]) {
  if (!ids.length) throw new Error('请先勾选要删除的关键词')
  keywordList = keywordList.filter((i) => !ids.includes(i.id))
  return { success: true }
}
