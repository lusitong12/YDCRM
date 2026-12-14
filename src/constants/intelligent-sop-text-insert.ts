/** 文本插入占位符与企微表情（雪碧图面板；插入正文为可见表情字符） */

export const TEXT_INSERT_NICKNAME = '{{用户昵称}}'
/** 话术/模板仍可手写该占位符；工具栏已不再提供快捷插入 */
export const TEXT_INSERT_TASK_DATE = '{{任务日期}}'

export const WECOM_EMOJI_SHEET_URL = '/sop-materials/wecom-emoji/sheet.png'
export const WECOM_EMOJI_TABS_URL = '/sop-materials/wecom-emoji/tabs.png'
export const WECOM_EMOJI_CELL_URL = (index: number) =>
  `/sop-materials/wecom-emoji/cells/${index}.png`
export const WECOM_EMOJI_COLS = 15
export const WECOM_EMOJI_ROWS = 7

export interface WecomEmojiItem {
  key: string
  label: string
  /** 企微表情码（兼容存储） */
  code: string
  /** 插入正文的可见表情（Unicode） */
  char: string
  /** 单格图片，用于富文本展示 */
  src: string
  index: number
  col: number
  row: number
}

/**
 * 与 public/sop-materials/wecom-emoji/sheet.png 15×7 逐格对齐
 * 关键抽检：0微笑 / 15难过 / 30晕 / 45可怜 / 60加油 / 75嘴唇 / 90蛋糕 / 104爆竹
 */
const WECOM_EMOJI_LABELS = [
  '微笑',
  '撇嘴',
  '色',
  '发呆',
  '得意',
  '流泪',
  '害羞',
  '闭嘴',
  '睡',
  '大哭',
  '尴尬',
  '发怒',
  '调皮',
  '呲牙',
  '惊讶',
  '难过',
  '囧',
  '抓狂',
  '吐',
  '偷笑',
  '愉快',
  '白眼',
  '傲慢',
  '困',
  '惊恐',
  '憨笑',
  '悠闲',
  '咒骂',
  '疑问',
  '嘘',
  '晕',
  '衰',
  '骷髅',
  '敲打',
  '再见',
  '擦汗',
  '抠鼻',
  '鼓掌',
  '糗大了',
  '坏笑',
  '左哼哼',
  '右哼哼',
  '哈欠',
  '鄙视',
  '委屈',
  '可怜',
  '笑脸',
  '口罩',
  '脸红',
  '破涕为笑',
  '恐惧',
  '失望',
  '无语',
  '嘿哈',
  '捂脸',
  '奸笑',
  '机智',
  '皱眉',
  '耶',
  '吃瓜',
  '加油',
  '汗',
  '天啊',
  '社会社会',
  'Emm',
  '旺柴',
  '好的',
  '打脸',
  '哇',
  '翻白眼',
  '666',
  '让我看看',
  '叹气',
  '苦涩',
  '裂开',
  '嘴唇',
  '爱心',
  '心碎',
  '拥抱',
  '强',
  '弱',
  '握手',
  '胜利',
  '抱拳',
  '勾引',
  '拳头',
  'OK',
  '合十',
  '啤酒',
  '咖啡',
  '蛋糕',
  '玫瑰',
  '凋谢',
  '菜刀',
  '炸弹',
  '便便',
  '月亮',
  '太阳',
  '庆祝',
  '礼物',
  '红包',
  '發',
  '福',
  '烟花',
  '爆竹'
] as const

/** 与标签一一对应的可见 Unicode（textarea 内直接显示为表情） */
const WECOM_EMOJI_CHARS = [
  '🙂',
  '😟',
  '😍',
  '😮',
  '😎',
  '😭',
  '😊',
  '🤐',
  '😴',
  '😢',
  '😅',
  '😡',
  '😜',
  '😁',
  '😲',
  '🙁',
  '😳',
  '😫',
  '🤢',
  '🤭',
  '☺️',
  '🙄',
  '😤',
  '😪',
  '😱',
  '😄',
  '🪖',
  '🤬',
  '🤔',
  '🤫',
  '😵',
  '🖤',
  '💀',
  '🍳',
  '👋',
  '😓',
  '🤏',
  '👏',
  '😅',
  '😏',
  '😒',
  '😤',
  '🥱',
  '👎',
  '🥺',
  '🥺',
  '😀',
  '😷',
  '😊',
  '😂',
  '😨',
  '😔',
  '😐',
  '🤪',
  '🤦',
  '😼',
  '🤓',
  '😕',
  '✌️',
  '🍉',
  '💪',
  '😅',
  '🤯',
  '🧔',
  '😏',
  '🐶',
  '👌',
  '🤚',
  '🤩',
  '🙄',
  '🆒',
  '👀',
  '😮‍💨',
  '😣',
  '🥲',
  '💋',
  '❤️',
  '💔',
  '🤗',
  '👍',
  '👎',
  '🤝',
  '✌️',
  '👊',
  '👉',
  '✊',
  '👌',
  '🙏',
  '🍺',
  '☕',
  '🎂',
  '🌹',
  '🥀',
  '🔪',
  '💣',
  '💩',
  '🌙',
  '☀️',
  '🎉',
  '🎁',
  '🧧',
  '🀄',
  '🧧',
  '🎆',
  '🧨'
] as const

if (WECOM_EMOJI_LABELS.length !== WECOM_EMOJI_COLS * WECOM_EMOJI_ROWS) {
  throw new Error(
    `WECOM_EMOJI_LABELS length ${WECOM_EMOJI_LABELS.length} != ${WECOM_EMOJI_COLS * WECOM_EMOJI_ROWS}`
  )
}

if (WECOM_EMOJI_CHARS.length !== WECOM_EMOJI_LABELS.length) {
  throw new Error(
    `WECOM_EMOJI_CHARS length ${WECOM_EMOJI_CHARS.length} != ${WECOM_EMOJI_LABELS.length}`
  )
}

export const WECOM_EMOJI_MOCK: WecomEmojiItem[] = WECOM_EMOJI_LABELS.map((label, index) => ({
  key: `e${index}`,
  label,
  code: `[${label}]`,
  char: WECOM_EMOJI_CHARS[index],
  src: WECOM_EMOJI_CELL_URL(index),
  index,
  col: index % WECOM_EMOJI_COLS,
  row: Math.floor(index / WECOM_EMOJI_COLS)
}))
