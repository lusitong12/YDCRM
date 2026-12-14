const CJK_CHAR_PX = 15
/** 左右内边距、箭头、边框 */
const SELECT_CHROME_PX = 58

/**
 * 按选项文案最长字数估算下拉宽度（中文用 px，避免 ch 不足导致选中项省略号）
 */
export function selectMinWidthByLabels(labels: string[], extraChars = 1) {
  const maxLen = labels.reduce((max, label) => Math.max(max, label.length), 0)
  const px = (maxLen + extraChars) * CJK_CHAR_PX + SELECT_CHROME_PX
  const minWidth = `${px}px`
  return {
    minWidth,
    '--sop-select-min-width': minWidth
  } as Record<string, string>
}