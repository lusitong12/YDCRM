/**
 * 在 textarea 光标处插入文本；无选区则追加到末尾。
 * @returns 插入后的全文与新光标位置
 */
export function insertAtTextarea(
  el: HTMLTextAreaElement | null | undefined,
  current: string,
  insert: string
): { next: string; caret: number } {
  if (!insert) return { next: current, caret: current.length }
  if (!el) {
    const next = `${current}${insert}`
    return { next, caret: next.length }
  }
  const start = el.selectionStart ?? current.length
  const end = el.selectionEnd ?? start
  const next = `${current.slice(0, start)}${insert}${current.slice(end)}`
  return { next, caret: start + insert.length }
}

/** 恢复焦点与光标 */
export function restoreTextareaCaret(el: HTMLTextAreaElement | null | undefined, caret: number) {
  if (!el) return
  el.focus()
  el.setSelectionRange(caret, caret)
}
