/** 素材库 / 子任务发送：上传说明（原型 Mock） */

export const MATERIAL_SENSITIVE_HINT = '请不要使用黄暴等敏感词'

export const INTELLI_MATERIAL_IMAGE_UPLOAD_HINT = [
  '支持扩展名：.jpg, .png, .jpeg, 大小不超过 7 MB',
  MATERIAL_SENSITIVE_HINT
].join('\n')

/** 图片素材（1 张）上传提示，置于「上传图片素材」按钮下方 */
export const INTELLI_MATERIAL_IMAGE_ASSET_HINT = [
  INTELLI_MATERIAL_IMAGE_UPLOAD_HINT,
  '支持上传 1 张'
].join('\n')

/** 参考图（最多 5 张）上传提示，置于「上传参考图」按钮下方 */
export const INTELLI_MATERIAL_IMAGE_REF_HINT = [
  INTELLI_MATERIAL_IMAGE_UPLOAD_HINT,
  '支持上传 5 张'
].join('\n')

export const INTELLI_MATERIAL_VIDEO_UPLOAD_HINT = [
  '支持扩展名：.mp4, 大小不超过 20 MB',
  MATERIAL_SENSITIVE_HINT
].join('\n')

export const INTELLI_MATERIAL_FILE_UPLOAD_HINT = [
  '支持扩展名：.pdf, .doc, .docx, .xls, .xlsx, .ppt, .pptx, 大小不超过 20 MB',
  MATERIAL_SENSITIVE_HINT
].join('\n')
