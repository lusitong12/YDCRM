import type {
  IntelliSopMaterial,
  MaterialKind,
  SopTemplateTaskContent
} from '@/types/intelligent-sop'

/** 同一子任务最多发送内容条数 */
export const SOP_TASK_MAX_CONTENTS = 10

function previewText(content: string, max = 48) {
  const body =
    content
      .split('\n')
      .find((l) => l.startsWith('【正文】'))
      ?.replace('【正文】', '')
      .trim() || content.split('\n')[0]
  return body.length > max ? `${body.slice(0, max)}…` : body
}

/** 将基础素材转为子任务发送内容条目 */
export function taskContentFromMaterial(mat: IntelliSopMaterial): SopTemplateTaskContent {
  const title = mat.title || mat.name
  let preview = mat.content
  if (mat.kind === 'text') {
    preview = previewText(mat.content)
  } else if (mat.kind === 'image') {
    preview = mat.content
  } else if (mat.kind === 'video' || mat.kind === 'file' || mat.kind === 'voice') {
    const fileName = mat.content.split('/').pop() || title
    if (mat.kind === 'voice' && mat.gender) {
      const genderLabel = mat.gender === 'male' ? '男生' : '女生'
      preview = `${fileName}（${genderLabel}）`
    } else {
      preview = fileName
    }
  }
  return {
    id: `c-${mat.id}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    kind: mat.kind,
    materialId: mat.id,
    materialName: title,
    preview,
    rawContent: mat.content,
    needReviewBeforeSend: Boolean(mat.needReviewBeforeSend)
  }
}

/** 子任务内自定义上传 / 手填（不入素材库） */
export function taskContentFromCustom(
  kind: MaterialKind,
  payload: { title: string; content: string; needReviewBeforeSend?: boolean }
): SopTemplateTaskContent {
  const title = payload.title.trim() || '未命名内容'
  let preview = payload.content
  if (kind === 'text') preview = previewText(payload.content, 64)
  else if (kind === 'image') preview = payload.content
  else preview = payload.content.split('/').pop() || title

  return {
    id: `c-custom-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    kind,
    materialName: title,
    preview,
    rawContent: payload.content,
    needReviewBeforeSend: payload.needReviewBeforeSend ?? true
  }
}
