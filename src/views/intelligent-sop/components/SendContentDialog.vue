<template>
  <ElDialog
    :model-value="modelValue"
    title="发送内容"
    width="760px"
    @close="emit('update:modelValue', false)"
  >
    <ElScrollbar max-height="560px">
      <div v-for="item in local" :key="item.id" class="piece">
        <div class="piece-head">
          <span class="piece-title">内容{{ item.order }}</span>
          <ElTag size="small" effect="plain">{{ kindLabel(item.kind) }}</ElTag>
          <ElTag size="small" :type="item.needReviewBeforeSend ? 'warning' : 'info'" effect="plain">
            {{ item.needReviewBeforeSend ? '需审核' : '无需审核' }}
          </ElTag>
          <ElButton
            v-if="!readonly"
            link
            type="danger"
            class="piece-del"
            @click="removePiece(item.id)"
          >
            删除
          </ElButton>
        </div>

        <template v-if="item.kind === 'text' && !readonly">
          <TextInsertToolbar v-model="item.body" :get-textarea="() => getPieceTextarea(item.id)" />
          <ElInput
            :ref="(el) => setPieceInputRef(item.id, el)"
            v-model="item.body"
            type="textarea"
            :rows="4"
            placeholder="编辑发送文本"
          />
          <div class="render-preview">
            <span class="prompt-label">渲染预览</span>
            <pre class="param-preview-box">{{ renderBody(item.body) }}</pre>
          </div>
        </template>
        <template v-else-if="item.kind === 'text'">
          <p class="text-card">{{ renderBody(item.body) }}</p>
        </template>
        <SendContentMediaPreview
          v-else-if="isMediaKind(item.kind) && readonly"
          :piece="item"
          :show-caption="Boolean(item.name)"
          :allow-download="allowDownload"
        />
        <template v-else-if="item.kind === 'image' && !readonly">
          <span class="prompt-label">图片素材</span>
          <div class="actions">
            <ElUpload
              action="#"
              :auto-upload="false"
              :show-file-list="false"
              accept=".jpg,.jpeg,.png"
              @change="(file) => onImageAssetUpload(item, file)"
            >
              <ElButton>{{ item.media ? '更换图片素材' : '上传图片素材' }}</ElButton>
            </ElUpload>
            <ElButton v-if="item.media" link type="danger" @click="removeImageAsset(item)">
              删除
            </ElButton>
            <ElTag v-if="item.aigcLabeled" size="small" type="warning">含 AIGC 标识</ElTag>
          </div>
          <SendContentMediaPreview
            v-if="item.media"
            :piece="item"
            compact
            :show-caption="false"
            :allow-download="false"
          />
          <div v-else class="empty-media">
            仅支持 1 张发送用图；可点下方「问问小源」由 AI 助手生成后填入
          </div>
        </template>
        <template v-else-if="isMediaKind(item.kind) && !readonly">
          <SendContentMediaPreview
            v-if="item.media"
            :piece="item"
            compact
            :show-caption="false"
            :allow-download="false"
          />
          <div v-else class="empty-media">请上传媒体文件</div>
        </template>

        <div v-if="!readonly && canReplace(item.kind) && item.kind !== 'image'" class="actions">
          <ElButton v-if="canDelete(item.kind) && item.media" @click="removeMedia(item)"
            >删除媒体</ElButton
          >
          <ElUpload
            action="#"
            :auto-upload="false"
            :show-file-list="false"
            :accept="acceptOf(item.kind)"
            @change="onUpload(item, $event)"
          >
            <ElButton>重新上传</ElButton>
          </ElUpload>
        </div>

        <div v-if="!readonly && canPrompt(item.kind)" class="ai-entry">
          <ElButton type="primary" plain @click="openAiChat(item)">
            <ElIcon class="ai-entry__icon" :size="14"><MagicStick /></ElIcon>
            问问小源
          </ElButton>
          <span class="ai-entry__tip">
            {{
              item.kind === 'image'
                ? '点开从右侧划出 AI 助手：可上传参考图、多轮对话生成图片，确认后回填到上方「图片素材」并自动打 AIGC 标识。'
                : '点开从右侧划出 AI 助手：说清要写什么，多轮对话产出文案，确认后回填到上方正文。'
            }}
          </span>
        </div>
      </div>

      <div v-if="!readonly" class="add-panel">
        <ElButton plain :loading="materialLoading" @click="openMaterialPicker">引用素材</ElButton>
      </div>
    </ElScrollbar>
    <template #footer>
      <ElButton @click="emit('update:modelValue', false)">{{
        readonly ? '关闭' : '取消'
      }}</ElButton>
      <ElButton v-if="!readonly" type="primary" @click="confirm">确认审核</ElButton>
    </template>

    <MaterialPickerDialog
      v-model="materialPickerOpen"
      :materials="materials"
      :groups="materialGroups"
      @picked="onMaterialsPicked"
    />

    <AskXiaoyuanDrawer v-model="aiChatVisible" :kind="aiChatKind" @confirm="onAiConfirm" />
  </ElDialog>
