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
          <ElTabPane label="语音" name="voice" />
          <ElTabPane label="动态文案" name="phrase" />
        </ElTabs>
        <CommonPhrasePane v-if="tab === 'phrase'" @changed="reloadPhrases" />
        <div v-if="tab !== 'phrase'" class="table-toolbar">
          <div class="left">
            <ElInput v-model="titleSearch" placeholder="素材标题" clearable style="width: 180px" />
            <ElSelect
              v-model="usableDeptFilter"
              multiple
              collapse-tags
              collapse-tags-tooltip
              clearable
              filterable
              placeholder="适用部门"
              style="width: 200px"
            >
              <ElOption v-for="d in deptFilterOptions" :key="d.id" :label="d.label" :value="d.id" />
            </ElSelect>
            <ElSelect v-model="statusFilter" clearable placeholder="状态" style="width: 110px">
              <ElOption label="启用" value="enabled" />
              <ElOption label="禁用" value="disabled" />
            </ElSelect>
            <ElButton :disabled="!selectedIds.length" @click="batchStatus('enabled')"
              >批量启用</ElButton
            >
            <ElButton :disabled="!selectedIds.length" @click="batchStatus('disabled')"
              >批量禁用</ElButton
            >
            <ElButton type="primary" @click="query">查询</ElButton>
            <ElButton @click="resetFilters">重置</ElButton>
          </div>
          <div class="right-ops">
            <ElButton type="primary" @click="openCreate">新增</ElButton>
          </div>
        </div>
        <ElTable
          v-if="tab !== 'phrase'"
          v-loading="loading"
          :data="pagedList"
          max-height="400"
          row-key="id"
          @selection-change="onSelectionChange"
        >
          <ElTableColumn type="selection" width="44" />
          <ElTableColumn prop="groupName" label="分组" width="100" show-overflow-tooltip />
          <ElTableColumn prop="title" label="素材标题" min-width="140" show-overflow-tooltip>
            <template #default="{ row }">
              <span class="title-cell">
                <ElTag
                  v-if="row.sourceType === 'ai-harness'"
                  size="small"
                  type="warning"
                  effect="plain"
                  >AI 来源</ElTag
                >
                <span>{{ row.title }}</span>
              </span>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="deptNames" label="适用部门" min-width="160" show-overflow-tooltip />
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
          <ElTableColumn v-if="tab === 'voice'" label="适用性别" width="88" align="center">
            <template #default="{ row }">
              {{ row.gender === 'male' ? '男生' : row.gender === 'female' ? '女生' : '—' }}
            </template>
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
                  v-if="row.kind === 'video' || row.kind === 'file' || row.kind === 'voice'"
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
          <ElTableColumn prop="updatedBy" label="更新人" width="88" show-overflow-tooltip />
          <ElTableColumn
            prop="updatedDept"
            label="更新部门"
            min-width="120"
            show-overflow-tooltip
          />
          <ElTableColumn prop="updatedAt" label="更新时间" width="140" />
          <ElTableColumn label="操作" width="220" fixed="right">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openEdit(row)">编辑</ElButton>
              <ElButton link type="primary" @click="openCopy(row)">复制</ElButton>
              <ElButton link type="danger" @click="removeMaterial(row)">删除</ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
        <div v-if="tab !== 'phrase'" class="pagination-container">
          <ElPagination
            v-model:current-page="page"
            v-model:page-size="pageSize"
            :total="total"
            :page-sizes="[10, 20, 50]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="onSizeChange"
          />
        </div>
      </ElCard>
    </div>

    <ElDialog v-model="textVisible" :title="materialDialogTitle" width="760px" destroy-on-close>
      <ElForm label-width="108px">
        <ElFormItem label="素材标题" required>
          <ElInput v-model="editing.title" />
        </ElFormItem>
        <ElFormItem label="所属分组">
          <ElSelect v-model="editing.groupId" style="width: 100%">
            <ElOption v-for="g in groups" :key="g.id" :label="g.name" :value="g.id" />
          </ElSelect>
        </ElFormItem>
        <MaterialDeptFields v-model:dept-ids="editing.deptIds" />
        <ElFormItem label="是否审核" required>
          <template #label>
            <span class="label-with-tip">
              是否审核
              <ElTooltip placement="top" :show-after="200">
                <template #content>
                  <span class="tooltip-pre"
                    >选「是」则执行时审核确认后发送；选「否」则到点直发</span
                  >
                </template>
                <ElIcon class="label-tip-icon" :size="14"><QuestionFilled /></ElIcon>
              </ElTooltip>
            </span>
          </template>
          <ElRadioGroup v-model="editing.needReviewBeforeSend">
            <ElRadio :value="true">是</ElRadio>
            <ElRadio :value="false">否</ElRadio>
          </ElRadioGroup>
        </ElFormItem>
        <ElFormItem label="正文" required>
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
        <ElFormItem label="AI 助手">
          <div class="ai-entry">
            <ElButton type="primary" plain @click="openAiChat('text')">
              <ElIcon class="ai-entry__icon" :size="14"><MagicStick /></ElIcon>
              问问小源
            </ElButton>
            <span class="ai-entry__tip">
              点开从右侧划出 AI 智能体对话框：可以上传图片、发送提示词、自然语言多轮对话；
              确认内容无误后回填到上方「正文」，保存素材才入库。
            </span>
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
        <MaterialDeptFields v-model:dept-ids="editing.deptIds" />
        <ElFormItem label="是否审核" required>
          <template #label>
            <span class="label-with-tip">
              是否审核
              <ElTooltip placement="top" :show-after="200">
                <template #content>
                  <span class="tooltip-pre"
                    >选「是」则执行时审核确认后发送；选「否」则到点直发</span
                  >
                </template>
                <ElIcon class="label-tip-icon" :size="14"><QuestionFilled /></ElIcon>
              </ElTooltip>
            </span>
          </template>
          <ElRadioGroup v-model="editing.needReviewBeforeSend">
            <ElRadio :value="true">是</ElRadio>
            <ElRadio :value="false">否</ElRadio>
          </ElRadioGroup>
        </ElFormItem>
        <ElFormItem label="图片素材" required>
          <template #label>
            <span class="label-with-tip">
              图片素材
              <ElTooltip placement="top" :show-after="200">
                <template #content>
                  <span class="tooltip-pre"
                    >仅支持上传 1
                    张，作为发送/展示用图；也可由下方「问问小源」生成后在此填入或替换。
                    {{ INTELLI_MATERIAL_IMAGE_ASSET_HINT }}</span
                  >
                </template>
                <ElIcon class="label-tip-icon" :size="14"><QuestionFilled /></ElIcon>
              </ElTooltip>
            </span>
          </template>
          <div class="upload-field">
            <div class="image-upload-row">
              <ElUpload
                action="#"
                :auto-upload="false"
                :show-file-list="false"
                accept=".jpg,.jpeg,.png"
                @change="onMaterialImageUpload"
              >
                <ElButton>{{ editing.content ? '更换图片素材' : '上传图片素材' }}</ElButton>
              </ElUpload>
            </div>
          </div>
          <div v-if="editing.content" class="image-ref-grid">
            <div class="image-preview-wrap">
              <ElImage
                :src="editing.content"
                :preview-src-list="[editing.content]"
                preview-teleported
                fit="contain"
                class="preview preview--click"
              />
              <div class="image-preview-actions">
                <ElButton type="danger" link @click="removeMaterialImage">删除</ElButton>
              </div>
            </div>
          </div>
          <ElTag v-if="editing.aigcLabeled" type="warning" size="small">含 AIGC 标识</ElTag>
        </ElFormItem>
        <ElFormItem label="AI 助手">
          <div class="ai-entry">
            <ElButton type="primary" plain @click="openAiChat('image')">
              <ElIcon class="ai-entry__icon" :size="14"><MagicStick /></ElIcon>
              问问小源
            </ElButton>
            <span class="ai-entry__tip">
              点开从右侧划出 AI 智能体对话框：可以上传参考图、发送提示词、自然语言多轮对话；
              确认内容无误后回填到上方「图片素材」并自动打 AIGC 标识，保存素材才入库。
            </span>
          </div>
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
        <MaterialDeptFields v-model:dept-ids="editing.deptIds" />
        <ElFormItem label="是否审核" required>
          <template #label>
            <span class="label-with-tip">
              是否审核
              <ElTooltip placement="top" :show-after="200">
                <template #content>
                  <span class="tooltip-pre"
                    >选「是」则执行时审核确认后发送；选「否」则到点直发</span
                  >
                </template>
                <ElIcon class="label-tip-icon" :size="14"><QuestionFilled /></ElIcon>
              </ElTooltip>
            </span>
          </template>
          <ElRadioGroup v-model="editing.needReviewBeforeSend">
            <ElRadio :value="true">是</ElRadio>
            <ElRadio :value="false">否</ElRadio>
          </ElRadioGroup>
        </ElFormItem>
        <ElFormItem v-if="editing.kind === 'voice'" label="适用性别" required>
          <ElRadioGroup v-model="editing.gender">
            <ElRadio value="male">男生</ElRadio>
            <ElRadio value="female">女生</ElRadio>
          </ElRadioGroup>
        </ElFormItem>
        <ElFormItem required>
          <template #label>
            <span class="label-with-tip">
              {{ assetFileLabel }}
              <ElTooltip placement="top" :show-after="200">
                <template #content>
                  <span class="tooltip-pre">{{ assetUploadHint }}</span>
                </template>
                <ElIcon class="label-tip-icon" :size="14"><QuestionFilled /></ElIcon>
              </ElTooltip>
            </span>
          </template>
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
        <div v-else-if="previewRow.kind === 'voice'" class="preview-body preview-body--asset">
          <p class="preview-asset-name">{{ assetFileName(previewRow.content) }}</p>
          <p class="preview-asset-meta">
            语音附件 · 适用性别
            {{
              previewRow.gender === 'male' ? '男生' : previewRow.gender === 'female' ? '女生' : '—'
            }}
          </p>
        </div>
        <div v-else class="preview-body preview-body--asset">
          <p class="preview-asset-name">{{ assetFileName(previewRow.content) }}</p>
          <p class="preview-asset-meta">文件附件</p>
        </div>
      </template>
    </ElDialog>

    <AskXiaoyuanDrawer v-model="aiChatVisible" :kind="aiChatKind" @confirm="onAiConfirm" />
  </div>
