/** 从 Mock 展示文案中解析百分比或数值 */
export function parsePercentText(text: string | number | null | undefined): number {
  if (text == null) return 0
  if (typeof text === 'number') return text
  const m = String(text).match(/-?[\d.]+/)
  return m ? Number(m[0]) : 0
}