</template>

<script setup lang="ts">
  import { ref, watch } from 'vue'
  import { ElMessage, type InputInstance, type UploadFile } from 'element-plus'
  import { MagicStick } from '@element-plus/icons-vue'
  import {
    fetchIntelliSopCommonPhrases,
    fetchIntelliSopMaterialGroups,
    fetchIntelliSopMaterials
  } from '@/api/intelligent-sop'
  import {
    INTELLI_MATERIAL_KIND_LABEL,
    type IntelliSopCommonPhrase,
    type IntelliSopMaterial,
    type IntelliSopMaterialGroup,
    type SopContentKind,
    type SopSendContentPiece
  } from '@/types/intelligent-sop'
  import type { HarnessCandidate, HarnessMaterialKind } from '@/types/intelligent-sop-harness'
  import { renderDynamicPhraseBody } from '@/utils/intelligent-sop-dynamic-param'
  import {
    normalizeSendContentPiece,
    sendPieceDedupeKey,
    sendPieceFromMaterial
  } from '@/utils/intelligent-sop-send-content'
  import AskXiaoyuanDrawer from './AskXiaoyuanDrawer.vue'
  import MaterialPickerDialog from './MaterialPickerDialog.vue'
  import SendContentMediaPreview from './SendContentMediaPreview.vue'
  import TextInsertToolbar from './TextInsertToolbar.vue'

  defineOptions({ name: 'SendContentDialog' })

  const props = withDefaults(
    defineProps<{
      modelValue: boolean
      readonly: boolean
      contents: SopSendContentPiece[]
      /** 只读查看时是否允许下载素材（待审核/报表默认否） */
      allowDownload?: boolean
    }>(),
    { allowDownload: true }
  )

  const emit = defineEmits<{
    'update:modelValue': [boolean]
    confirm: [SopSendContentPiece[]]
  }>()

  const local = ref<SopSendContentPiece[]>([])
  const materialPickerOpen = ref(false)
  const materialLoading = ref(false)
  const materials = ref<IntelliSopMaterial[]>([])
  const materialGroups = ref<IntelliSopMaterialGroup[]>([])
  const phrases = ref<IntelliSopCommonPhrase[]>([])
  const pieceInputRefs = ref<Record<string, InputInstance | null>>({})
  /** AI 助手（问问小源）抽屉：当前正在改写的发送内容块 */
  const aiChatVisible = ref(false)
  const aiChatKind = ref<HarnessMaterialKind>('text')
  const aiTargetId = ref('')
  /** 本会话 createObjectURL；取消关闭时释放；确认时 clear 不 revoke，交给外层持有 */
  const sessionBlobs = new Set<string>()

  function setPieceInputRef(id: string, el: unknown) {
    pieceInputRefs.value[id] = (el as InputInstance | null) ?? null
  }

  function getPieceTextarea(id: string) {
    return pieceInputRefs.value[id]?.textarea ?? null
  }

  function renderBody(body: string) {
    return renderDynamicPhraseBody(body || '', phrases.value)
  }

  async function loadPhrases() {
    try {
      const res = await fetchIntelliSopCommonPhrases()
      phrases.value = res.data
    } catch {
      phrases.value = []
    }
  }

  function revokeSessionBlobs() {
    sessionBlobs.forEach((url) => URL.revokeObjectURL(url))
    sessionBlobs.clear()
  }

  watch(
    () => props.modelValue,
    (open) => {
      if (!open) {
        revokeSessionBlobs()
        local.value = []
        materialPickerOpen.value = false
        aiChatVisible.value = false
        aiTargetId.value = ''
        return
      }
      sessionBlobs.clear()
      local.value = props.contents.map((item) => normalizeSendContentPiece({ ...item }))
      void loadPhrases()
    }
  )

  function kindLabel(kind: SopContentKind) {
    if (kind in INTELLI_MATERIAL_KIND_LABEL) {
      return INTELLI_MATERIAL_KIND_LABEL[kind as keyof typeof INTELLI_MATERIAL_KIND_LABEL]
    }
    return '内容'
  }

  function isMediaKind(kind: SopContentKind) {
    return kind === 'image' || kind === 'video' || kind === 'file' || kind === 'voice'
  }

  function canPrompt(kind: SopContentKind) {
    return kind === 'text' || kind === 'image'
  }

  function canReplace(kind: SopContentKind) {
    return isMediaKind(kind)
  }

  function canDelete(kind: SopContentKind) {
    return kind === 'video' || kind === 'file' || kind === 'voice'
  }

  function acceptOf(kind: SopContentKind) {
    if (kind === 'image') return 'image/*'
    if (kind === 'video') return 'video/*'
    if (kind === 'voice') return 'audio/*,.mp3,.wav,.m4a'
    return '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt'
  }

  function renumber() {
    local.value.forEach((item, index) => {
      item.order = index + 1
    })
  }

  function removePiece(id: string) {
    const target = local.value.find((item) => item.id === id)
    if (target) dropSessionBlob(target.media)
    local.value = local.value.filter((item) => item.id !== id)
    renumber()
  }

  function pushPiece(piece: SopSendContentPiece) {
    local.value.push({ ...piece, order: local.value.length + 1 })
    renumber()
  }

  async function openMaterialPicker() {
    materialLoading.value = true
    try {
      if (!materials.value.length) {
        const [mat, grp] = await Promise.all([
          fetchIntelliSopMaterials(),
          fetchIntelliSopMaterialGroups()
        ])
        materials.value = mat.data
        materialGroups.value = grp.data
      }
      materialPickerOpen.value = true
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '加载素材失败')
    } finally {
      materialLoading.value = false
    }
  }

  function onMaterialsPicked(items: IntelliSopMaterial[]) {
    if (!items.length) return
    const existingKeys = new Set(local.value.map(sendPieceDedupeKey))
    let added = 0
    let skipped = 0
    for (const mat of items) {
      const piece = sendPieceFromMaterial(mat, local.value.length + 1)
      const key = sendPieceDedupeKey(piece)
      if (existingKeys.has(key)) {
        skipped++
        continue
      }
      pushPiece(piece)
      existingKeys.add(key)
      added++
    }
    if (added) ElMessage.success(`已引用 ${added} 条素材`)
    if (skipped) ElMessage.info(`已跳过 ${skipped} 条重复内容`)
  }

  function dropSessionBlob(url: string) {
    if (!sessionBlobs.has(url)) return
    URL.revokeObjectURL(url)
    sessionBlobs.delete(url)
  }

  function removeMedia(item: SopSendContentPiece) {
    dropSessionBlob(item.media)
    item.media = ''
    item.body = ''
  }

  function onUpload(item: SopSendContentPiece, file: UploadFile) {
    const raw = file.raw
    if (!raw) return
    dropSessionBlob(item.media)
    const url = URL.createObjectURL(raw)
    sessionBlobs.add(url)
    item.media = url
    item.name = raw.name
    item.body = raw.name
  }

  function onImageAssetUpload(item: SopSendContentPiece, file: UploadFile) {
    const raw = file.raw
    if (!raw) return
    if (item.media) dropSessionBlob(item.media)
    const url = URL.createObjectURL(raw)
    sessionBlobs.add(url)
    item.media = url
    item.name = raw.name
    item.body = raw.name
    item.aigcLabeled = false
    ElMessage.success('已上传图片素材')
  }

  function removeImageAsset(item: SopSendContentPiece) {
    if (item.media) dropSessionBlob(item.media)
    item.media = ''
    item.name = ''
    item.body = ''
    item.aigcLabeled = false
  }

  /** 打开「问问小源」AI 助手：按内容类型进入图片处理 / 文案润色 */
  function openAiChat(item: SopSendContentPiece) {
    aiTargetId.value = item.id
    aiChatKind.value = item.kind === 'image' ? 'image' : 'text'
    aiChatVisible.value = true
  }

  /** AI 助手「确认回填」：文本→正文；图片→图片素材（并打 AIGC 标识） */
  function onAiConfirm(candidate: HarnessCandidate) {
    const item = local.value.find((row) => row.id === aiTargetId.value)
    if (!item) {
      aiChatVisible.value = false
      return
    }
    if (candidate.kind === 'text') {
      item.body = candidate.content
      ElMessage.success(`已回填到内容${item.order}正文`)
    } else {
      if (item.media) dropSessionBlob(item.media)
      item.media = candidate.content
      item.name = item.name || 'AI 生成图片'
      item.body = item.name
      item.aigcLabeled = true
      ElMessage.success(`已回填到内容${item.order}图片素材`)
    }
    aiChatVisible.value = false
  }

  function confirm() {
    if (!local.value.length) {
      ElMessage.warning('请至少保留一条发送内容')
      return
    }
    const emptyText = local.value.find((item) => item.kind === 'text' && !item.body.trim())
    if (emptyText) {
      ElMessage.warning(`内容${emptyText.order}文本不能为空`)
      return
    }
    const emptyMedia = local.value.find((item) => isMediaKind(item.kind) && !item.media)
    if (emptyMedia) {
      ElMessage.warning(`内容${emptyMedia.order}请先上传媒体文件`)
      return
    }
    emit(
      'confirm',
      local.value.map((item) => ({ ...item }))
    )
  }
</script>

<style lang="scss" scoped>
  @use './send-content-dialog.scss';
</style>
