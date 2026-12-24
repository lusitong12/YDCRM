<template>
  <ElDialog
    v-model="visible"
    :title="title"
    width="720px"
    append-to-body
    class="sop-overlap-dialog"
  >
    <p class="overlap-intro">
      和<strong>{{ overlapNames }}</strong>用户重叠，满足条件都会执行，是否{{ actionText }}？
      系统只提示、不阻断、不限流，确认后照常{{ actionText }}。
    </p>

    <div
      v-for="row in rows"
      :key="row.selfRef ? `${row.selfRef}-${row.otherId}` : row.otherId"
      class="overlap-card"
    >
      <div class="overlap-card__head">
        <span class="overlap-card__name">{{ row.otherName }}</span>
        <ElTag type="warning" size="small">用户重叠</ElTag>
      </div>
      <p v-if="row.selfRef" class="overlap-card__self">
        本模板：{{ selfOf(row)?.name || '—' }}
      </p>
      <p class="overlap-card__note">
        满足各自条件的客户会分别生成并发送，不做跨模板限流；本提示不影响{{ actionText }}与执行。
      </p>
    </div>

    <template #footer>
      <ElButton @click="onCancel">{{ cancelText }}</ElButton>
      <ElButton type="primary" @click="onConfirm">{{ confirmText }}</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { IntelliSopTemplate } from '@/types/intelligent-sop'
  import type { SopOverlapResult } from '@/utils/intelligent-sop-template-overlap'

  defineOptions({ name: 'SopOverlapConfirmDialog' })

  /** 批量校验时按 selfRef 区分「本模板」，单模板保存时不传 */
  type OverlapRow = SopOverlapResult & { selfRef?: string }

  const props = withDefaults(
    defineProps<{
      modelValue: boolean
      self: IntelliSopTemplate | null
      others: IntelliSopTemplate[]
      results: SopOverlapResult[]
      /** 批量场景：参与校验的模板池，按行的 selfRef 取「本模板」 */
      selfPool?: IntelliSopTemplate[]
      title?: string
      /** 动作词，用于文案：保存 / 启用 */
      actionText?: string
      confirmText?: string
      cancelText?: string
    }>(),
    {
      selfPool: () => [],
      title: '用户重叠提醒',
      actionText: '保存',
      confirmText: '确认保存',
      cancelText: '取消'
    }
  )

  const emit = defineEmits<{
    'update:modelValue': [value: boolean]
    confirm: []
    cancel: []
  }>()

  const visible = computed({
    get: () => props.modelValue,
    set: (v: boolean) => emit('update:modelValue', v)
  })

  const rows = computed(() => props.results as OverlapRow[])
  const overlapNames = computed(() => rows.value.map((r) => `「${r.otherName}」`).join('、'))
  const actionText = computed(() => props.actionText)

  function selfOf(row: OverlapRow) {
    if (!row.selfRef) return props.self
    return props.selfPool.find((t) => t.id === row.selfRef) || props.self
  }

  function onConfirm() {
    visible.value = false
    emit('confirm')
  }

  function onCancel() {
    visible.value = false
    emit('cancel')
  }
</script>

<style scoped lang="scss">
  .overlap-intro {
    margin: 0 0 12px;
    font-size: 13px;
    line-height: 1.7;
    color: var(--el-text-color-regular);
  }

  .overlap-card {
    padding: 12px 14px;
    margin-bottom: 12px;
    background: var(--el-fill-color-lighter);
    border-radius: 6px;

    &__head {
      display: flex;
      gap: 8px;
      align-items: center;
      margin-bottom: 8px;
    }

    &__name {
      font-size: 13px;
      font-weight: 600;
      color: var(--el-text-color-primary);
    }

    &__self {
      margin: 0 0 8px;
      font-size: 12px;
      color: var(--el-text-color-regular);
    }

    &__note {
      margin: 8px 0 0;
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }
  }
</style>
