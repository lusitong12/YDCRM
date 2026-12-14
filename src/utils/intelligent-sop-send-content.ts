import type {
  IntelliSopMaterial,
  SopContentKind,
  SopSendContentPiece,
  SopTemplateTaskContent
} from '@/types/intelligent-sop'

const DEMO_MEDIA_FALLBACK: Partial<Record<SopContentKind, string>> = {
  image: '/sop-materials/schedule-poster.svg',
  video: '/sop-materials/idea-class.webm',
  file: '/sop-materials/product.pdf'
}

export function isSendPieceMediaPath(value: string) {
  const v = (value || '').trim()
  return (
    v.startsWith('/') ||
    v.startsWith('http://') ||
    v.startsWith('https://') ||
    v.startsWith('blob:') ||
    v.startsWith('mock://')
  )
}

/** 发送内容块可播放/可打开的媒体地址 */
export function resolveSendPieceMedia(piece: Pick<SopSendContentPiece, 'kind' | 'media' | 'body'>) {
  if (piece.kind === 'text' || piece.kind === 'voice') return ''
  const direct = (piece.media || '').trim()
  if (direct) {
    if (direct.startsWith('mock://')) {
      return DEMO_MEDIA_FALLBACK[piece.kind] || ''
    }
    return direct
  }
  const body = (piece.body || '').trim()
  if (isSendPieceMediaPath(body)) {
    if (body.startsWith('mock://')) return DEMO_MEDIA_FALLBACK[piece.kind] || ''
    return body
  }
  return DEMO_MEDIA_FALLBACK[piece.kind] || ''
}

/** 打开弹窗前补齐媒体地址，便于只读预览 */
export function normalizeSendContentPiece(item: SopSendContentPiece): SopSendContentPiece {
  if (item.kind === 'text' || item.kind === 'voice') return { ...item }
  const media = resolveSendPieceMedia(item)
  return media ? { ...item, media } : { ...item }
}

/**
 * 查看/审核弹窗：若仅有文本，补齐图片、视频、文件样例，与任务明细查看一致。
 */
export function ensureSendContentsWithMedia(pieces: SopSendContentPiece[]): SopSendContentPiece[] {
  const normalized = pieces.map((item) => normalizeSendContentPiece({ ...item }))
  const hasMedia = normalized.some(
    (p) => p.kind === 'image' || p.kind === 'video' || p.kind === 'file'
  )
  if (hasMedia) return normalized

  const text = normalized.find((p) => p.kind === 'text')
  const prefix = text?.id || `content-${Date.now()}`
  const textPiece: SopSendContentPiece = text
    ? { ...text, order: 1 }
    : {
        id: `${prefix}-text`,
        order: 1,
        kind: 'text',
        name: '文本',
        body: '',
        media: '',
        prompt: '',
        needReviewBeforeSend: true
      }

  return [
    textPiece,
    {
      id: `${prefix}-img`,
      order: 2,
      kind: 'image',
      name: '行情触达海报',
      body: '行情触达海报',
      media: DEMO_MEDIA_FALLBACK.image || '',
      prompt: '',
      needReviewBeforeSend: false
    },
    {
      id: `${prefix}-video`,
      order: 3,
      kind: 'video',
      name: '午盘解读短片',
      body: '午盘解读短片',
      media: DEMO_MEDIA_FALLBACK.video || '',
      prompt: '',
      needReviewBeforeSend: false
    },
    {
      id: `${prefix}-file`,
      order: 4,
      kind: 'file',
      name: '持仓复盘要点.pdf',
      body: '持仓复盘要点.pdf',
      media: DEMO_MEDIA_FALLBACK.file || '',
      prompt: '',
      needReviewBeforeSend: false
    }
  ]
}

export function sendPieceFromTemplateContent(
  item: SopTemplateTaskContent,
  order: number
): SopSendContentPiece | null {
  if (item.kind === 'voice' || item.deleted) return null
  const isText = item.kind === 'text'
  const preview = (item.rawContent ?? item.preview ?? '').trim()
  const media = isText ? '' : resolveSendPieceMedia({ kind: item.kind, media: '', body: preview })
  return {
    id: item.id || `content-${order}`,
    order,
    kind: item.kind,
    name: item.materialName || (isText ? '文本' : '附件'),
    body: isText ? preview : item.materialName || preview,
    media,
    prompt: '',
    materialId: item.materialId,
    needReviewBeforeSend: Boolean(item.needReviewBeforeSend)
  }
}

/** 素材库条目 → 审核发送内容块 */
export function sendPieceFromMaterial(mat: IntelliSopMaterial, order: number): SopSendContentPiece {
  const name = mat.title || mat.name
  const isText = mat.kind === 'text'
  return {
    id: `content-${mat.id}-${Date.now()}`,
    order,
    kind: mat.kind,
    name,
    body: mat.content,
    media: isText ? '' : mat.content,
    prompt: '',
    materialId: mat.id,
    needReviewBeforeSend: Boolean(mat.needReviewBeforeSend)
  }
}

/** 模板自定义发送内容 → 审核发送内容块 */
export function sendPieceFromCustom(
  item: SopTemplateTaskContent,
  order: number
): SopSendContentPiece | null {
  if (item.kind === 'voice') return null
  const raw = (item.rawContent ?? item.preview ?? '').trim()
  const isText = item.kind === 'text'
  return {
    id: item.id || `content-${Date.now()}`,
    order,
    kind: item.kind,
    name: item.materialName || (isText ? '自定义文本' : '未命名'),
    body: raw,
    media: isText ? '' : raw,
    prompt: '',
    materialId: item.materialId,
    needReviewBeforeSend: Boolean(item.needReviewBeforeSend)
  }
}

export function sendPieceDedupeKey(
  piece: Pick<SopSendContentPiece, 'kind' | 'name' | 'body' | 'media' | 'materialId'>
) {
  if (piece.materialId) return `mid:${piece.materialId}`
  return `${piece.kind}|${piece.name}|${piece.media || piece.body}`
}
