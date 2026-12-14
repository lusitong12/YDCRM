<template>
  <div class="crm-list-page">
    <ElAlert
      :closable="false"
      show-icon
      type="info"
      title="SOP模板·实例 = 部门/客群 + 生成时刻（出草稿）+ 提醒时刻（进发送消息任务）+ 素材位。对外统称 SOP 模板，与「场景」成对配置。"
    />
    <ElCard shadow="never" class="table-card">
      <div class="table-toolbar">
        <ElSelect
          v-model="sceneFilter"
          clearable
          filterable
          placeholder="按场景筛选"
          style="width: 240px"
          @change="onSceneFilterChange"
        >
          <ElOption v-for="s in sops" :key="s.id" :label="s.name" :value="s.id" />
        </ElSelect>
        <ElButton type="primary" @click="openCreate">新增模板实例</ElButton>
      </div>
      <ElTable v-loading="loading" :data="displayList" height="100%" :row-class-name="rowClassName">
        <ElTableColumn prop="sopName" label="所属场景" min-width="140" />
        <ElTableColumn prop="name" label="实例名称" min-width="130" />
        <ElTableColumn prop="deptName" label="部门/组" width="100" />
        <ElTableColumn label="触发" width="88">
          <template #default="{ row }">{{ triggerLabel(row.triggerKind) }}</template>
        </ElTableColumn>
        <ElTableColumn prop="generateTime" label="生成时刻" width="100" />
        <ElTableColumn prop="remindTime" label="提醒时刻" width="100" />
        <ElTableColumn prop="audienceRule" label="客群筛选" min-width="160" show-overflow-tooltip />
        <ElTableColumn label="发送构成" min-width="150">
          <template #default="{ row }">{{ sendSummary(row) }}</template>
        </ElTableColumn>
        <ElTableColumn label="启用" width="72">
          <template #default="{ row }">
            <ElTag :type="row.enabled ? 'success' : 'info'" size="small">{{ row.enabled ? '是' : '否' }}</ElTag>
          </template>
        </ElTableColumn>
        <ElTableColumn label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <ElButton link type="primary" @click="openEdit(row)">编辑</ElButton>
          </template>
        </ElTableColumn>
      </ElTable>
    </ElCard>

    <ElDialog v-model="visible" :title="form.id ? '编辑模板实例' : '新增模板实例'" width="680px" destroy-on-close>
      <ElForm :model="form" label-width="108px">
        <ElFormItem label="所属场景" required>
          <ElSelect v-model="form.sopId" placeholder="选择 SOP 模板场景" style="width: 100%">
            <ElOption v-for="s in sops" :key="s.id" :label="s.name" :value="s.id" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="实例名称" required>
          <ElInput v-model="form.name" placeholder="如 每日上午行情" />
        </ElFormItem>
        <ElFormItem label="部门/组">
          <ElInput v-model="form.deptName" placeholder="如 升级一组" style="width: 220px" />
        </ElFormItem>
        <ElFormItem label="触发方式">
          <ElRadioGroup v-model="form.triggerKind">
            <ElRadio value="before_class">开课前</ElRadio>
            <ElRadio value="fixed_time">固定时刻</ElRadio>
          </ElRadioGroup>
        </ElFormItem>
        <ElFormItem label="触发说明">
          <ElInput v-model="form.triggerDesc" placeholder="如 工作日行情就绪 / 开课前30分钟" />
        </ElFormItem>
        <ElFormItem label="生成时刻">
          <ElInput v-model="form.generateTime" placeholder="如 10:00" style="width: 160px" />
          <span class="field-hint">到点生成 SOP 草稿</span>
        </ElFormItem>
        <ElFormItem label="提醒时刻">
          <ElInput v-model="form.remindTime" placeholder="如 10:12" style="width: 160px" />
          <span class="field-hint">建议晚于生成时刻，推送发送消息任务</span>
        </ElFormItem>
        <ElFormItem label="客群筛选">
          <ElInput v-model="form.audienceRule" type="textarea" :rows="2" />
        </ElFormItem>

        <ElDivider content-position="left">发送素材（可多条）</ElDivider>
        <ElFormItem label="文本条数">
          <ElInputNumber v-model="form.textSendCount" :min="0" :max="5" @change="syncSlotCounts" />
        </ElFormItem>
        <ElFormItem v-for="slot in textSlotRows" :key="`t-${slot.slotIndex}`" :label="`文本 ${slot.slotIndex}`">
          <div class="slot-row">
            <span class="picked">{{ slot.materialName || '未选择' }}</span>
            <ElButton @click="openPicker('text', slot.slotIndex)">从素材库选择</ElButton>
          </div>
        </ElFormItem>
        <ElFormItem label="图片条数">
          <ElInputNumber v-model="form.imageSendCount" :min="0" :max="5" @change="syncSlotCounts" />
        </ElFormItem>
        <ElFormItem v-for="slot in imageSlotRows" :key="`i-${slot.slotIndex}`" :label="`图片 ${slot.slotIndex}`">
          <div class="slot-row">
            <span class="picked">{{ slot.materialName || '未选择' }}</span>
            <ElButton @click="openPicker('image', slot.slotIndex)">从素材库选择</ElButton>
          </div>
        </ElFormItem>

        <ElFormItem label="启用">
          <ElSwitch v-model="form.enabled" />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="visible = false">取消</ElButton>
        <ElButton type="primary" @click="save">保存</ElButton>
      </template>
    </ElDialog>

    <MaterialPickerDialog
      v-model="pickerOpen"
      :restrict-kind="pickerKind"
      :materials="materials"
      :groups="materialGroups"
      :current-id="pickerCurrentId"
      single
      @pick="onMaterialPicked"
    />
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, reactive, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { ElMessage } from 'element-plus'
  import {
    fetchIntelliSopDefinitions,
    fetchIntelliSopMaterialGroups,
    fetchIntelliSopMaterials,
    fetchIntelliSopOrchestrations,
    saveIntelliSopOrchestration
  } from '@/api/intelligent-sop'
  import type {
    IntelliSopDefinition,
    IntelliSopMaterial,
    IntelliSopMaterialGroup,
    IntelliSopOrchestrationItem,
    MaterialKind,
    OrchestrationMaterialSlot
  } from '@/types/intelligent-sop'
  import { TRIGGER_KIND_LABEL } from '@/types/intelligent-sop'
  import MaterialPickerDialog from './components/MaterialPickerDialog.vue'

  const route = useRoute()
  const router = useRouter()
  const loading = ref(false)
  const list = ref<IntelliSopOrchestrationItem[]>([])
  const sceneFilter = ref('')
  const highlightOrchId = ref('')
  const sops = ref<IntelliSopDefinition[]>([])
  const materials = ref<IntelliSopMaterial[]>([])
  const materialGroups = ref<IntelliSopMaterialGroup[]>([])
  const visible = ref(false)

  const pickerOpen = ref(false)
  const pickerKind = ref<MaterialKind>('text')
  const pickerSlotIndex = ref(1)
  const pickerCurrentId = ref('')

  const emptyOrch = (): IntelliSopOrchestrationItem => ({
    id: '',
    sopId: '',
    sopName: '',
    name: '',
    deptName: '',
    triggerKind: 'fixed_time',
    triggerDesc: '',
    generateTime: '',
    remindTime: '',
    audienceRule: '',
    textSendCount: 1,
    imageSendCount: 1,
    materialSlots: [],
    textMaterialId: '',
    textMaterialName: '',
    imageMaterialId: '',
    imageMaterialName: '',
    enabled: true
  })

  const form = reactive<IntelliSopOrchestrationItem>(emptyOrch())

  const displayList = computed(() => {
    if (!sceneFilter.value) return list.value
    return list.value.filter((row) => row.sopId === sceneFilter.value)
  })

  const textSlotRows = computed(() =>
    slotsByKind('text').slice(0, Math.max(0, form.textSendCount))
  )
  const imageSlotRows = computed(() =>
    slotsByKind('image').slice(0, Math.max(0, form.imageSendCount))
  )

  function slotsByKind(kind: MaterialKind) {
    const indices = Array.from({ length: kind === 'text' ? form.textSendCount : form.imageSendCount }, (_, i) => i + 1)
    return indices.map((slotIndex) => {
      const hit = form.materialSlots.find((s) => s.kind === kind && s.slotIndex === slotIndex)
      return (
        hit || {
          slotIndex,
          kind,
          materialId: '',
          materialName: ''
        }
      )
    })
  }

  function syncSlotCounts() {
    const next: OrchestrationMaterialSlot[] = []
    for (let i = 1; i <= form.textSendCount; i += 1) {
      const old = form.materialSlots.find((s) => s.kind === 'text' && s.slotIndex === i)
      next.push(
        old || { slotIndex: i, kind: 'text', materialId: '', materialName: '' }
      )
    }
    for (let i = 1; i <= form.imageSendCount; i += 1) {
      const old = form.materialSlots.find((s) => s.kind === 'image' && s.slotIndex === i)
      next.push(
        old || { slotIndex: i, kind: 'image', materialId: '', materialName: '' }
      )
    }
    form.materialSlots = next
  }

  function triggerLabel(kind: IntelliSopOrchestrationItem['triggerKind']) {
    return TRIGGER_KIND_LABEL[kind]
  }

  function sendSummary(row: IntelliSopOrchestrationItem) {
    const t = row.textSendCount ?? row.materialSlots.filter((s) => s.kind === 'text').length
    const i = row.imageSendCount ?? row.materialSlots.filter((s) => s.kind === 'image').length
    return `文本 ${t} 条 · 图片 ${i} 张`
  }

  function normalizeRow(row: IntelliSopOrchestrationItem): IntelliSopOrchestrationItem {
    const copy = { ...row, materialSlots: [...(row.materialSlots || [])] }
    if (!copy.materialSlots.length) {
      if (copy.textMaterialId) {
        copy.materialSlots.push({
          slotIndex: 1,
          kind: 'text',
          materialId: copy.textMaterialId,
          materialName: copy.textMaterialName
        })
      }
      if (copy.imageMaterialId) {
        copy.materialSlots.push({
          slotIndex: 1,
          kind: 'image',
          materialId: copy.imageMaterialId,
          materialName: copy.imageMaterialName
        })
      }
    }
    copy.textSendCount =
      copy.textSendCount ?? copy.materialSlots.filter((s) => s.kind === 'text').length ?? 1
    copy.imageSendCount =
      copy.imageSendCount ?? copy.materialSlots.filter((s) => s.kind === 'image').length ?? 1
    return copy
  }

  function syncFromRoute() {
    const scene = String(route.query.scene || '')
    const highlight = String(route.query.highlight || '')
    sceneFilter.value = scene
    highlightOrchId.value = highlight
  }

  function onSceneFilterChange() {
    router.replace({
      path: '/intelligent-sop/orchestration',
      query: sceneFilter.value ? { scene: sceneFilter.value } : {}
    })
  }

  function rowClassName({ row }: { row: IntelliSopOrchestrationItem }) {
    return row.id === highlightOrchId.value ? 'orch-row-highlight' : ''
  }

  async function load() {
    loading.value = true
    try {
      const [orch, sop, mat, grp] = await Promise.all([
        fetchIntelliSopOrchestrations(),
        fetchIntelliSopDefinitions(),
        fetchIntelliSopMaterials(),
        fetchIntelliSopMaterialGroups()
      ])
      list.value = orch.data
      sops.value = sop.data
      materials.value = mat.data
      materialGroups.value = grp.data
    } finally {
      loading.value = false
    }
  }

  function openCreate() {
    Object.assign(form, emptyOrch())
    if (sops.value[0]) form.sopId = sops.value[0].id
    syncSlotCounts()
    visible.value = true
  }

  function openEdit(row: IntelliSopOrchestrationItem) {
    Object.assign(form, normalizeRow(row))
    syncSlotCounts()
    visible.value = true
  }

  function openPicker(kind: MaterialKind, slotIndex: number) {
    pickerKind.value = kind
    pickerSlotIndex.value = slotIndex
    const hit = form.materialSlots.find((s) => s.kind === kind && s.slotIndex === slotIndex)
    pickerCurrentId.value = hit?.materialId || ''
    pickerOpen.value = true
  }

  function onMaterialPicked(mat: IntelliSopMaterial) {
    let slot = form.materialSlots.find(
      (s) => s.kind === pickerKind.value && s.slotIndex === pickerSlotIndex.value
    )
    if (!slot) {
      slot = {
        slotIndex: pickerSlotIndex.value,
        kind: pickerKind.value,
        materialId: '',
        materialName: ''
      }
      form.materialSlots.push(slot)
    }
    slot.materialId = mat.id
    slot.materialName = mat.title || mat.name
  }

  async function save() {
    if (!form.sopId || !form.name.trim()) {
      ElMessage.warning('请选择所属场景并填写实例名称')
      return
    }
    syncSlotCounts()
    const texts = form.materialSlots.filter((s) => s.kind === 'text' && s.materialId)
    const images = form.materialSlots.filter((s) => s.kind === 'image' && s.materialId)
    if (form.textSendCount > 0 && texts.length < form.textSendCount) {
      ElMessage.warning('请为每条文本选择素材')
      return
    }
    if (form.imageSendCount > 0 && images.length < form.imageSendCount) {
      ElMessage.warning('请为每张图片选择素材')
      return
    }
    await saveIntelliSopOrchestration({ ...form, materialSlots: form.materialSlots.slice() })
    ElMessage.success('已保存')
    visible.value = false
    load()
  }

  watch(() => route.query, syncFromRoute, { deep: true })
  onMounted(() => {
    syncFromRoute()
    load()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .table-toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    align-items: center;
    margin-bottom: 12px;
  }

  :deep(.orch-row-highlight) {
    --el-table-tr-bg-color: var(--el-color-primary-light-9);
  }

  .field-hint {
    margin-left: 10px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .table-card {
    margin-top: 12px;
  }

  .slot-row {
    display: flex;
    gap: 12px;
    align-items: center;
    width: 100%;

    .picked {
      flex: 1;
      font-size: 13px;
      color: var(--el-text-color-regular);
    }
  }
</style>