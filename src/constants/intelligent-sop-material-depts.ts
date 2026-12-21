import {
  deptLabelById,
  deptNamesFromTreeIds,
  normalizeIntelliSopDeptIds
} from './intelligent-sop-dept-tree'

/** 素材分组可选用部门（Mock 平铺，素材库仍用） */
export const INTELLI_MATERIAL_DEPT_OPTIONS = [
  { id: 'd-all', name: '全公司' },
  { id: 'd-up1', name: '升级一部' },
  { id: 'd-up2', name: '升级二部' },
  { id: 'd-mkt', name: '市场部' }
] as const

/**
 * 列表展示用部门名称：取所选「最高部门」，同级多个用逗号隔开。
 * 例：选「业务一部/业务一部本部/综合部」→「业务一部」；选「业务一部、业务二部」→「业务一部，业务二部」。
 */
export function deptNamesByIds(ids: string[]) {
  if (!ids?.length) return ''
  const normalized = normalizeIntelliSopDeptIds(ids)
  const names = deptNamesFromTreeIds(normalized)
  if (names) return names
  return ids
    .map(
      (id) =>
        INTELLI_MATERIAL_DEPT_OPTIONS.find((d) => d.id === id)?.name || deptLabelById(id) || id
    )
    .join('，')
}