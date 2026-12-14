import { deptLabelById, normalizeIntelliSopDeptIds } from './intelligent-sop-dept-tree'

/** 素材分组可选用部门（Mock 平铺，素材库仍用） */
export const INTELLI_MATERIAL_DEPT_OPTIONS = [
  { id: 'd-all', name: '全公司' },
  { id: 'd-up1', name: '升级一部' },
  { id: 'd-up2', name: '升级二部' },
  { id: 'd-mkt', name: '市场部' }
] as const

export function deptNamesByIds(ids: string[]) {
  if (!ids?.length) return ''
  const normalized = normalizeIntelliSopDeptIds(ids)
  const treeLabels = normalized.map((id) => deptLabelById(id)).filter(Boolean) as string[]
  if (treeLabels.length === normalized.length) {
    return treeLabels.join('、')
  }
  return ids
    .map(
      (id) =>
        INTELLI_MATERIAL_DEPT_OPTIONS.find((d) => d.id === id)?.name || deptLabelById(id) || id
    )
    .join('、')
}