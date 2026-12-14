<template>
  <ElDialog
    :model-value="modelValue"
    title="当日 SOP 草稿 · 审核卡片"
    width="860px"
    @close="emit('update:modelValue', false)"
  >
    <ElAlert
      v-if="task && !task.marketReady"
      type="warning"
      :closable="false"
      show-icon
      title="变量/客群未就绪：仅待准备，不可发送。"
      class="mb12"
    />
    <ElAlert v-else :closable="false" type="info" show-icon class="mb12">
      <template #title>
        经理只需：① 确认今日策略 → ② 必要时一句指令换槽位片段 → ③ 确认发送。不维护模板、不重写全文。
      </template>
    </ElAlert>

    <template v-if="task">
      <section class="block">
        <h4>① 今日策略标签</h4>
        <ElRadioGroup v-model="strategyTagLocal" size="small">
          <ElRadioButton
            v-for="tag in task.strategyTagOptions || []"
            :key="tag"
            :value="tag"
          >
            {{ tag }}
          </ElRadioButton>
        </ElRadioGroup>
        <p class="meta">默认来自班级进度/排期；切换后将重新匹配策略说明槽位（原型示意）。</p>
      </section>

      <section class="block">
        <h4>② 装配结果（按槽位）</h4>
        <ElTable v-if="task.assembledSlots?.length" :data="task.assembledSlots" size="small" border>
          <ElTableColumn prop="label" label="槽位" width="88" />
          <ElTableColumn prop="fragmentName" label="素材片段" min-width="140" />
          <ElTableColumn label="预览" min-width="160">
            <template #default="{ row }">
              <span :class="{ highlight: row.changed }">{{ row.preview }}</span>
            </template>
          </ElTableColumn>
          <ElTableColumn label="锁定" width="64" align="center">
            <template #default="{ row }">
              <ElTag v-if="row.locked" type="danger" size="small">锁定</ElTag>
            </template>
          </ElTableColumn>
        </ElTable>
        <pre v-else class="body">{{ bodyText }}</pre>
      </section>

      <ElRow :gutter="16">
        <ElCol :span="14">
          <section class="block">
            <h4>合规骨架（不可改）</h4>
            <p class="locked">{{ task.complianceLocked }}</p>
            <h4>一句指令（作用于槽位片段）</h4>
            <ElInput v-model="instruction" placeholder="如：策略重点换B、行情语气再稳、图片换持仓安抚" />
            <MaterialInstructionPrompts v-model="instruction" :active="modelValue" />
            <ElButton class="mt8" type="primary" plain @click="emit('regen', instruction)">解析指令并替换槽位</ElButton>
            <p v-if="task.revisionNote" class="meta highlight">{{ task.revisionNote }}</p>
          </section>
        </ElCol>
        <ElCol :span="10">
          <section class="block">
            <h4>配图 · {{ IMAGE_PATH_LABEL[task.imagePath] }}</h4>
            <ElImage :src="task.imagePreview" fit="contain" class="preview" />
            <ElTag v-if="task.aigcLabeled" size="small" type="warning">AIGC 标识</ElTag>
          </section>
          <section class="block">
            <h4>③ 目标客群</h4>
            <ElTag v-for="tag in task.audienceTags" :key="tag" class="tag" size="small">{{ tag }}</ElTag>
            <p class="meta">{{ task.audienceSummary }}</p>
          </section>
        </ElCol>
      </ElRow>
    </template>

    <template #footer>
      <ElButton @click="emit('skip')">今日不发</ElButton>
      <ElButton @click="emit('update:modelValue', false)">关闭</ElButton>
      <ElButton v-if="task?.status === 'pending'" type="warning" @click="emit('approve')">标记已确认</ElButton>
      <ElButton
        type="primary"
        :disabled="!task?.marketReady || task?.status === 'preparing'"
        @click="emit('send')"
      >
        确认发送
      </ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { IMAGE_PATH_LABEL, type IntelliSopExecutionTask } from '@/types/intelligent-sop'
  import MaterialInstructionPrompts from './MaterialInstructionPrompts.vue'

  const props = defineProps<{
    modelValue: boolean
    task: IntelliSopExecutionTask | null
    editCopy: string
  }>()
  const emit = defineEmits<{
    'update:modelValue': [boolean]
    regen: [string]
    approve: []
    send: []
    skip: []
  }>()

  const instruction = ref('')
  const strategyTagLocal = ref('')

  const bodyText = computed(() => props.editCopy || props.task?.copyDraft || '')

  watch(
    () => props.modelValue,
    (open) => {
      if (!open) return
      instruction.value = ''
      strategyTagLocal.value = props.task?.strategyTag || ''
    }
  )
</script>

<style lang="scss" scoped>
  .mb12 {
    margin-bottom: 12px;
  }

  .mt8 {
    margin-top: 8px;
  }

  .block {
    margin-bottom: 14px;

    h4 {
      margin: 0 0 8px;
      font-size: 13px;
      font-weight: 600;
    }
  }

  .locked {
    margin: 0;
    padding: 8px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
    background: var(--el-fill-color-light);
    border-radius: 4px;
  }

  .body {
    margin: 0;
    padding: 8px;
    font-family: inherit;
    font-size: 13px;
    white-space: pre-wrap;
    border: 1px solid var(--el-border-color);
    border-radius: 4px;
  }

  .preview {
    width: 100%;
    height: 120px;
    border: 1px dashed var(--el-border-color);
    border-radius: 4px;
  }

  .tag {
    margin: 0 6px 6px 0;
  }

  .meta {
    margin: 6px 0 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .highlight {
    color: var(--el-color-primary);
  }
</style>