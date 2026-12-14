<template>
  <ElDialog
    :model-value="modelValue"
    title="一键发送"
    width="760px"
    destroy-on-close
    @close="emit('update:modelValue', false)"
  >
    <p class="send-tip"
      >将向 {{ count }} 位客户发送。发送内容与引用素材的操作与 SOP 模板子任务相同。</p
    >
    <div class="contents-block">
      <span class="contents-label">发送内容</span>
      <VueDraggable
        v-model="contents"
        class="content-list"
        :animation="200"
        handle=".content-drag-handle"
        item-key="id"
      >
        <div v-for="(item, index) in contents" :key="item.id" class="content-row">
          <span class="content-drag-handle" title="拖动调整发送顺序">☰</span>
          <span class="content-order">{{ formatOrder(index) }}</span>
          <ElImage
            v-if="item.kind === 'image' && isImagePreview(item.preview)"
            :src="item.preview"
            class="content-thumb"
            fit="cover"
          />
          <div class="content-main">
            <span class="content-type">{{ contentTypeLabel(item) }}</span>
            <span class="content-name">{{ item.materialName }}</span>
          </div>
          <ElButton link type="danger" size="small" @click="removeContent(index)">移除</ElButton>
        </div>
      </VueDraggable>
      <div class="actions">
        <ElButton type="primary" plain size="small" @click="contentOpen = true"
          >+ 发送内容</ElButton
        >
        <ElButton plain size="small" @click="materialOpen = true">引用素材</ElButton>
      </div>
    </div>
    <template #footer>
      <ElButton @click="emit('update:modelValue', false)">取消</ElButton>
      <ElButton type="primary" @click="confirm">发送</ElButton>
    </template>
    <TaskSendContentDialog v-model="contentOpen" @add="onContentAdded" />
    <MaterialPickerDialog
      v-model="materialOpen"
      :materials="materials"
      :groups="groups"
      @picked="onMaterialsPicked"
    />
  </ElDialog>
</template>

<script setup lang="ts">
  import { onMounted, ref, watch } from 'vue'
  import { ElMessage } from 'element-plus'
  import { VueDraggable } from 'vue-draggable-plus'
  import { fetchIntelliSopMaterialGroups, fetchIntelliSopMaterials } from '@/api/intelligent-sop'
  import { INTELLI_MATERIAL_KIND_LABEL } from '@/types/intelligent-sop'
  import type {
    IntelliSopMaterial,
    IntelliSopMaterialGroup,
    SopTemplateTaskContent
  } from '@/types/intelligent-sop'
  import { taskContentFromMaterial } from '@/utils/intelligent-sop-task-content'
  import TaskSendContentDialog from '@/views/intelligent-sop/components/TaskSendContentDialog.vue'
  import MaterialPickerDialog from '@/views/intelligent-sop/components/MaterialPickerDialog.vue'

  const props = defineProps<{
    modelValue: boolean
    count: number
    seed: SopTemplateTaskContent[]
  }>()

  const emit = defineEmits<{
    'update:modelValue': [boolean]
    confirm: [SopTemplateTaskContent[]]
  }>()

  const contents = ref<SopTemplateTaskContent[]>([])
  const contentOpen = ref(false)
  const materialOpen = ref(false)
  const materials = ref<IntelliSopMaterial[]>([])
  const groups = ref<IntelliSopMaterialGroup[]>([])

  watch(
    () => props.modelValue,
    (open) => {
      if (open) contents.value = props.seed.map((item) => ({ ...item }))
    }
  )

  function formatOrder(index: number) {
    return String(index + 1).padStart(2, '0')
  }

  function isImagePreview(preview: string) {
    return preview.startsWith('/') || preview.startsWith('http') || preview.startsWith('blob:')
  }

  function contentTypeLabel(item: SopTemplateTaskContent) {
    if (item.kind === 'voice') return '语音'
    if (item.kind in INTELLI_MATERIAL_KIND_LABEL) {
      return INTELLI_MATERIAL_KIND_LABEL[item.kind as keyof typeof INTELLI_MATERIAL_KIND_LABEL]
    }
    return '内容'
  }

  function removeContent(index: number) {
    contents.value.splice(index, 1)
  }

  function onContentAdded(item: SopTemplateTaskContent) {
    if (contents.value.length >= 10) {
      ElMessage.warning('一次最多 10 条发送内容')
      return
    }
    contents.value.push(item)
  }

  function onMaterialsPicked(items: IntelliSopMaterial[]) {
    const existing = new Set(
      contents.value.filter((item) => item.materialId).map((item) => item.materialId as string)
    )
    let skipped = 0
    for (const mat of items) {
      if (existing.has(mat.id)) {
        skipped += 1
        continue
      }
      if (contents.value.length >= 10) {
        ElMessage.warning('一次最多 10 条发送内容')
        break
      }
      contents.value.push(taskContentFromMaterial(mat))
      existing.add(mat.id)
    }
    if (skipped > 0) ElMessage.info('已跳过已引用的素材')
  }

  function confirm() {
    if (contents.value.length === 0) {
      ElMessage.warning('请添加发送内容或引用素材')
      return
    }
    emit(
      'confirm',
      contents.value.map((item) => ({ ...item }))
    )
  }

  onMounted(async () => {
    const [mat, grp] = await Promise.all([
      fetchIntelliSopMaterials(),
      fetchIntelliSopMaterialGroups()
    ])
    materials.value = mat.data
    groups.value = grp.data
  })
</script>

<style lang="scss" scoped>
  .send-tip {
    margin: 0 0 12px;
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }

  .contents-label {
    display: block;
    margin-bottom: 6px;
    font-size: 12px;
    font-weight: 600;
    color: var(--el-text-color-secondary);
  }

  .content-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-height: 8px;
    margin-bottom: 8px;
  }

  .content-row {
    display: flex;
    gap: 10px;
    align-items: center;
    padding: 8px 10px;
    background: var(--el-fill-color-lighter);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 8px;
  }

  .content-drag-handle {
    flex-shrink: 0;
    color: var(--el-text-color-secondary);
    cursor: move;
  }

  .content-order {
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    font-size: 12px;
    background: var(--el-fill-color);
    border-radius: 6px;
  }

  .content-thumb {
    width: 36px;
    height: 36px;
    border-radius: 4px;
  }

  .content-main {
    display: flex;
    flex: 1;
    gap: 8px;
    min-width: 0;
  }

  .content-type {
    flex-shrink: 0;
    color: var(--el-color-primary);
  }

  .content-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .actions {
    display: flex;
    gap: 8px;
  }
</style>
