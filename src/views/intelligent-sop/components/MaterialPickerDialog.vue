<template>
  <ElDialog
    :model-value="modelValue"
    title="选择基础素材"
    width="960px"
    class="material-pick-dialog"
    destroy-on-close
    @close="emit('update:modelValue', false)"
  >
    <div class="layout">
      <aside class="groups">
        <ElInput v-model="groupKeyword" placeholder="搜索分组名称" clearable class="group-search" />
        <ul class="group-list">
          <li :class="{ active: !activeGroupId }" @click="activeGroupId = ''">全部分组</li>
          <li
            v-for="g in filteredGroups"
            :key="g.id"
            :class="{ active: activeGroupId === g.id }"
            @click="activeGroupId = g.id"
          >
            {{ g.name }}
          </li>
        </ul>
      </aside>
      <section class="main">
        <ElAlert
          class="sync-tip"
          type="info"
          :closable="false"
          show-icon
          title="引用说明：素材库修改内容不会自动同步到 SOP 模板；若需更新请在模板中对引用素材执行「替换」。"
        />
        <div class="toolbar">
          <ElRadioGroup
            v-if="!restrictKind"
            v-model="typeTab"
            size="small"
            @change="onTypeTabChange"
          >
            <ElRadioButton value="all">全部</ElRadioButton>
            <ElRadioButton value="text">文本话术</ElRadioButton>
            <ElRadioButton value="image">图片</ElRadioButton>
            <ElRadioButton value="video">视频</ElRadioButton>
            <ElRadioButton value="file">文件</ElRadioButton>
            <ElRadioButton value="voice">语音</ElRadioButton>
          </ElRadioGroup>
          <ElTag v-else size="small" type="info">{{ kindLabel(restrictKind) }}</ElTag>
          <ElRadioGroup
            v-if="showGenderFilter"
            v-model="genderFilter"
            size="small"
            class="gender-filter"
          >
            <ElRadioButton value="all">全部适用性别</ElRadioButton>
            <ElRadioButton value="male">男生</ElRadioButton>
            <ElRadioButton value="female">女生</ElRadioButton>
          </ElRadioGroup>
          <ElInput
            v-model="titleKeyword"
            placeholder="请输入素材标题"
            clearable
            class="title-search"
          />
        </div>
        <ElTable ref="tableRef" :data="tableRows" height="380" @selection-change="onSelection">
          <ElTableColumn type="selection" width="44" :selectable="() => true" />
          <ElTableColumn prop="title" label="素材标题" min-width="160" show-overflow-tooltip>
            <template #default="{ row }">
              <button type="button" class="title-link" @click.stop="openPreview(row)">
                {{ row.title || row.name }}
              </button>
            </template>
          </ElTableColumn>
          <ElTableColumn label="素材摘要" min-width="280">
            <template #default="{ row }">
              <button type="button" class="summary summary--btn" @click.stop="openPreview(row)">
                <ElImage
                  v-if="row.kind === 'image'"
                  :src="row.content"
                  class="sum-thumb"
                  fit="cover"
                />
                <span v-else-if="row.kind === 'video'" class="sum-icon sum-icon--video">V</span>
                <span v-else-if="row.kind === 'file'" class="sum-icon sum-icon--file">F</span>
                <span v-else-if="row.kind === 'voice'" class="sum-icon sum-icon--voice">A</span>
                <span v-else class="sum-icon">T</span>
                <span class="sum-text">{{ summaryText(row) }}</span>
              </button>
            </template>
          </ElTableColumn>
          <ElTableColumn label="类型" width="88">
            <template #default="{ row }">
              <ElTag size="small" :type="kindTagType(row.kind)">
                {{ kindLabel(row.kind) }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn v-if="showGenderColumn" label="适用性别" width="88" align="center">
            <template #default="{ row }">
              {{ genderLabel(row.gender) }}
            </template>
          </ElTableColumn>
          <ElTableColumn label="是否审核" width="96" align="center">
            <template #default="{ row }">
              <ElTag size="small" :type="row.needReviewBeforeSend ? 'warning' : 'info'">
                {{ row.needReviewBeforeSend ? '是' : '否' }}
              </ElTag>
            </template>
          </ElTableColumn>
        </ElTable>
      </section>
    </div>
    <template #footer>
      <span class="picked-count">已选 {{ selected.length }} 个素材</span>
      <ElButton @click="emit('update:modelValue', false)">取消</ElButton>
      <ElButton type="primary" :disabled="!selected.length" @click="confirm">确定</ElButton>
    </template>

    <ElDialog
      v-model="previewVisible"
      :title="previewRow?.title || previewRow?.name || '素材预览'"
      width="560px"
      append-to-body
      destroy-on-close
    >
      <template v-if="previewRow">
        <ElImage
          v-if="previewRow.kind === 'image'"
          :src="previewRow.content"
          fit="contain"
          class="preview-image"
          :preview-src-list="[previewRow.content]"
          preview-teleported
        />
        <pre v-else-if="previewRow.kind === 'text'" class="preview-text">{{
          previewRow.content
        }}</pre>
        <div v-else class="preview-asset">
          <p class="preview-asset-name">{{ assetFileName(previewRow.content) }}</p>
          <p class="preview-asset-meta">{{ kindLabel(previewRow.kind) }}附件</p>
        </div>
      </template>
    </ElDialog>
  </ElDialog>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { ElMessage, type ElTable } from 'element-plus'
  import type {
    IntelliSopMaterial,
    IntelliSopMaterialGroup,
    MaterialKind,
    MaterialVoiceGender
  } from '@/types/intelligent-sop'
  import { INTELLI_MATERIAL_KIND_LABEL, MATERIAL_VOICE_GENDER_LABEL } from '@/types/intelligent-sop'

  const props = withDefaults(
    defineProps<{
      modelValue: boolean
      /** 锁定单一类型（编排页）；未设置时可用「全部/文本/图片」切换 */
      restrictKind?: MaterialKind
      materials: IntelliSopMaterial[]
      groups: IntelliSopMaterialGroup[]
      currentId?: string
      single?: boolean
    }>(),
    { single: false }
  )
  const emit = defineEmits<{
    'update:modelValue': [boolean]
    pick: [IntelliSopMaterial]
    picked: [IntelliSopMaterial[]]
  }>()

  const activeGroupId = ref('')
  const groupKeyword = ref('')
  const typeTab = ref<'all' | MaterialKind>('all')
  const genderFilter = ref<'all' | MaterialVoiceGender>('all')
  const titleKeyword = ref('')
  const selected = ref<IntelliSopMaterial[]>([])
  const tableRef = ref<InstanceType<typeof ElTable>>()
  const previewVisible = ref(false)
  const previewRow = ref<IntelliSopMaterial | null>(null)

  const filteredGroups = computed(() => {
    const kw = groupKeyword.value.trim()
    if (!kw) return props.groups
    return props.groups.filter((g) => g.name.includes(kw))
  })

  const restrictKind = computed(() => props.restrictKind)
  const viewingVoice = computed(
    () => props.restrictKind === 'voice' || typeTab.value === 'voice'
  )
  const showGenderFilter = computed(() => viewingVoice.value)
  const showGenderColumn = computed(() => viewingVoice.value || typeTab.value === 'all')

  const tableRows = computed(() => {
    let rows = props.materials.filter((m) => m.status !== 'disabled')
    if (activeGroupId.value) rows = rows.filter((m) => m.groupId === activeGroupId.value)
    if (props.restrictKind) {
      rows = rows.filter((m) => m.kind === props.restrictKind)
    } else if (typeTab.value !== 'all') {
      rows = rows.filter((m) => m.kind === typeTab.value)
    }
    if (viewingVoice.value && genderFilter.value !== 'all') {
      rows = rows.filter((m) => m.kind === 'voice' && m.gender === genderFilter.value)
    }
    const kw = titleKeyword.value.trim()
    if (kw) rows = rows.filter((m) => (m.title || m.name).includes(kw))
    return rows
  })

  function kindLabel(kind: MaterialKind) {
    return INTELLI_MATERIAL_KIND_LABEL[kind]
  }

  function kindTagType(kind: MaterialKind) {
    if (kind === 'text') return 'primary'
    if (kind === 'image') return 'success'
    if (kind === 'video') return 'warning'
    if (kind === 'voice') return 'danger'
    return 'info'
  }

  function genderLabel(gender?: MaterialVoiceGender) {
    if (!gender) return '—'
    return MATERIAL_VOICE_GENDER_LABEL[gender]
  }

  function summaryText(row: IntelliSopMaterial) {
    if (row.kind === 'image') return row.content.split('/').pop() || row.content
    if (row.kind === 'video' || row.kind === 'file' || row.kind === 'voice') {
      const name = row.content.split('/').pop() || row.title
      if (row.kind === 'voice' && row.gender) {
        return `${name}（${MATERIAL_VOICE_GENDER_LABEL[row.gender]}）`
      }
      return name
    }
    const line = row.content.split('\n').find((l) => l.startsWith('【正文】')) || row.content
    return line.length > 72 ? `${line.slice(0, 72)}…` : line
  }

  function assetFileName(content: string) {
    try {
      if (content.startsWith('mock://')) {
        return decodeURIComponent(content.split('/').pop() || content)
      }
    } catch {
      /* ignore */
    }
    return content.split('/').pop() || content
  }

  function openPreview(row: IntelliSopMaterial) {
    previewRow.value = row
    previewVisible.value = true
  }

  function onSelection(rows: IntelliSopMaterial[]) {
    if (props.single && rows.length > 1) {
      const last = rows[rows.length - 1]
      tableRef.value?.clearSelection()
      tableRef.value?.toggleRowSelection(last, true)
      selected.value = [last]
      return
    }
    selected.value = rows
  }

  function onTypeTabChange() {
    genderFilter.value = 'all'
    selected.value = []
    tableRef.value?.clearSelection()
  }

  function confirm() {
    if (!selected.value.length) {
      ElMessage.warning('请选择素材')
      return
    }
    if (props.single) {
      emit('pick', selected.value[0])
    } else {
      emit('picked', selected.value.slice())
    }
    emit('update:modelValue', false)
  }

  watch(
    () => props.modelValue,
    (open) => {
      if (!open) {
        selected.value = []
        tableRef.value?.clearSelection()
        return
      }
      typeTab.value = props.restrictKind ?? 'all'
      activeGroupId.value = ''
      titleKeyword.value = ''
      groupKeyword.value = ''
      selected.value = []
      const hit = props.materials.find((m) => m.id === props.currentId)
      if (hit) {
        activeGroupId.value = hit.groupId
        selected.value = [hit]
      }
    }
  )
</script>

<style lang="scss" scoped>
  .layout {
    display: flex;
    gap: 12px;
    min-height: 420px;
  }

  .groups {
    width: 200px;
    flex-shrink: 0;
    padding-right: 8px;
    border-right: 1px solid var(--el-border-color-lighter);

    .group-search {
      margin-bottom: 8px;
    }

    .group-list {
      max-height: 360px;
      margin: 0;
      padding: 0;
      overflow: auto;
      list-style: none;

      li {
        padding: 8px 10px;
        font-size: 13px;
        border-radius: 4px;
        cursor: pointer;

        &:hover {
          background: var(--el-fill-color-light);
        }

        &.active {
          color: var(--el-color-primary);
          background: var(--el-color-primary-light-9);
        }
      }
    }
  }

  .main {
    flex: 1;
    min-width: 0;
  }

  .toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
  }

  .title-search {
    width: 220px;
  }

  .summary {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .sum-thumb {
    width: 48px;
    height: 48px;
    flex-shrink: 0;
    border-radius: 4px;
  }

  .sum-icon {
    display: flex;
    width: 48px;
    height: 48px;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    font-weight: 600;
    color: var(--el-color-primary);
    background: var(--el-color-primary-light-9);
    border-radius: 4px;

    &--video {
      color: var(--el-color-warning);
      background: var(--el-color-warning-light-9);
    }

    &--file {
      color: var(--el-info-color, var(--el-color-info));
      background: var(--el-color-info-light-9);
    }
  }

  .sync-tip {
    margin-bottom: 10px;
  }

  .sum-text {
    font-size: 12px;
    line-height: 1.4;
    color: var(--el-text-color-secondary);
  }

  .title-link {
    padding: 0;
    font-size: 13px;
    color: var(--el-color-primary);
    text-align: left;
    cursor: pointer;
    background: none;
    border: none;

    &:hover {
      text-decoration: underline;
    }
  }

  .summary--btn {
    width: 100%;
    padding: 0;
    text-align: left;
    cursor: pointer;
    background: none;
    border: none;

    &:hover .sum-text {
      color: var(--el-color-primary);
    }
  }

  .preview-image {
    display: block;
    width: 100%;
    max-height: 360px;
  }

  .preview-text {
    max-height: 360px;
    margin: 0;
    padding: 12px;
    overflow: auto;
    font-size: 13px;
    line-height: 1.6;
    white-space: pre-wrap;
    word-break: break-word;
    background: var(--el-fill-color-lighter);
    border-radius: 6px;
  }

  .preview-asset {
    padding: 16px;
    text-align: center;
    background: var(--el-fill-color-lighter);
    border-radius: 6px;
  }

  .preview-asset-name {
    margin: 0 0 6px;
    font-size: 14px;
    font-weight: 600;
    word-break: break-all;
  }

  .preview-asset-meta {
    margin: 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
</style>

<style lang="scss">
  .material-pick-dialog .el-dialog__footer {
    display: flex;
    align-items: center;
    justify-content: flex-end;
  }

  .material-pick-dialog .picked-count {
    margin-right: auto;
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }
</style>
