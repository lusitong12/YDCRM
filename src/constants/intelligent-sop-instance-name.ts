/** SOP 实例计划名称：期次名称 + 模板配置的固定文案 */

export const SOP_INSTANCE_NAME_PREVIEW_CLASS = '2026年第32期·社群期'

export const DEFAULT_SOP_INSTANCE_NAME_SUFFIX = '·SOP'

export function formatSopInstanceDisplayName(className: string, suffix: string) {
  const fixed = (suffix ?? '').trim()
  return fixed ? `${className}${fixed}` : className
}

export function normalizeInstanceNameSuffix(suffix?: string) {
  return suffix?.trim() ? suffix : DEFAULT_SOP_INSTANCE_NAME_SUFFIX
}