<template>
  <ElDialog
    :model-value="modelValue"
    :title="title"
    :width="width"
    class="audience-condition-dialog"
    destroy-on-close
    @close="emit('update:modelValue', false)"
  >
    <SopAudienceConditionBuilder
      ref="builderRef"
      :groups="groups"
      :forbid-duplicate-baseline="forbidDuplicateBaseline"
      :variant="variant"
    />

    <template #footer>
      <ElButton @click="emit('update:modelValue', false)">取消</ElButton>
      <ElButton type="primary" @click="confirm">确定</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import type { SopAudienceConditionGroup } from '@/types/intelligent-sop'
  import SopAudienceConditionBuilder from './SopAudienceConditionBuilder.vue'

  defineOptions({ name: 'SopAudienceConditionDialog' })

  const props = withDefaults(
    defineProps<{
      modelValue: boolean
      groups: SopAudienceConditionGroup[]
      title?: string
      width?: string
      /** include=圈选；exclude=排除（指标库不同） */
      variant?: 'include' | 'exclude'
      /** 本任务追加时禁止与模板客群重复的条件 */
      forbidDuplicateBaseline?: SopAudienceConditionGroup[]
    }>(),
    {
      title: '用户条件',
      width: '1120px',
      variant: 'include'
    }
  )

  const emit = defineEmits<{
    'update:modelValue': [boolean]
    confirm: [SopAudienceConditionGroup[]]
  }>()

  const builderRef = ref<InstanceType<typeof SopAudienceConditionBuilder> | null>(null)

  function confirm() {
    const res = builderRef.value?.validate()
    if (!res?.ok) return
    emit('confirm', res.groups ?? [])
    emit('update:modelValue', false)
  }
</script>
