import type { SopRecentWindow, SopRecentWindowUnit } from '@/types/intelligent-sop'

export const SOP_RECENT_WINDOW_UNIT_LABEL: Record<SopRecentWindowUnit, string> = {
  minute: '分钟',
  hour: '小时',
  day: '天'
}

export const SOP_RECENT_WINDOW_UNITS: SopRecentWindowUnit[] = ['minute', 'hour', 'day']

export function defaultRecentWindow(value = 1, unit: SopRecentWindowUnit = 'day'): SopRecentWindow {
  return { value, unit }
}

export function formatRecentWindow(window?: SopRecentWindow | null) {
  if (!window?.value) return '—'
  return `最近${window.value}${SOP_RECENT_WINDOW_UNIT_LABEL[window.unit]}`
}

export function isRecentWindowFilled(window?: SopRecentWindow | null) {
  return Boolean(window && window.value > 0 && window.unit)
}
