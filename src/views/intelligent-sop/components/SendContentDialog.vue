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
        />
        <template v-else-if="isMediaKind(item.kind) && !readonly">
          <SendContentMediaPreview
            v-if="item.media"
            :piece="item"
            compact
            :show-caption="false"
          />
          <div v-else class="empty-media">请上传媒体文件</div>
        </template>

        <div v-if="!readonly && canReplace(item.kind)" class="actions">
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
          <ElButton
            v-if="!canPrompt(item.kind)"
            :disabled="!undoOf(item.id).length"
            @click="rollback(item)"
          >
            回退上一步
          </ElButton>
        </div>

        <div v-if="!readonly && canPrompt(item.kind)" class="prompt">
          <span class="prompt-label">修改提示词</span>
          <ElInput
            v-model="item.prompt"
            type="textarea"
            :rows="3"
            :placeholder="MATERIAL_INSTRUCTION_PLACEHOLDER"
          />
          <MaterialInstructionPrompts v-model="item.prompt" :active="modelValue" />
          <div class="actions">
            <ElButton :loading="polishId === item.id" @click="polish(item)">润色提示词</ElButton>
            <ElButton type="primary" :loading="generateId === item.id" @click="generate(item)">
              一键生成并填入
            </ElButton>
            <ElButton :disabled="!undoOf(item.id).length" @click="rollback(item)"
              >回退上一步</ElButton
            >
          </div>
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
  </ElDialog>
</template>

<script setup lang="ts">
  import { ref, watch } from 'vue'
  import { ElMessage, type InputInstance, type UploadFile } from 'element-plus'
  import {
    fetchIntelliSopCommonPhrases,
    fetchIntelliSopMaterialGroups,
    fetchIntelliSopMaterials,
    polishIntelliSopMaterialInstruction
  } from '@/api/intelligent-sop'
  import { MATERIAL_INSTRUCTION_PLACEHOLDER } from '@/constants/intelligent-sop-material-instruction'
  import {
    INTELLI_MATERIAL_KIND_LABEL,
    type IntelliSopCommonPhrase,
    type IntelliSopMaterial,
    type IntelliSopMaterialGroup,
    type SopContentKind,
    type SopSendContentPiece
  } from '@/types/intelligent-sop'
  import { renderDynamicPhraseBody } from '@/utils/intelligent-sop-dynamic-param'
  import {
    normalizeSendContentPiece,
    sendPieceDedupeKey,
    sendPieceFromMaterial
  } from '@/utils/intelligent-sop-send-content'
  import MaterialInstructionPrompts from './MaterialInstructionPrompts.vue'
  import MaterialPickerDialog from './MaterialPickerDialog.vue'
  import SendContentMediaPreview from './SendContentMediaPreview.vue'
  import TextInsertToolbar from './TextInsertToolbar.vue'

  defineOptions({ name: 'SendContentDialog' })

  const props = defineProps<{
    modelValue: boolean
    readonly: boolean
    contents: SopSendContentPiece[]
  }>()

  const emit = defineEmits<{
    'update:modelValue': [boolean]
    confirm: [SopSendContentPiece[]]
  }>()

  type ContentSnap = { body: string; media: string; name: string }

  const local = ref<SopSendContentPiece[]>([])
  const undoMap = ref<Record<string, ContentSnap[]>>({})
  const polishId = ref('')
  const generateId = ref('')
  const materialPickerOpen = ref(false)
  const materialLoading = ref(false)
  const materials = ref<IntelliSopMaterial[]>([])
  const materialGroups = ref<IntelliSopMaterialGroup[]>([])
  const phrases = ref<IntelliSopCommonPhrase[]>([])
  const pieceInputRefs = ref<Record<string, InputInstance | null>>({})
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
        undoMap.value = {}
        materialPickerOpen.value = false
        return
      }
      sessionBlobs.clear()
      local.value = props.contents
        .filter((item) => item.kind !== 'voice')
        .map((item) => normalizeSendContentPiece({ ...item }))
      undoMap.value = {}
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
    return kind === 'image' || kind === 'video' || kind === 'file'
  }

  function canPrompt(kind: SopContentKind) {
    return kind === 'text' || kind === 'image'
  }

  function canReplace(kind: SopContentKind) {
    return isMediaKind(kind)
  }

  function canDelete(kind: SopContentKind) {
    return kind === 'video' || kind === 'file'
  }

  function acceptOf(kind: SopContentKind) {
    if (kind === 'image') return 'image/*'
    if (kind === 'video') return 'video/*'
    return '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt'
  }

  function undoOf(id: string) {
    return undoMap.value[id] ?? []
  }

  function pushUndo(item: SopSendContentPiece) {
    const snap = { body: item.body, media: item.media, name: item.name }
    undoMap.value = { ...undoMap.value, [item.id]: [...undoOf(item.id), snap] }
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
    pushUndo(item)
    dropSessionBlob(item.media)
    item.media = ''
    item.body = ''
  }

  function onUpload(item: SopSendContentPiece, file: UploadFile) {
    const raw = file.raw
    if (!raw) return
    pushUndo(item)
    dropSessionBlob(item.media)
    const url = URL.createObjectURL(raw)
    sessionBlobs.add(url)
    item.media = url
    item.name = raw.name
    item.body = raw.name
  }

  async function polish(item: SopSendContentPiece) {
    const raw = item.prompt.trim()
    if (!raw) {
      ElMessage.warning('请先输入修改提示词')
      return
    }
    polishId.value = item.id
    try {
      const kind = item.kind === 'image' ? 'image' : 'text'
      const res = await polishIntelliSopMaterialInstruction(raw, kind)
      item.prompt = res.data.instruction
      ElMessage.success('已润色，确认后点击一键生成并填入')
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '润色失败')
    } finally {
      polishId.value = ''
    }
  }

  function generatedBody(item: SopSendContentPiece, prompt: string) {
    if (item.kind === 'text') {
      return `【正文】${prompt}。保留合规提示，不新增收益承诺。`
    }
    return `已按「${prompt}」生成${kindLabel(item.kind)}「${item.name}」的发送说明。`
  }

  async function generate(item: SopSendContentPiece) {
    const prompt = item.prompt.trim()
    if (!prompt) {
      ElMessage.warning('请先输入或润色修改提示词')
      return
    }
    generateId.value = item.id
    pushUndo(item)
    item.body = generatedBody(item, prompt)
    generateId.value = ''
    ElMessage.success('已生成，可点回退撤销')
  }

  function rollback(item: SopSendContentPiece) {
    const stack = [...undoOf(item.id)]
    const prev = stack.pop()
    if (!prev) return
    if (item.media !== prev.media) dropSessionBlob(item.media)
    item.body = prev.body
    item.media = prev.media
    item.name = prev.name
    undoMap.value = { ...undoMap.value, [item.id]: stack }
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
