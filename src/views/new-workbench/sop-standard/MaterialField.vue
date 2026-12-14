<template>
  <!-- 引用走分类型弹框；自己添加默认一行，选类型后再填，可继续加行 -->
  <div class="material-field">
    <div class="actions">
      <ElButton @click="openLibrary">引用素材</ElButton>
    </div>
    <div v-if="cited.length" class="chips">
      <ElTag v-for="item in cited" :key="item.id" closable @close="removeCited(item.id)">
        <button
          v-if="item.kind !== 'text'"
          type="button"
          class="chip-file"
          @click="openPreview(item)"
        >
          {{ MATERIAL_KIND_LABEL[item.kind] }} · {{ item.name }}
        </button>
        <template v-else>{{ MATERIAL_KIND_LABEL[item.kind] }} · {{ item.name }}</template>
        <span class="source">引用</span>
      </ElTag>
    </div>
    <div v-for="row in rows" :key="row.key" class="compose-row">
      <div class="compose-tools">
        <ElSelect
          :model-value="row.kind"
          placeholder="选择类型"
          class="kind-select"
          @change="(value) => onKindChange(row, value)"
        >
          <ElOption
            v-for="item in kindOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </ElSelect>
        <ElButton v-if="rows.length > 1" link type="danger" @click="removeRow(row.key)"
          >删除</ElButton
        >
      </div>
      <MaterialRichText
        v-if="row.kind === 'text'"
        :model-value="row.content"
        @update:model-value="(value) => setText(row, value)"
      />
      <div v-else-if="row.kind" class="upload-line">
        <ElUpload
          :auto-upload="false"
          :show-file-list="false"
          :accept="acceptOf(row.kind)"
          :on-change="(file) => onRowFile(row, file)"
        >
          <ElButton>{{ row.fileName || `上传${MATERIAL_KIND_LABEL[row.kind]}` }}</ElButton>
        </ElUpload>
        <button v-if="row.content" type="button" class="file-preview" @click="previewRow(row)">
          <img v-if="row.kind === 'image'" :src="row.content" alt="" />
          <video v-else-if="row.kind === 'video'" :src="row.content" muted preload="metadata" />
          <span v-else>{{ row.fileName }}</span>
        </button>
      </div>
    </div>
    <div class="actions">
      <ElButton :disabled="rows.length >= 10" @click="addRow">添加一行</ElButton>
      <span class="source">{{ rows.length }}/10 行</span>
    </div>
    <ElDialog v-model="pickerVisible" title="引用素材" width="640px" append-to-body>
      <ElInput v-model="keyword" clearable placeholder="搜索素材名称" class="search" />
      <ElTabs v-model="activeKind">
        <ElTabPane
          v-for="item in kindOptions"
          :key="item.value"
          :label="item.label"
          :name="item.value"
        >
          <div v-if="item.value === 'text'" class="picker-list">
            <ElCheckbox
              v-for="material in libraryOf(item.value)"
              :key="material.id"
              :model-value="draftIds.includes(material.id)"
              @change="(checked) => togglePick(material.id, Boolean(checked))"
            >
              {{ material.name }}
            </ElCheckbox>
            <ElEmpty v-if="libraryOf(item.value).length === 0" description="暂无" />
          </div>
          <div v-else class="media-grid">
            <div v-for="material in libraryOf(item.value)" :key="material.id" class="media-card">
              <ElCheckbox
                :model-value="draftIds.includes(material.id)"
                @change="(checked) => togglePick(material.id, Boolean(checked))"
              >
                {{ material.name }}
              </ElCheckbox>
              <button type="button" class="media-file" @click="openPreview(material)">
                <img v-if="material.kind === 'image'" :src="material.content" alt="" />
                <video
                  v-else-if="material.kind === 'video'"
                  :src="material.content"
                  muted
                  preload="metadata"
                />
                <span v-else class="file-face">{{
                  fileLabel(material.content, material.name)
                }}</span>
              </button>
            </div>
            <ElEmpty v-if="libraryOf(item.value).length === 0" description="暂无" />
          </div>
        </ElTabPane>
      </ElTabs>
      <template #footer>
        <ElButton @click="pickerVisible = false">取消</ElButton>
        <ElButton type="primary" @click="applyLibrary">确定</ElButton>
      </template>
    </ElDialog>
    <ElDialog
      v-model="previewVisible"
      :title="previewItem?.name || '预览'"
      width="720px"
      append-to-body
    >
      <img
        v-if="previewItem?.kind === 'image'"
        :src="previewItem.content"
        class="preview-image"
        alt=""
      />
      <video
        v-else-if="previewItem?.kind === 'video'"
        :src="previewItem.content"
        class="preview-video"
        controls
      />
      <iframe
        v-else-if="previewItem?.kind === 'file'"
        :src="previewItem.content"
        class="preview-frame"
        title="文件预览"
      />
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import type { UploadFile } from 'element-plus'
  import { ElMessage } from 'element-plus'
  import {
    MATERIAL_KIND_LABEL,
    MATERIAL_LIBRARY,
    type MaterialKind,
    type SopMaterial
  } from '@/types/sop-standard'
  import MaterialRichText from './MaterialRichText.vue'

  interface DraftRow {
    key: string
    id: string
    kind: MaterialKind | ''
    name: string
    content: string
    fileName: string
  }

  const props = defineProps<{ modelValue: SopMaterial[] }>()
  const emit = defineEmits<{ 'update:modelValue': [SopMaterial[]] }>()

  const kindOptions = (Object.keys(MATERIAL_KIND_LABEL) as MaterialKind[]).map((value) => ({
    value,
    label: MATERIAL_KIND_LABEL[value]
  }))
  const rows = ref<DraftRow[]>([])
  const pickedIds = ref<string[]>([])
  const draftIds = ref<string[]>([])
  const pickerVisible = ref(false)
  const previewVisible = ref(false)
  const previewItem = ref<SopMaterial | null>(null)
  const activeKind = ref<MaterialKind>('text')
  const keyword = ref('')
  let rowSeq = 0
  let lastEmitted = ''

  const cited = computed(() => MATERIAL_LIBRARY.filter((item) => pickedIds.value.includes(item.id)))

  function libraryOf(kind: MaterialKind) {
    const word = keyword.value.trim()
    return MATERIAL_LIBRARY.filter(
      (item) => item.kind === kind && (!word || item.name.includes(word))
    )
  }

  function nextKey() {
    rowSeq += 1
    return `row-${rowSeq}`
  }

  function emptyRow(): DraftRow {
    return { key: nextKey(), id: '', kind: '', name: '', content: '', fileName: '' }
  }

  function signature(list: SopMaterial[]) {
    return list.map((item) => `${item.id}|${item.kind}|${item.name}|${item.content}`).join(';')
  }

  function plainText(html: string) {
    return html
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/g, '&')
      .trim()
  }

  function fileLabel(content: string, fallback: string) {
    if (!content || content.startsWith('blob:') || content.startsWith('data:')) return fallback
    return decodeURIComponent(content.split('/').pop() || fallback)
  }

  function toMaterial(row: DraftRow): SopMaterial | null {
    if (row.kind === 'text') {
      const text = plainText(row.content)
      if (!text) return null
      if (!row.id) row.id = nextKey()
      return {
        id: row.id,
        name: text.slice(0, 20),
        kind: 'text',
        source: 'upload',
        content: row.content
      }
    }
    if (!row.kind || !row.fileName || !row.content) return null
    if (!row.id) row.id = nextKey()
    return {
      id: row.id,
      name: row.fileName,
      kind: row.kind,
      source: 'upload',
      content: row.content
    }
  }

  function currentList() {
    const custom = rows.value
      .map((row) => toMaterial(row))
      .filter((item): item is SopMaterial => Boolean(item))
    return [...cited.value.map((item) => ({ ...item })), ...custom]
  }

  function publish() {
    const list = currentList()
    if (list.length > 10) {
      ElMessage.warning('一次最多 10 条素材')
      return
    }
    lastEmitted = signature(list)
    emit('update:modelValue', list)
  }

  function hydrate(list: SopMaterial[]) {
    pickedIds.value = list.filter((item) => item.source === 'library').map((item) => item.id)
    const uploads = list.filter((item) => item.source === 'upload')
    rows.value = uploads.length
      ? uploads.map((item) => ({
          key: item.id,
          id: item.id,
          kind: item.kind,
          name: '',
          content: item.content,
          fileName: item.kind === 'text' ? '' : item.name
        }))
      : [emptyRow()]
    lastEmitted = signature(currentList())
  }

  function acceptOf(kind: MaterialKind) {
    if (kind === 'image') return 'image/*'
    if (kind === 'video') return 'video/*'
    return '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip'
  }

  function onKindChange(row: DraftRow, value: MaterialKind) {
    if (row.content.startsWith('blob:')) URL.revokeObjectURL(row.content)
    row.kind = value
    row.id = ''
    row.name = ''
    row.content = ''
    row.fileName = ''
    publish()
  }

  function setText(row: DraftRow, value: string) {
    row.content = value
    publish()
  }

  function onRowFile(row: DraftRow, file: UploadFile) {
    const raw = file.raw
    if (!raw || !row.kind || row.kind === 'text') return
    if (raw.size > 20 * 1024 * 1024) {
      ElMessage.warning('单个文件不超过 20MB')
      return
    }
    if (row.content.startsWith('blob:')) URL.revokeObjectURL(row.content)
    row.fileName = raw.name
    row.content = URL.createObjectURL(raw)
    publish()
  }

  function openPreview(item: SopMaterial) {
    previewItem.value = item
    previewVisible.value = true
  }

  function previewRow(row: DraftRow) {
    if (!row.kind || row.kind === 'text' || !row.content) return
    openPreview({
      id: row.id || row.key,
      name: row.fileName || MATERIAL_KIND_LABEL[row.kind],
      kind: row.kind,
      source: 'upload',
      content: row.content
    })
  }

  function addRow() {
    if (rows.value.length >= 10) {
      ElMessage.warning('最多添加 10 行')
      return
    }
    rows.value.push(emptyRow())
  }

  function removeRow(key: string) {
    rows.value =
      rows.value.length === 1 ? [emptyRow()] : rows.value.filter((row) => row.key !== key)
    publish()
  }

  function removeCited(id: string) {
    pickedIds.value = pickedIds.value.filter((item) => item !== id)
    publish()
  }

  function openLibrary() {
    draftIds.value = pickedIds.value.slice()
    keyword.value = ''
    activeKind.value = 'text'
    pickerVisible.value = true
  }

  function togglePick(id: string, checked: boolean) {
    if (checked) {
      if (!draftIds.value.includes(id)) draftIds.value.push(id)
      return
    }
    draftIds.value = draftIds.value.filter((item) => item !== id)
  }

  function applyLibrary() {
    const customCount = rows.value.filter((row) => toMaterial(row)).length
    if (draftIds.value.length + customCount > 10) {
      ElMessage.warning('一次最多 10 条素材')
      return
    }
    pickedIds.value = draftIds.value.slice()
    pickerVisible.value = false
    publish()
  }

  watch(
    () => props.modelValue,
    (list) => {
      if (signature(list) === lastEmitted) return
      hydrate(list)
    },
    { immediate: true, deep: true }
  )
