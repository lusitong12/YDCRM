import type { MaterialKind, TaskSendContentTab } from '@/types/intelligent-sop'
import {
  INTELLI_MATERIAL_FILE_UPLOAD_HINT,
  INTELLI_MATERIAL_IMAGE_UPLOAD_HINT,
  INTELLI_MATERIAL_VIDEO_UPLOAD_HINT,
  MATERIAL_SENSITIVE_HINT
} from '@/constants/intelligent-sop-material-upload'

export const TASK_SEND_CONTENT_TABS: { name: TaskSendContentTab; label: string }[] = [
  { name: 'text', label: '文本话术' },
  { name: 'image', label: '图片' },
  { name: 'video', label: '视频' },
  { name: 'file', label: '文件' },
  { name: 'voice', label: '语音' }
]

export const TASK_CONTENT_UPLOAD_HINT: Record<Exclude<MaterialKind, 'text'>, string> = {
  image: INTELLI_MATERIAL_IMAGE_UPLOAD_HINT,
  video: INTELLI_MATERIAL_VIDEO_UPLOAD_HINT,
  file: INTELLI_MATERIAL_FILE_UPLOAD_HINT,
  voice: '支持 mp3 / wav / m4a，建议清晰人声、时长适中'
}

export const TASK_SEND_SENSITIVE_HINT = MATERIAL_SENSITIVE_HINT

/** 文本话术输入框占位（含敏感信息提示） */
export const TASK_SEND_TEXT_PLACEHOLDER = `输入要发送的文本话术（${TASK_SEND_SENSITIVE_HINT}）`
