<template>
  <div class="media-preview" :class="{ 'media-preview--compact': compact }">
    <template v-if="piece.kind === 'image'">
      <ElImage
        v-if="src"
        :src="src"
        :preview-src-list="[src]"
        preview-teleported
        fit="contain"
        class="media-preview__image"
      >
        <template #error>
          <div class="media-preview__fallback">
            <ElIcon :size="28"><Picture /></ElIcon>
            <span>图片无法预览</span>
          </div>
        </template>
      </ElImage>
      <div v-else class="media-preview__empty">暂无图片</div>
    </template>

    <template v-else-if="piece.kind === 'video'">
      <div v-if="src" class="media-preview__video-shell" :class="{ 'is-playing': videoReady }">
        <video
          class="media-preview__video"
          :src="src"
          controls
          playsinline
          preload="metadata"
          @loadeddata="videoReady = true"
        />
        <div v-if="!videoReady" class="media-preview__video-mask">
          <ElIcon :size="32"><VideoPlay /></ElIcon>
          <span>视频加载中…</span>
        </div>
      </div>
      <div v-else class="media-preview__empty">暂无视频</div>
    </template>

    <template v-else-if="piece.kind === 'file'">
      <div class="media-preview__file">
        <div class="media-preview__file-icon" aria-hidden="true">
          <ElIcon :size="compact ? 22 : 28"><Document /></ElIcon>
        </div>
        <div class="media-preview__file-meta">
          <span class="media-preview__file-name">{{ piece.name || '附件' }}</span>
          <span v-if="fileHint" class="media-preview__file-hint">{{ fileHint }}</span>
        </div>
        <div v-if="src" class="media-preview__file-actions">
          <ElButton type="primary" link @click="openFile">打开</ElButton>
          <ElButton
            v-if="allowDownload"
            link
            :href="src"
            download
            target="_blank"
            rel="noopener"
          >
            下载
          </ElButton>
        </div>
        <span v-else class="media-preview__file-missing">暂无文件</span>
      </div>
    </template>

    <template v-else-if="piece.kind === 'voice'">
      <div class="media-preview__voice">
        <div class="media-preview__file-icon" aria-hidden="true">
          <ElIcon :size="compact ? 22 : 28"><Microphone /></ElIcon>
        </div>
        <div class="media-preview__file-meta">
          <span class="media-preview__file-name">{{ piece.name || '语音' }}</span>
          <span v-if="!playableSrc" class="media-preview__file-hint">语音素材（原型示意）</span>
        </div>
        <audio
          v-if="playableSrc"
          class="media-preview__audio"
          :src="playableSrc"
          controls
          preload="metadata"
        />
      </div>
    </template>

    <p v-if="showCaption" class="media-preview__caption">{{ piece.name }}</p>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { Document, Microphone, Picture, VideoPlay } from '@element-plus/icons-vue'
  import type { SopSendContentPiece } from '@/types/intelligent-sop'
  import { resolveSendPieceMedia } from '@/utils/intelligent-sop-send-content'

  defineOptions({ name: 'SendContentMediaPreview' })

  const props = withDefaults(
    defineProps<{
      piece: SopSendContentPiece
      compact?: boolean
      showCaption?: boolean
      /** 待审核/报表查看时禁止下载 */
      allowDownload?: boolean
    }>(),
    { compact: false, showCaption: true, allowDownload: true }
  )

  const videoReady = ref(false)

  const src = computed(() => resolveSendPieceMedia(props.piece))

  /** mock:// 语音无真实文件，不挂 audio，避免空白控件 */
  const playableSrc = computed(() => {
    const url = src.value
    if (!url || url.startsWith('mock://')) return ''
    return url
  })

  const fileHint = computed(() => {
    const name = props.piece.name || ''
    const m = name.match(/\.([a-z0-9]+)$/i)
    if (m) return m[1].toUpperCase()
    if (src.value?.includes('.pdf')) return 'PDF'
    return ''
  })

  watch(
    () => props.piece.id,
    () => {
      videoReady.value = false
    }
  )

  function openFile() {
    const url = src.value
    if (!url) return
    window.open(url, '_blank', 'noopener,noreferrer')
  }
</script>

<style lang="scss" scoped>
  @use './send-content-dialog.scss';
</style>