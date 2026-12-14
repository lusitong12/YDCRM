<template>
  <!-- 附件上传：图片 / 常见文档，本地读取为 data URL（原型用），限制数量与体积 -->
  <ElUpload
    :auto-upload="false"
    :limit="limit"
    :accept="ACCEPT"
    :disabled="disabled"
    :file-list="fileList"
    :on-change="onChange"
    :on-remove="onRemove"
    :on-exceed="onExceed"
  >
    <ElButton :disabled="disabled">上传附件</ElButton>
    <template v-if="tip" #tip>
      <div class="el-upload__tip">{{ tip }}</div>
    </template>
  </ElUpload>
</template>

<script setup lang="ts">
  import { ElMessage, type UploadUserFile } from 'element-plus'
  import { computed, ref, watch } from 'vue'
  import type { HomeworkContentFile } from '@/types/mini-program-ops'

  type UploadKind = 'image' | 'doc' | 'video'

  const ACCEPT_MAP: Record<UploadKind, string> = {
    image: '.jpg,.jpeg,.png,.gif,.webp',
    doc: '.pdf,.doc,.docx,.xls,.xlsx',
    video: '.mp4,.webm,.mov'
  }

  const props = withDefaults(
    defineProps<{
      modelValue: HomeworkContentFile[]
      /** 最多可上传数量 */
      limit?: number
      /** 控件下方提示文案 */
      tip?: string
      disabled?: boolean
      /** 允许的文件种类，默认图片+文档 */
      kinds?: UploadKind[]
    }>(),
    { limit: 3, tip: '', disabled: false, kinds: () => ['image', 'doc'] }
  )

  const ACCEPT = computed(() =>
    props.kinds.map((kind) => ACCEPT_MAP[kind]).join(',')
  )
  const MAX_SIZE = computed(() =>
    props.kinds.includes('video') ? 20 * 1024 * 1024 : 5 * 1024 * 1024
  )

  const emit = defineEmits<{ 'update:modelValue': [HomeworkContentFile[]] }>()

  const fileList = ref<UploadUserFile[]>([])

  /** 外部值变化（切换记录/重置弹窗）时同步内部列表，避免残留上一次的附件 */
  watch(
    () => props.modelValue,
    (files) => {
      const next = files || []
      const same =
        next.length === fileList.value.length &&
        next.every((file, index) => fileList.value[index]?.name === file.name)
      if (same) return
      fileList.value = next.map((file, index) => ({
        name: file.name,
        url: file.url,
        uid: -(index + 1)
      }))
    },
    { immediate: true }
  )

  function sync() {
    emit(
      'update:modelValue',
      fileList.value
        .filter((item) => !!item.url)
        .map((item) => ({ name: item.name, url: String(item.url) }))
    )
  }

  function isAllowedFile(raw: File) {
    const nameOk = (ext: string) => new RegExp(`\\.(${ext})$`, 'i').test(raw.name)
    const allowImage = props.kinds.includes('image')
    const allowDoc = props.kinds.includes('doc')
    const allowVideo = props.kinds.includes('video')
    const imageOk =
      allowImage && raw.type.startsWith('image/') && raw.type !== 'image/svg+xml'
    const docOk =
      allowDoc &&
      (raw.type === 'application/pdf' || nameOk('pdf|docx?|xlsx?'))
    const videoOk =
      allowVideo && (raw.type.startsWith('video/') || nameOk('mp4|webm|mov'))
    return imageOk || docOk || videoOk
  }

  function rejectUpload(uid: UploadUserFile['uid'], files: UploadUserFile[], message: string) {
    ElMessage.error(message)
    fileList.value = files.filter((item) => String(item.uid) !== String(uid))
  }

  function onExceed() {
    ElMessage.error(`最多上传 ${props.limit} 个附件`)
  }

  function onRemove(file: UploadUserFile) {
    fileList.value = fileList.value.filter((item) => item.uid !== file.uid)
    sync()
  }

  function onChange(file: UploadUserFile, files: UploadUserFile[]) {
    const raw = file.raw
    if (!raw) {
      fileList.value = files
      sync()
      return
    }
    if (!isAllowedFile(raw)) {
      rejectUpload(file.uid, files, '请上传允许的文件类型')
      return
    }
    if (raw.size > MAX_SIZE.value) {
      const mb = Math.round(MAX_SIZE.value / (1024 * 1024))
      rejectUpload(file.uid, files, `单个文件不能超过 ${mb}MB`)
      return
    }
    fileList.value = files
    const reader = new FileReader()
    reader.onload = () => {
      const target = fileList.value.find((item) => item.uid === file.uid)
      if (target) target.url = String(reader.result || '')
      sync()
    }
    reader.readAsDataURL(raw)
  }
</script>
