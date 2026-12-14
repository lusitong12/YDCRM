<template>
  <div class="crm-list-page material-lib">
    <div class="lib-layout">
      <MaterialGroupSidebar
        :groups="groups"
        :active-id="activeGroupId"
        @select="activeGroupId = $event"
        @changed="load"
      />
      <ElCard shadow="never" class="list-card">
        <ElTabs v-model="tab">
          <ElTabPane label="文本话术" name="text" />
          <ElTabPane label="图片" name="image" />
          <ElTabPane label="视频" name="video" />
          <ElTabPane label="文件" name="file" />
          <ElTabPane label="动态文案" name="phrase" />
        </ElTabs>
        <CommonPhrasePane v-if="tab === 'phrase'" @changed="reloadPhrases" />
        <div v-if="tab !== 'phrase'" class="table-toolbar">
          <div class="left">
            <ElInput v-model="titleSearch" placeholder="素材标题" clearable style="width: 200px" />
            <ElButton :disabled="!selectedIds.length" @click="batchStatus('enabled')"
              >批量启用</ElButton
            >
            <ElButton :disabled="!selectedIds.length" @click="batchStatus('disabled')"
              >批量禁用</ElButton
            >
          </div>
          <ElButton type="primary" @click="openCreate"
            >新增{{ INTELLI_MATERIAL_KIND_LABEL[tab] }}</ElButton
          >
        </div>
        <ElTable
          v-if="tab !== 'phrase'"
          v-loading="loading"
          :data="filtered"
          max-height="400"
          row-key="id"
          @selection-change="onSelectionChange"
        >
          <ElTableColumn type="selection" width="44" />
          <ElTableColumn prop="groupName" label="分组" width="100" show-overflow-tooltip />
          <ElTableColumn prop="title" label="素材标题" min-width="140" show-overflow-tooltip />
          <ElTableColumn label="当前有效SOP引用" min-width="180">
            <template #default="{ row }">
              <template v-if="row.activeSopRefs?.length">
                <ElTag
                  v-for="ref in row.activeSopRefs"
                  :key="ref.sopId"
                  size="small"
                  effect="plain"
                  class="sop-ref-tag"
                >
                  {{ ref.sopName }}
                </ElTag>
              </template>
              <span v-else class="muted">—</span>
            </template>
          </ElTableColumn>
          <ElTableColumn label="是否审核" width="96" align="center">
            <template #default="{ row }">
              <ElTag size="small" :type="row.needReviewBeforeSend ? 'warning' : 'info'">
                {{ row.needReviewBeforeSend ? '是' : '否' }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn label="状态" width="72">
            <template #default="{ row }">
              <ElTag :type="row.status === 'enabled' ? 'success' : 'info'" size="small">
                {{ enableLabel(row.status) }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn v-if="tab === 'image'" label="处理方式" width="96">
            <template #default>{{ IMAGE_PATH_LABEL.edit }}</template>
          </ElTableColumn>
          <ElTableColumn label="预览" min-width="160">
            <template #default="{ row }">
              <ElImage
                v-if="row.kind === 'image'"
                :src="row.content"
                :preview-src-list="[row.content]"
                preview-teleported
                fit="contain"
                class="thumb thumb--click"
              />
              <button v-else type="button" class="preview-hit" @click="openPreview(row)">
                <span
                  v-if="row.kind === 'video' || row.kind === 'file'"
                  class="asset-preview asset-preview--link"
                >
                  {{ assetFileName(row.content) }}
                </span>
                <span v-else class="text-preview">{{
                  bodyPreview(renderContent(row.content))
                }}</span>
              </button>
            </template>
          </ElTableColumn>
          <ElTableColumn
            prop="updatedBy"
            label="更新人（所在部门）"
            min-width="140"
            show-overflow-tooltip
          />
          <ElTableColumn prop="updatedAt" label="更新时间" width="140" />
          <ElTableColumn label="操作" width="220" fixed="right">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openEdit(row)">编辑</ElButton>
              <ElButton link type="primary" @click="openCopy(row)">复制</ElButton>
              <ElButton
                link
                type="danger"
                :disabled="Boolean(row.activeSopRefs?.length)"
                @click="removeMaterial(row)"
              >
                删除
              </ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
      </ElCard>
    </div>

    <ElDialog v-model="textVisible" :title="materialDialogTitle" width="760px" destroy-on-close>
      <ElForm label-width="96px">
        <ElFormItem label="素材标题" required>
          <ElInput v-model="editing.title" />
        </ElFormItem>
        <ElFormItem label="所属分组">
          <ElSelect v-model="editing.groupId" style="width: 100%">
            <ElOption v-for="g in groups" :key="g.id" :label="g.name" :value="g.id" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="是否审核" required>
          <ElRadioGroup v-model="editing.needReviewBeforeSend">
            <ElRadio :value="true">是</ElRadio>
            <ElRadio :value="false">否</ElRadio>
          </ElRadioGroup>
          <span class="field-hint">选「是」则执行时审核确认后发送；选「否」则到点直发</span>
        </ElFormItem>
        <ElFormItem label="正文">
          <TextInsertToolbar v-model="editing.content" :get-textarea="getTextBodyTextarea" />
          <ElInput
            ref="textBodyInputRef"
            v-model="editing.content"
            type="textarea"
            :rows="10"
            placeholder="请输入正文"
          />
        </ElFormItem>
        <ElFormItem label="渲染预览">
          <pre class="param-preview-box">{{ renderedEditingContent }}</pre>
        </ElFormItem>
        <ElFormItem label="修改提示词">
          <ElInput
            v-model="instruction"
            type="textarea"
            :rows="3"
            :placeholder="MATERIAL_INSTRUCTION_PLACEHOLDER"
          />
          <MaterialInstructionPrompts v-model="instruction" :active="textVisible" />
          <div class="ai-actions">
            <ElButton :loading="polishLoading" @click="polishInstruction('text')"
              >润色提示词</ElButton
            >
            <ElButton type="primary" :loading="aiLoading" @click="runTextAi"
              >一键生成并填入</ElButton
            >
            <ElButton :disabled="!contentUndoStack.length" @click="rollbackContent"
              >回退上一步</ElButton
            >
          </div>
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="textVisible = false">取消</ElButton>
        <ElButton type="primary" @click="save">保存到素材库</ElButton>
      </template>
    </ElDialog>

    <ElDialog v-model="imageVisible" :title="materialDialogTitle" width="700px" destroy-on-close>
      <ElForm label-width="108px">
        <ElFormItem label="素材标题" required>
          <ElInput v-model="editing.title" />
        </ElFormItem>
        <ElFormItem label="所属分组">
          <ElSelect v-model="editing.groupId" style="width: 100%">
            <ElOption v-for="g in groups" :key="g.id" :label="g.name" :value="g.id" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="是否审核" required>
          <ElRadioGroup v-model="editing.needReviewBeforeSend">
            <ElRadio :value="true">是</ElRadio>
            <ElRadio :value="false">否</ElRadio>
          </ElRadioGroup>
          <span class="field-hint">选「是」则执行时审核确认后发送；选「否」则到点直发</span>
        </ElFormItem>
        <ElFormItem label="处理方式">
          <span>{{ IMAGE_PATH_LABEL.edit }}</span>
          <p class="path-hint">{{ IMAGE_PATH_HINT.edit }}</p>
        </ElFormItem>
        <ElFormItem label="底图">
          <p class="upload-format-hint">{{ INTELLI_MATERIAL_IMAGE_UPLOAD_HINT }}</p>
          <div class="image-upload-row">
            <ElUpload
              action="#"
              :auto-upload="false"
              :show-file-list="false"
              accept=".jpg,.jpeg,.png"
              @change="onImageUpload"
            >
              <ElButton>上传</ElButton>
            </ElUpload>
            <div v-if="editing.content" class="image-preview-wrap">
              <ElImage
                :src="editing.content"
                :preview-src-list="[editing.content]"
                preview-teleported
                fit="contain"
                class="preview preview--click"
              />
              <ElButton class="image-preview-del" type="danger" link @click="clearImage">
                删除
              </ElButton>
            </div>
          </div>
        </ElFormItem>
        <ElFormItem label="修改提示词">
          <ElInput
            v-model="imgInstruction"
            type="textarea"
            :rows="3"
            :placeholder="MATERIAL_INSTRUCTION_PLACEHOLDER"
          />
          <MaterialInstructionPrompts v-model="imgInstruction" :active="imageVisible" />
          <div class="ai-actions">
            <ElButton :loading="polishLoading" @click="polishInstruction('image')"
              >润色提示词</ElButton
            >
            <ElButton type="primary" :loading="aiLoading" @click="runImageAi"
              >一键生成并填入</ElButton
            >
            <ElButton :disabled="!contentUndoStack.length" @click="rollbackContent"
              >回退上一步</ElButton
            >
          </div>
          <p v-if="imageAiNote" class="ai-note">{{ imageAiNote }}</p>
          <ElTag v-if="editing.aigcLabeled" type="warning" size="small">含 AIGC 标识</ElTag>
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="imageVisible = false">取消</ElButton>
        <ElButton type="primary" @click="save">保存到素材库</ElButton>
      </template>
    </ElDialog>

    <ElDialog
      v-model="assetMaintainVisible"
      :title="materialDialogTitle"
      width="560px"
      destroy-on-close
    >
      <ElForm label-width="108px">
        <ElFormItem label="素材标题" required>
          <ElInput v-model="editing.title" />
        </ElFormItem>
        <ElFormItem label="所属分组">
          <ElSelect v-model="editing.groupId" style="width: 100%">
            <ElOption v-for="g in groups" :key="g.id" :label="g.name" :value="g.id" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="是否审核" required>
          <ElRadioGroup v-model="editing.needReviewBeforeSend">
            <ElRadio :value="true">是</ElRadio>
            <ElRadio :value="false">否</ElRadio>
          </ElRadioGroup>
          <span class="field-hint">选「是」则执行时审核确认后发送；选「否」则到点直发</span>
        </ElFormItem>
        <ElFormItem :label="editing.kind === 'video' ? '视频文件' : '附件'">
          <p class="upload-format-hint">{{ assetUploadHint }}</p>
          <div class="asset-upload-row">
            <ElUpload
              class="asset-upload-trigger"
              action="#"
              :auto-upload="false"
              :show-file-list="false"
              @change="onAssetUpload"
            >
              <ElButton>上传</ElButton>
            </ElUpload>
            <button
              v-if="editing.content"
              type="button"
              class="uploaded-file-link"
              @click="openPreview(editing)"
            >
              {{ assetFileName(editing.content) }}
            </button>
          </div>
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="assetMaintainVisible = false">取消</ElButton>
        <ElButton type="primary" @click="save">保存到素材库</ElButton>
      </template>
    </ElDialog>

    <ElDialog
      v-model="previewVisible"
      :title="previewRow ? `预览 · ${previewRow.title}` : '素材预览'"
      width="720px"
      class="material-preview-dialog"
      destroy-on-close
    >
      <template v-if="previewRow">
        <pre v-if="previewRow.kind === 'text'" class="preview-body preview-body--text">{{
          renderContent(previewRow.content)
        }}</pre>
        <ElImage
          v-else-if="previewRow.kind === 'image'"
          :src="previewRow.content"
          :preview-src-list="[previewRow.content]"
          preview-teleported
          fit="contain"
          class="preview-body preview-body--image"
        />
        <div v-else-if="previewRow.kind === 'video'" class="preview-body preview-body--asset">
          <p class="preview-asset-name">{{ assetFileName(previewRow.content) }}</p>
          <p class="preview-asset-meta">视频附件</p>
        </div>
        <div v-else class="preview-body preview-body--asset">
          <p class="preview-asset-name">{{ assetFileName(previewRow.content) }}</p>
          <p class="preview-asset-meta">文件附件</p>
        </div>
      </template>
    </ElDialog>

    <MaterialCopyDialog
      v-model:visible="copyVisible"
      v-model:source="copySource"
      :groups="groups"
      @done="load"
    />
  </div>
</template>

<script setup lang="ts">
  defineOptions({ name: 'IntelligentSopMaterialLibraryPane' })

  import { computed, onMounted, reactive, ref } from 'vue'
  import { ElMessage, ElMessageBox, type InputInstance } from 'element-plus'
  import {
    aiEditIntelliSopMaterialImage,
    aiTuneIntelliSopMaterialText,
    polishIntelliSopMaterialInstruction,
    batchIntelliSopMaterialStatus,
    deleteIntelliSopMaterial,
    fetchIntelliSopCommonPhrases,
    fetchIntelliSopMaterialGroups,
    fetchIntelliSopMaterials,
    saveIntelliSopMaterial
  } from '@/api/intelligent-sop'
  import { MATERIAL_INSTRUCTION_PLACEHOLDER } from '@/constants/intelligent-sop-material-instruction'
  import {
    INTELLI_MATERIAL_FILE_UPLOAD_HINT,
    INTELLI_MATERIAL_IMAGE_UPLOAD_HINT,
    INTELLI_MATERIAL_VIDEO_UPLOAD_HINT
  } from '@/constants/intelligent-sop-material-upload'
  import type {
    IntelliSopCommonPhrase,
    IntelliSopMaterial,
    IntelliSopMaterialGroup,
    MaterialKind,
    MaterialLibraryTab
  } from '@/types/intelligent-sop'
  import {
    IMAGE_PATH_HINT,
    IMAGE_PATH_LABEL,
    INTELLI_MATERIAL_KIND_LABEL,
    MATERIAL_ENABLE_LABEL
  } from '@/types/intelligent-sop'
  import { renderDynamicPhraseBody } from '@/utils/intelligent-sop-dynamic-param'
  import CommonPhrasePane from './components/CommonPhrasePane.vue'
  import MaterialCopyDialog from './components/MaterialCopyDialog.vue'
  import MaterialGroupSidebar from './components/MaterialGroupSidebar.vue'
  import MaterialInstructionPrompts from './components/MaterialInstructionPrompts.vue'
  import TextInsertToolbar from './components/TextInsertToolbar.vue'

  const loading = ref(false)
  const aiLoading = ref(false)
  const polishLoading = ref(false)
  const list = ref<IntelliSopMaterial[]>([])
  const groups = ref<IntelliSopMaterialGroup[]>([])
  const phrases = ref<IntelliSopCommonPhrase[]>([])
  const activeGroupId = ref('')
  const titleSearch = ref('')
  const tab = ref<MaterialLibraryTab>('text')
  const selectedIds = ref<string[]>([])
  const textBodyInputRef = ref<InputInstance>()
  const textVisible = ref(false)
  const imageVisible = ref(false)
  const assetMaintainVisible = ref(false)
  const copyVisible = ref(false)
  const copySource = ref<IntelliSopMaterial | null>(null)
  const previewVisible = ref(false)
  const previewRow = ref<IntelliSopMaterial | null>(null)
  const instruction = ref('')
  const imgInstruction = ref('')
  const imageAiNote = ref('')
  const contentUndoStack = ref<string[]>([])
  const dialogMode = ref<'create' | 'edit'>('create')

  const materialDialogTitle = computed(() => {
    const label = INTELLI_MATERIAL_KIND_LABEL[editing.kind]
    return dialogMode.value === 'create' ? `新增${label}` : `编辑${label}`
  })

  const assetUploadHint = computed(() =>
    editing.kind === 'video'
      ? INTELLI_MATERIAL_VIDEO_UPLOAD_HINT
      : INTELLI_MATERIAL_FILE_UPLOAD_HINT
  )

  const editing = reactive<IntelliSopMaterial>({
    id: '',
    kind: 'text',
    title: '',
    name: '',
    groupId: 'grp-1',
    content: '',
    imagePath: 'edit',
    imageSource: 'upload',
    aigcLabeled: false,
    updatedBy: '',
    updatedAt: '',
    status: 'enabled',
    deptIds: ['d-all'],
    needReviewBeforeSend: true
  })

  const filtered = computed(() => {
    if (tab.value === 'phrase') return []
    let rows = list.value.filter((m) => m.kind === tab.value)
    if (activeGroupId.value) rows = rows.filter((m) => m.groupId === activeGroupId.value)
    const kw = titleSearch.value.trim()
    if (kw) rows = rows.filter((m) => (m.title || m.name).includes(kw))
    return rows
  })

  const renderedEditingContent = computed(() =>
    renderDynamicPhraseBody(editing.content || '', phrases.value)
  )

  function getTextBodyTextarea() {
    return textBodyInputRef.value?.textarea ?? null
  }

  function renderContent(content: string) {
    return renderDynamicPhraseBody(content, phrases.value)
  }

  async function reloadPhrases() {
    try {
      const res = await fetchIntelliSopCommonPhrases()
      phrases.value = res.data
    } catch {
      /* 保留已有文案表，避免打断编辑 */
    }
  }

  function enableLabel(s: IntelliSopMaterial['status']) {
    return MATERIAL_ENABLE_LABEL[s]
  }

  function bodyPreview(content: string) {
    const line = content.split('\n').find((l) => l.startsWith('【正文】'))
    return line ? `${line.slice(0, 36)}…` : `${content.slice(0, 40)}…`
  }

  function openPreview(row: IntelliSopMaterial) {
    previewRow.value = row
    previewVisible.value = true
  }

  function assetFileName(content: string) {
    if (!content) return ''
    try {
      if (content.startsWith('mock://')) {
        return decodeURIComponent(content.split('/').pop() || content)
      }
    } catch {
      /* ignore */
    }
    return content.split('/').pop() || content
  }

  function onSelectionChange(rows: IntelliSopMaterial[]) {
    selectedIds.value = rows.map((r) => r.id)
  }

  async function load() {
    loading.value = true
    try {
      const [mat, grp, phraseRes] = await Promise.all([
        fetchIntelliSopMaterials(),
        fetchIntelliSopMaterialGroups(),
        fetchIntelliSopCommonPhrases()
      ])
      list.value = mat.data
      groups.value = grp.data
      phrases.value = phraseRes.data
    } finally {
      loading.value = false
    }
  }

  function resetEditing(kind: MaterialKind) {
    contentUndoStack.value = []
    Object.assign(editing, {
      id: '',
      kind,
      title: '',
      name: '',
      groupId: groups.value[0]?.id || 'grp-1',
      content:
        kind === 'image'
          ? '/sop-materials/schedule-poster.svg'
          : kind === 'video'
            ? 'mock://video/new-video.mp4'
            : kind === 'file'
              ? 'mock://file/new-file.pdf'
              : '',
      imagePath: 'edit',
      imageSource: 'upload',
      aigcLabeled: false,
      updatedBy: '',
      updatedAt: '',
      status: 'enabled',
      deptIds: defaultDeptIdsForGroup(groups.value[0]?.id || 'grp-1'),
      needReviewBeforeSend: true
    })
    instruction.value = ''
    imgInstruction.value = ''
    imageAiNote.value = ''
  }

  function defaultDeptIdsForGroup(groupId: string) {
    const g = groups.value.find((item) => item.id === groupId)
    return g?.deptIds?.length ? [...g.deptIds] : ['d-all']
  }

  function openCreate() {
    if (tab.value === 'phrase') return
    dialogMode.value = 'create'
    resetEditing(tab.value)
    if (tab.value === 'text') {
      void reloadPhrases()
      textVisible.value = true
    } else if (tab.value === 'image') {
      editing.imagePath = 'edit'
      imageVisible.value = true
    } else assetMaintainVisible.value = true
  }

  function openEdit(row: IntelliSopMaterial) {
    dialogMode.value = 'edit'
    contentUndoStack.value = []
    Object.assign(editing, row)
    if (!editing.deptIds?.length) {
      editing.deptIds = defaultDeptIdsForGroup(editing.groupId)
    }
    if (editing.kind === 'image') editing.imagePath = 'edit'
    instruction.value = ''
    imgInstruction.value = ''
    imageAiNote.value = ''
    if (row.kind === 'text') {
      void reloadPhrases()
      textVisible.value = true
    } else if (row.kind === 'image') imageVisible.value = true
    else assetMaintainVisible.value = true
  }

  function openCopy(row: IntelliSopMaterial) {
    copySource.value = row
    copyVisible.value = true
  }

  function pushUndoSnapshot() {
    contentUndoStack.value.push(editing.content)
  }

  function rollbackContent() {
    const prev = contentUndoStack.value.pop()
    if (prev !== undefined) editing.content = prev
  }

  async function ensureSaved() {
    if (editing.id) return true
    if (!editing.title.trim()) {
      ElMessage.warning('请先填写素材标题')
      return false
    }
    if (!editing.deptIds?.length) {
      editing.deptIds = defaultDeptIdsForGroup(editing.groupId)
    }
    const saved = await saveIntelliSopMaterial({ ...editing })
    editing.id = saved.data.id
    await load()
    return true
  }

  async function polishInstruction(kind: 'text' | 'image') {
    const raw = kind === 'text' ? instruction.value : imgInstruction.value
    if (!raw.trim()) {
      ElMessage.warning('请先输入修改提示词')
      return
    }
    polishLoading.value = true
    try {
      const res = await polishIntelliSopMaterialInstruction(raw, kind)
      if (kind === 'text') instruction.value = res.data.instruction
      else imgInstruction.value = res.data.instruction
      ElMessage.success('已润色，确认后点击一键生成并填入')
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '润色失败')
    } finally {
      polishLoading.value = false
    }
  }

  async function runTextAi() {
    if (!instruction.value.trim()) {
      ElMessage.warning('请先输入或润色修改提示词')
      return
    }
    if (!(await ensureSaved())) return
    pushUndoSnapshot()
    aiLoading.value = true
    try {
      const res = await aiTuneIntelliSopMaterialText(editing.id, instruction.value)
      editing.content = res.data.content
      ElMessage.success('已生成，可点回退撤销')
    } catch (error) {
      contentUndoStack.value.pop()
      ElMessage.error(error instanceof Error ? error.message : '生成失败')
    } finally {
      aiLoading.value = false
    }
  }

  async function runImageAi() {
    if (!imgInstruction.value.trim()) {
      ElMessage.warning('请先输入或润色修改提示词')
      return
    }
    if (!(await ensureSaved())) return
    pushUndoSnapshot()
    aiLoading.value = true
    try {
      const path = editing.imagePath === 'generate' ? 'generate' : 'edit'
      const res = await aiEditIntelliSopMaterialImage(editing.id, imgInstruction.value, path)
      editing.content = res.data.content
      imageAiNote.value = res.data.message
      editing.aigcLabeled = path !== 'edit'
      editing.imageSource = path === 'edit' ? 'upload' : 'ai'
      ElMessage.success('已生成，可点回退撤销')
    } catch (error) {
      contentUndoStack.value.pop()
      ElMessage.error(error instanceof Error ? error.message : '处理失败')
    } finally {
      aiLoading.value = false
    }
  }

  function onImageUpload(file: { name?: string; raw?: File }) {
    editing.imageSource = 'upload'
    editing.aigcLabeled = false
    if (file.raw) {
      const url = URL.createObjectURL(file.raw)
      editing.content = url
    } else {
      editing.content = '/sop-materials/schedule-poster.svg'
    }
    ElMessage.success('已上传')
  }

  function clearImage() {
    editing.content = ''
    editing.imageSource = 'upload'
    editing.aigcLabeled = false
    imageAiNote.value = ''
    ElMessage.success('已删除底图')
  }

  function onAssetUpload(file: { name?: string }) {
    const name = file.name || (editing.kind === 'video' ? 'video.mp4' : 'file.pdf')
    editing.content = `mock://${editing.kind}/${encodeURIComponent(name)}`
    ElMessage.success('已上传')
  }

  async function save() {
    if (!editing.title.trim()) {
      ElMessage.warning('请填写素材标题')
      return
    }
    if (!editing.deptIds?.length) {
      editing.deptIds = defaultDeptIdsForGroup(editing.groupId)
    }
    editing.name = editing.title
    await saveIntelliSopMaterial({ ...editing })
    ElMessage.success('已保存')
    textVisible.value = false
    imageVisible.value = false
    assetMaintainVisible.value = false
    load()
  }

  async function removeMaterial(row: IntelliSopMaterial) {
    if (row.activeSopRefs?.length) {
      const names = row.activeSopRefs.map((r) => r.sopName).join('、')
      ElMessage.warning(`素材正被有效 SOP「${names}」引用，无法删除`)
      return
    }
    try {
      await ElMessageBox.confirm(`确定删除「${row.title}」？`, '删除素材')
      await deleteIntelliSopMaterial(row.id)
      ElMessage.success('已删除')
      load()
    } catch (error) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error instanceof Error ? error.message : '删除失败')
    }
  }

  async function batchStatus(status: IntelliSopMaterial['status']) {
    await batchIntelliSopMaterialStatus(selectedIds.value, status)
    ElMessage.success(status === 'enabled' ? '已批量启用' : '已批量禁用')
    selectedIds.value = []
    load()
  }

  onMounted(load)
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .material-lib {
    overflow: auto;
  }

  .lib-layout {
    display: flex;
    gap: 12px;
    min-height: 480px;
  }

  .list-card {
    flex: 1;
    min-height: 0;
  }

  .table-toolbar {
    display: flex;
    gap: 12px;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;

    .left {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
  }

  .thumb {
    width: 100px;
    height: 48px;
    cursor: zoom-in;
  }

  .sop-ref-tag {
    margin: 2px 4px 2px 0;
  }

  .muted {
    color: var(--el-text-color-secondary);
  }

  .field-hint {
    margin-left: 8px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .param-preview-box {
    width: 100%;
    max-height: 160px;
    margin: 0;
    padding: 10px;
    overflow: auto;
    font-size: 12px;
    line-height: 1.5;
    white-space: pre-wrap;
    word-break: break-word;
    background: var(--el-fill-color-lighter);
    border-radius: 6px;
  }

  .preview-hit {
    padding: 0;
    font: inherit;
    text-align: left;
    cursor: pointer;
    background: none;
    border: none;

    &:hover .text-preview,
    &:hover .asset-preview {
      color: var(--el-color-primary);
    }
  }

  .preview-body {
    &--text {
      max-height: 60vh;
      margin: 0;
      overflow: auto;
      font-family: inherit;
      font-size: 13px;
      line-height: 1.6;
      white-space: pre-wrap;
      word-break: break-word;
    }

    &--image {
      display: block;
      width: 100%;
      max-height: 60vh;
      cursor: zoom-in;
    }

    &--asset {
      padding: 16px;
      background: var(--el-fill-color-lighter);
      border-radius: 8px;
    }
  }

  .preview-asset-name {
    margin: 0 0 8px;
    font-size: 15px;
    font-weight: 600;
    word-break: break-all;
  }

  .preview-asset-meta {
    margin: 0;
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }

  .preview--click {
    cursor: zoom-in;
  }

  .text-preview,
  .asset-preview {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .asset-preview--link {
    color: var(--el-color-primary);
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  .preview-hit:hover .asset-preview--link {
    color: var(--el-color-primary-light-3);
  }

  .upload-format-hint {
    margin: 0 0 10px;
    font-size: 12px;
    line-height: 1.5;
    color: var(--el-text-color-secondary);
    white-space: pre-line;
  }

  .image-upload-row {
    display: flex;
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }

  .image-preview-wrap {
    position: relative;
    display: inline-block;
  }

  .image-preview-del {
    position: absolute;
    top: 4px;
    right: 4px;
    z-index: 1;
    padding: 0 6px;
    background: rgb(255 255 255 / 88%);
    border-radius: 4px;
  }

  .asset-upload-row {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    width: auto;
    max-width: 100%;
  }

  .asset-upload-trigger {
    display: inline-block;
    width: auto;
  }

  .asset-upload-trigger :deep(.el-upload) {
    display: inline-block;
  }

  .uploaded-file-link {
    padding: 0;
    font-size: 13px;
    color: var(--el-color-primary);
    text-decoration: underline;
    text-underline-offset: 2px;
    cursor: pointer;
    background: none;
    border: none;
    word-break: break-all;

    &:hover {
      color: var(--el-color-primary-light-3);
    }
  }

  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 8px;
  }

  .ai-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 8px;
  }

  .path-hint,
  .ai-note {
    margin: 8px 0 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .preview {
    display: block;
    width: 200px;
    height: 100px;
    margin-top: 8px;
  }
</style>