</template>

<script setup lang="ts">
  defineOptions({ name: 'IntelligentSopMaterialLibraryPane' })

  import { computed, onMounted, reactive, ref } from 'vue'
  import { ElMessage, ElMessageBox, type InputInstance } from 'element-plus'
  import { MagicStick, QuestionFilled } from '@element-plus/icons-vue'
  import {
    batchIntelliSopMaterialStatus,
    deleteIntelliSopMaterial,
    fetchIntelliSopCommonPhrases,
    fetchIntelliSopMaterialGroups,
    fetchIntelliSopMaterials,
    saveIntelliSopMaterial
  } from '@/api/intelligent-sop'
  import {
    INTELLI_MATERIAL_FILE_UPLOAD_HINT,
    INTELLI_MATERIAL_IMAGE_ASSET_HINT,
    INTELLI_MATERIAL_VIDEO_UPLOAD_HINT
  } from '@/constants/intelligent-sop-material-upload'
  import type {
    IntelliSopCommonPhrase,
    IntelliSopMaterial,
    IntelliSopMaterialGroup,
    MaterialKind,
    MaterialLibraryTab
  } from '@/types/intelligent-sop'
  import type { HarnessCandidate, HarnessMaterialKind } from '@/types/intelligent-sop-harness'
  import { INTELLI_MATERIAL_KIND_LABEL, MATERIAL_ENABLE_LABEL } from '@/types/intelligent-sop'
  import {
    compressDeptCoverageRoots,
    deptCoverageIntersects,
    INTELLI_SOP_DEPT_TREE
  } from '@/constants/intelligent-sop-dept-tree'
  import {
    canEditMaterialByOwnerDepts,
    INTELLI_SOP_MOCK_VIEWER
  } from '@/constants/intelligent-sop-mock-viewer'
  import { renderDynamicPhraseBody } from '@/utils/intelligent-sop-dynamic-param'
  import type { RuleDeptNode } from '@/types/mini-program-ops'
  import AskXiaoyuanDrawer from './components/AskXiaoyuanDrawer.vue'
  import CommonPhrasePane from './components/CommonPhrasePane.vue'
  import MaterialDeptFields from './components/MaterialDeptFields.vue'
  import MaterialGroupSidebar from './components/MaterialGroupSidebar.vue'
  import TextInsertToolbar from './components/TextInsertToolbar.vue'
  import { useClientPagination } from './composables/use-client-pagination'

  const loading = ref(false)
  const list = ref<IntelliSopMaterial[]>([])
  const groups = ref<IntelliSopMaterialGroup[]>([])
  const phrases = ref<IntelliSopCommonPhrase[]>([])
  const activeGroupId = ref('')
  const titleSearch = ref('')
  const usableDeptFilter = ref<string[]>([])
  const statusFilter = ref<'' | IntelliSopMaterial['status']>('')
  /** 已生效的筛选项：点击「查询」后才写入，避免边输边筛 */
  const appliedTitle = ref('')
  const appliedDept = ref<string[]>([])
  const appliedStatus = ref<'' | IntelliSopMaterial['status']>('')
  const tab = ref<MaterialLibraryTab>('text')
  const selectedIds = ref<string[]>([])
  const textBodyInputRef = ref<InputInstance>()
  const textVisible = ref(false)
  const imageVisible = ref(false)
  const assetMaintainVisible = ref(false)
  const previewVisible = ref(false)
  const previewRow = ref<IntelliSopMaterial | null>(null)
  /** 图片素材弹窗：图片素材（1 张，写入 content） */
  const materialImage = ref('')
  const dialogMode = ref<'create' | 'edit' | 'copy'>('create')
  /** AI 中台聊天对话框（文本话术 / 图片共用） */
  const aiChatVisible = ref(false)
  const aiChatKind = ref<HarnessMaterialKind>('text')

  const materialDialogTitle = computed(() => {
    const label = INTELLI_MATERIAL_KIND_LABEL[editing.kind]
    if (dialogMode.value === 'copy') return `复制${label}`
    return dialogMode.value === 'create' ? `新增${label}` : `编辑${label}`
  })

  const assetUploadHint = computed(() => {
    if (editing.kind === 'video') return INTELLI_MATERIAL_VIDEO_UPLOAD_HINT
    if (editing.kind === 'voice')
      return '支持 mp3 / wav / m4a，建议清晰人声、时长适中，不要使用黄暴等敏感词。'
    return INTELLI_MATERIAL_FILE_UPLOAD_HINT
  })

  const assetFileLabel = computed(() => {
    if (editing.kind === 'video') return '视频文件'
    if (editing.kind === 'voice') return '语音文件'
    return '附件'
  })

  const editing = reactive<IntelliSopMaterial>({
    id: '',
    kind: 'text',
    title: '',
    name: '',
    groupId: 'grp-1',
    content: '',
    imageSource: 'upload',
    aigcLabeled: false,
    updatedBy: '',
    updatedAt: '',
    status: 'enabled',
    deptIds: [],
    needReviewBeforeSend: true
  })

  const deptFilterOptions = computed(() => {
    const opts: { id: string; label: string }[] = []
    const walk = (nodes: RuleDeptNode[]) => {
      nodes.forEach((n) => {
        opts.push({ id: String(n.id), label: n.label })
        if (n.children?.length) walk(n.children)
      })
    }
    walk(INTELLI_SOP_DEPT_TREE)
    return opts
  })

  const filtered = computed(() => {
    if (tab.value === 'phrase') return []
    let rows = list.value.filter((m) => m.kind === tab.value)
    if (activeGroupId.value) rows = rows.filter((m) => m.groupId === activeGroupId.value)
    const kw = appliedTitle.value.trim()
    if (kw) rows = rows.filter((m) => (m.title || m.name).includes(kw))
    if (appliedDept.value.length) {
      rows = rows.filter((m) => deptCoverageIntersects(m.deptIds, appliedDept.value))
    }
    if (appliedStatus.value) {
      rows = rows.filter((m) => m.status === appliedStatus.value)
    }
    return rows
  })

  /** 点击「查询」：将当前输入写入生效筛选 */
  function query() {
    appliedTitle.value = titleSearch.value
    appliedDept.value = [...usableDeptFilter.value]
    appliedStatus.value = statusFilter.value
  }

  /** 点击「重置」：清空输入并同步清空生效筛选 */
  function resetFilters() {
    titleSearch.value = ''
    usableDeptFilter.value = []
    statusFilter.value = ''
    appliedTitle.value = ''
    appliedDept.value = []
    appliedStatus.value = ''
  }

  const { page, pageSize, total, pagedList, onSizeChange } = useClientPagination(filtered)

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

  /** 打开「问问小源」AI 智能体抽屉：文案润色 / 图片处理 */
  function openAiChat(kind: HarnessMaterialKind) {
    aiChatKind.value = kind
    aiChatVisible.value = true
  }

  /** 小源对话确认后回填：文案→正文；图片→图片素材（打 AIGC 标识），并收起抽屉 */
  function onAiConfirm(candidate: HarnessCandidate) {
    if (candidate.kind === 'text') {
      editing.content = candidate.content
    } else {
      materialImage.value = candidate.content
      editing.content = candidate.content
      editing.aigcLabeled = true
      editing.imageSource = 'ai'
    }
    aiChatVisible.value = false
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

  /** 默认适用部门 = 当前登录人所在部门（覆盖根，含以后新增下级） */
  function defaultViewerDeptIds() {
    return compressDeptCoverageRoots([INTELLI_SOP_MOCK_VIEWER.deptId])
  }

  function resetEditing(kind: MaterialKind) {
    const defaultDepts = defaultViewerDeptIds()
    Object.assign(editing, {
      id: '',
      kind,
      title: '',
      name: '',
      groupId: groups.value[0]?.id || 'grp-1',
      content: '',
      imageSource: 'upload',
      aigcLabeled: false,
      updatedBy: '',
      updatedAt: '',
      status: 'enabled',
      deptIds: [...defaultDepts],
      needReviewBeforeSend: true,
      gender: kind === 'voice' ? 'male' : undefined
    })
    materialImage.value = ''
    aiChatVisible.value = false
  }

  function openCreate() {
    if (tab.value === 'phrase') return
    dialogMode.value = 'create'
    resetEditing(tab.value)
    if (tab.value === 'text') {
      void reloadPhrases()
      textVisible.value = true
    } else if (tab.value === 'image') {
      imageVisible.value = true
    } else assetMaintainVisible.value = true
  }

  function openEdit(row: IntelliSopMaterial) {
    if (!canEditMaterialByOwnerDepts(INTELLI_SOP_MOCK_VIEWER, row.deptIds)) {
      ElMessage.warning('无操作权限，当前权限低于其适用部门')
      return
    }
    dialogMode.value = 'edit'
    Object.assign(editing, row)
    if (!editing.deptIds?.length) {
      editing.deptIds = defaultViewerDeptIds()
    }
    materialImage.value = editing.kind === 'image' ? row.content || '' : ''
    aiChatVisible.value = false
    if (row.kind === 'text') {
      void reloadPhrases()
      textVisible.value = true
    } else if (row.kind === 'image') imageVisible.value = true
    else assetMaintainVisible.value = true
  }

  function openCopy(row: IntelliSopMaterial) {
    if (!canEditMaterialByOwnerDepts(INTELLI_SOP_MOCK_VIEWER, row.deptIds)) {
      ElMessage.warning('无操作权限，当前权限低于其适用部门')
      return
    }
    dialogMode.value = 'copy'
    Object.assign(editing, {
      ...row,
      id: '',
      title: `${row.title || row.name}-副本`,
      name: `${row.title || row.name}-副本`,
      updatedBy: '',
      updatedAt: '',
      activeSopRefs: undefined
    })
    if (!editing.deptIds?.length) editing.deptIds = defaultViewerDeptIds()
    materialImage.value = editing.kind === 'image' ? row.content || '' : ''
    aiChatVisible.value = false
    if (row.kind === 'text') {
      void reloadPhrases()
      textVisible.value = true
    } else if (row.kind === 'image') imageVisible.value = true
    else assetMaintainVisible.value = true
  }

  function syncImageContent() {
    editing.content = materialImage.value
  }

  function imageUrlFromFile(file: { name?: string; raw?: File }) {
    return file.raw
      ? URL.createObjectURL(file.raw)
      : `/sop-materials/schedule-poster.svg?t=${Date.now()}`
  }

  /** 上传图片素材：仅 1 张，已有则替换 */
  function onMaterialImageUpload(file: { name?: string; raw?: File }) {
    const replaced = Boolean(materialImage.value)
    materialImage.value = imageUrlFromFile(file)
    syncImageContent()
    editing.aigcLabeled = false
    editing.imageSource = 'upload'
    ElMessage.success(replaced ? '已替换图片素材' : '已添加图片素材')
  }

  function removeMaterialImage() {
    materialImage.value = ''
    syncImageContent()
    editing.aigcLabeled = false
    editing.imageSource = 'upload'
  }

  function onAssetUpload(file: { name?: string }) {
    const fallback =
      editing.kind === 'video' ? 'video.mp4' : editing.kind === 'voice' ? 'voice.mp3' : 'file.pdf'
    const name = file.name || fallback
    editing.content = `mock://${editing.kind}/${encodeURIComponent(name)}`
    ElMessage.success('已上传')
  }

  async function save() {
    if (!editing.title.trim()) {
      ElMessage.warning('请填写素材标题')
      return
    }
    if (editing.kind === 'voice' && !editing.gender) {
      ElMessage.warning('请选择适用性别（男生/女生）')
      return
    }
    if (!editing.deptIds?.length) {
      ElMessage.warning('请选择适用部门')
      return
    }
    if (editing.kind === 'text' && !editing.content.trim()) {
      ElMessage.warning('请填写正文')
      return
    }
    if (editing.kind === 'image' && !materialImage.value) {
      ElMessage.warning('请上传图片素材')
      return
    }
    if (
      (editing.kind === 'video' || editing.kind === 'file' || editing.kind === 'voice') &&
      !editing.content
    ) {
      ElMessage.warning(`请上传${assetFileLabel.value}`)
      return
    }
    editing.name = editing.title
    if (editing.kind === 'image') {
      editing.content = materialImage.value
    }
    try {
      await saveIntelliSopMaterial({ ...editing })
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '保存失败')
      return
    }
    ElMessage.success('已保存（素材库变更不会自动同步到 SOP 模板，请在模板中手动替换）')
    textVisible.value = false
    imageVisible.value = false
    assetMaintainVisible.value = false
    load()
  }

  function assertUiCanEditMaterial(row: IntelliSopMaterial) {
    if (canEditMaterialByOwnerDepts(INTELLI_SOP_MOCK_VIEWER, row.deptIds)) {
      return true
    }
    ElMessage.warning('无操作权限，当前权限低于其适用部门')
    return false
  }

  async function removeMaterial(row: IntelliSopMaterial) {
    if (!assertUiCanEditMaterial(row)) return
    try {
      await ElMessageBox.confirm(`确定删除该素材吗？`, '删除素材')
      await deleteIntelliSopMaterial(row.id)
      ElMessage.success('已删除')
      load()
    } catch (error) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error instanceof Error ? error.message : '删除失败')
    }
  }

  async function batchStatus(status: IntelliSopMaterial['status']) {
    const targets = list.value.filter((m) => selectedIds.value.includes(m.id))
    if (!targets.length) {
      ElMessage.warning(status === 'enabled' ? '请选择要启用的素材' : '请选择要禁用的素材')
      return
    }
    const sameState = targets.find((m) => m.status === status)
    if (sameState) {
      ElMessage.warning(
        status === 'enabled' ? '已启用的素材不可操作启用' : '已禁用的素材不可操作禁用'
      )
      return
    }
    const denied = targets.find(
      (m) => !canEditMaterialByOwnerDepts(INTELLI_SOP_MOCK_VIEWER, m.deptIds)
    )
    if (denied) {
      ElMessage.warning('无操作权限，当前权限低于其适用部门')
      return
    }
    // 禁用：素材变更不影响已保存 SOP 模板（模板内为快照），无需引用校验
    if (status === 'disabled') {
      try {
        await ElMessageBox.confirm(
          '禁用后该素材不再可用于新编排，已保存的 SOP 模板与已生成任务不受影响。',
          '禁用素材'
        )
      } catch {
        return
      }
    }
    try {
      await batchIntelliSopMaterialStatus(selectedIds.value, status)
      ElMessage.success(status === 'enabled' ? '已批量启用' : '已批量禁用')
      selectedIds.value = []
      load()
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '批量操作失败')
    }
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

    .right-ops {
      display: flex;
      flex: 0 0 auto;
      gap: 8px;
      align-items: center;
    }
  }

  .title-cell {
    display: inline-flex;
    gap: 6px;
    align-items: center;
  }

  .thumb {
    width: 100px;
    height: 48px;
    cursor: zoom-in;
  }

  .image-ref-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 8px;
  }

  .muted {
    color: var(--el-text-color-secondary);
  }

  .label-with-tip {
    display: inline-flex;
    gap: 4px;
    align-items: center;
  }

  .label-tip-icon {
    color: var(--el-text-color-secondary);
    cursor: help;

    &:hover {
      color: var(--el-color-primary);
    }
  }

  .tooltip-pre {
    display: inline-block;
    max-width: 320px;
    line-height: 1.55;
    white-space: normal;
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

  .upload-field {
    width: 100%;
    min-width: 0;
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

  .image-preview-actions {
    position: absolute;
    top: 4px;
    right: 4px;
    z-index: 1;
    display: flex;
    gap: 6px;
    padding: 2px 4px;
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

  .ai-entry {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    align-items: center;
  }

  .ai-entry__icon {
    margin-right: 4px;
  }

  .ai-entry__tip {
    flex: 1;
    min-width: 220px;
    font-size: 12px;
    line-height: 1.6;
    color: var(--el-text-color-secondary);
  }

  .preview {
    display: block;
    width: 200px;
    height: 100px;
    margin-top: 8px;
  }
</style>
