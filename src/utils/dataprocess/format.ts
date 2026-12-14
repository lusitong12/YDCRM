/**
 * 数据格式化相关工具函数
 */

// 时间戳转时间
export function timestampToTime(timestamp: number = Date.now(), isMs: boolean = true): string {
  const date = new Date(isMs ? timestamp : timestamp * 1000)
  return date.toISOString().replace('T', ' ').slice(0, 19)
}

// 数字格式化（千位分隔符）
export function commafy(num: number): string {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

// 生成随机数
export function randomNum(min: number, max?: number): number {
  if (max === undefined) {
    max = min
    min = 0
  }
  return Math.floor(Math.random() * (max - min + 1)) + min
}

// 移除HTML标签
export function removeHtmlTags(str: string = ''): string {
  return str.replace(/<[^>]*>/g, '')
}

/** 手机号中间 4 位脱敏，如 13812345678 → 138****5678 */
export function maskMobile(mobile: string | number | null | undefined): string {
  const s = String(mobile ?? '').trim()
  if (!s) return ''
  if (/^1\d{10}$/.test(s)) {
    return `${s.slice(0, 3)}****${s.slice(7)}`
  }
  if (s.length >= 11) {
    const start = Math.floor((s.length - 4) / 2)
    return `${s.slice(0, start)}****${s.slice(start + 4)}`
  }
  if (s.length >= 7) {
    return `${s.slice(0, 3)}****${s.slice(-4)}`
  }
  return s
}
