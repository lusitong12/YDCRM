/** 执行报表 / 待审核 · 适用部门（学员负责销售所属）筛选项 */
export const SOP_EXEC_DEPT_OPTIONS = [
  '销售一部·升级一组',
  '销售一部·升级二组',
  '销售二部·训练营组'
] as const

export type SopExecDeptName = (typeof SOP_EXEC_DEPT_OPTIONS)[number]
