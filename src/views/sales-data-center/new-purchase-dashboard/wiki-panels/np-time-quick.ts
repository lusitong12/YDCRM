import dayjs from 'dayjs'

export type NpQuickTimePreset = '' | 'yesterday' | 'today' | 'last7' | 'last15' | 'last30'

export const NP_QUICK_TIME_OPTIONS: { value: NpQuickTimePreset; label: string }[] = [
  { value: '', label: '周期内' },
  { value: 'yesterday', label: '昨天' },
  { value: 'today', label: '今日' },
  { value: 'last7', label: '近7天' },
  { value: 'last15', label: '近15天' },
  { value: 'last30', label: '近1个月' }
]

/** 在顶部统计周期 [cycleStart,cycleEnd] 内解析快捷时间 */
export function resolveQuickDateRange(
  preset: NpQuickTimePreset,
  cycleStart: string | null,
  cycleEnd: string | null
): { start: string; end: string } | null {
  if (!preset) return null
  const endAnchor = cycleEnd ? dayjs(cycleEnd) : dayjs()
  let start = endAnchor
  let end = endAnchor
  if (preset === 'yesterday') {
    start = endAnchor.subtract(1, 'day')
    end = start
  } else if (preset === 'today') {
    start = endAnchor
    end = endAnchor
  } else if (preset === 'last7') {
    start = endAnchor.subtract(6, 'day')
  } else if (preset === 'last15') {
    start = endAnchor.subtract(14, 'day')
  } else if (preset === 'last30') {
    start = endAnchor.subtract(29, 'day')
  }
  const startStr = start.format('YYYY-MM-DD')
  const endStr = end.format('YYYY-MM-DD')
  if (cycleStart && startStr < cycleStart) {
    return { start: cycleStart, end: endStr < cycleStart ? cycleStart : endStr }
  }
  if (cycleEnd && endStr > cycleEnd) {
    return { start: startStr > cycleEnd ? cycleEnd : startStr, end: cycleEnd }
  }
  return { start: startStr, end: endStr }
}

export function dateInClosedRange(value: string, start: string, end: string): boolean {
  return value >= start && value <= end
}