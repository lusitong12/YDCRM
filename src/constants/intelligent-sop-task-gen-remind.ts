import type {
  SopTaskGenRemindConfig,
  SopTaskGenRemindMode,
  SopTaskGenRemindRole
} from '@/types/intelligent-sop'

export const SOP_TASK_GEN_REMIND_MODES: { value: SopTaskGenRemindMode; label: string }[] = [
  { value: 'daily_fixed', label: '每日固定时刻' },
  { value: 'before_send', label: '子任务发送前' }
]

export const SOP_TASK_GEN_REMIND_ROLES: { value: SopTaskGenRemindRole; label: string }[] = [
  { value: 'upgrade_leader', label: '升级组长' },
  { value: 'upgrade_supervisor', label: '升级主管（经理）' },
  { value: 'new_purchase_leader', label: '新购组长' },
  { value: 'new_purchase_supervisor', label: '新购主管（经理）' },
  { value: 'business_manager', label: '业务经理（副总监）' },
  { value: 'business_director', label: '业务总监' }
]

export const SOP_TASK_GEN_REMIND_ROLE_LABEL: Record<SopTaskGenRemindRole, string> = {
  upgrade_leader: '升级组长',
  upgrade_supervisor: '升级主管（经理）',
  new_purchase_leader: '新购组长',
  new_purchase_supervisor: '新购主管（经理）',
  business_manager: '业务经理（副总监）',
  business_director: '业务总监'
}

const VALID_REMIND_ROLES = new Set<SopTaskGenRemindRole>(
  SOP_TASK_GEN_REMIND_ROLES.map((r) => r.value)
)

/** 历史单选 remindRole / 旧枚举 → 新角色 */
const LEGACY_REMIND_ROLE_MAP: Record<string, SopTaskGenRemindRole> = {
  dept_manager: 'upgrade_supervisor',
  class_teacher: 'upgrade_supervisor',
  sales_supervisor: 'business_manager',
  upgrade_leader: 'upgrade_leader',
  upgrade_supervisor: 'upgrade_supervisor',
  new_purchase_leader: 'new_purchase_leader',
  new_purchase_supervisor: 'new_purchase_supervisor',
  business_manager: 'business_manager',
  business_director: 'business_director'
}

/** 子任务生成 · 标签旁 ? 气泡文案 */
export const SOP_TASK_GEN_TOOLTIP =
  '到达上述时刻将自动生成当日子任务内容，并提醒所选角色审核确认后发送（与适用部门联动）。'

/** @deprecated 使用 {@link SOP_TASK_GEN_TOOLTIP} */
export const SOP_TASK_GEN_HELP = SOP_TASK_GEN_TOOLTIP

export function defaultTaskGenRemindConfig(): SopTaskGenRemindConfig {
  return {
    mode: 'before_send',
    offsetUnit: 'hour',
    offsetValue: 2,
    dailyClock: '09:00:00',
    remindRoles: ['upgrade_supervisor']
  }
}

function normalizeRemindRoles(
  config?: (Partial<SopTaskGenRemindConfig> & { remindRole?: string }) | null
): SopTaskGenRemindRole[] {
  const fallback = defaultTaskGenRemindConfig().remindRoles
  if (!config) return [...fallback]

  const fromArray = (config.remindRoles ?? []).filter((r): r is SopTaskGenRemindRole =>
    VALID_REMIND_ROLES.has(r as SopTaskGenRemindRole)
  )
  if (fromArray.length) return [...new Set(fromArray)]

  const legacy = config.remindRole
  if (legacy && LEGACY_REMIND_ROLE_MAP[legacy]) {
    return [LEGACY_REMIND_ROLE_MAP[legacy]]
  }
  return [...fallback]
}

export function normalizeTaskGenRemindConfig(
  config?: (Partial<SopTaskGenRemindConfig> & { remindRole?: string }) | null
): SopTaskGenRemindConfig {
  const base = defaultTaskGenRemindConfig()
  if (!config) return base
  const mode = config.mode === 'daily_fixed' ? 'daily_fixed' : 'before_send'
  return {
    mode,
    dailyClock: config.dailyClock || base.dailyClock,
    offsetUnit: config.offsetUnit === 'minute' ? 'minute' : 'hour',
    offsetValue: Math.max(1, config.offsetValue ?? base.offsetValue ?? 2),
    remindRoles: normalizeRemindRoles(config)
  }
}

export function formatRemindRolesSummary(roles: SopTaskGenRemindRole[]) {
  const normalized = normalizeRemindRoles({ remindRoles: roles })
  return normalized.map((r) => SOP_TASK_GEN_REMIND_ROLE_LABEL[r]).join('、')
}

export function formatTaskGenRemindSummary(config: SopTaskGenRemindConfig) {
  const c = normalizeTaskGenRemindConfig(config)
  const who = formatRemindRolesSummary(c.remindRoles)
  let when = ''
  if (c.mode === 'daily_fixed') {
    when = `每日 ${c.dailyClock?.slice(0, 5) ?? '09:00'} 生成`
  } else {
    const unit = c.offsetUnit === 'minute' ? '分钟' : '小时'
    when = `发送前 ${c.offsetValue} ${unit} 生成`
  }
  return `${when} · 提醒${who}`
}