</script>

<style lang="scss" scoped>
  .actions {
    margin-bottom: 8px;
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 8px;
  }

  .source {
    margin-left: 4px;
    color: var(--el-text-color-secondary);
  }

  .compose-row {
    display: flex;
    flex-direction: column;
    flex-wrap: wrap;
    gap: 8px;
    align-items: stretch;
    margin-bottom: 8px;
  }

  .compose-tools,
  .upload-line {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  .kind-select {
    width: 120px;
  }

  .chip-file,
  .media-file,
  .file-preview {
    padding: 0;
    color: inherit;
    cursor: pointer;
    background: none;
    border: none;
  }

  .file-preview img,
  .file-preview video,
  .media-file img,
  .media-file video {
    display: block;
    width: 120px;
    height: 72px;
    object-fit: cover;
    border-radius: 4px;
  }

  .file-face {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 120px;
    height: 72px;
    padding: 8px;
    font-size: 12px;
    text-align: center;
    background: var(--el-fill-color-light);
    border-radius: 4px;
  }

  .media-grid {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-height: 180px;
    max-height: 360px;
    overflow: auto;
  }

  .preview-image,
  .preview-video,
  .preview-frame {
    display: block;
    width: 100%;
    max-height: 460px;
  }

  .preview-frame {
    height: 460px;
    border: none;
  }

  .search {
    margin-bottom: 12px;
  }

  .picker-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-height: 180px;
    max-height: 280px;
    overflow: auto;
  }
</style>
