<!-- 关键词输入：输入框 + 确认，下方展示可删除标签 -->
<template>
  <div class="keyword-tag-input">
    <div class="keyword-tag-input__row">
      <ElInput
        v-model="draft"
        :placeholder="placeholder"
        :maxlength="maxLength"
        :disabled="isDisabled || reachedMax"
        clearable
        @keyup.enter.prevent="handleConfirm"
      />
      <ElButton
        type="primary"
        class="btn-add"
        :disabled="isDisabled || reachedMax || !draft.trim()"
        @click="handleConfirm"
      >
        确认
      </ElButton>
    </div>

    <div v-if="keywords.length" class="keyword-tag-input__tags">
      <ElTag
        v-for="(item, index) in keywords"
        :key="`${item}-${index}`"
        :closable="!isDisabled"
        :disable-transitions="false"
        @close="removeAt(index)"
      >
        {{ item }}
      </ElTag>
    </div>

    <span v-if="hint" class="field-hint">{{ hint }}</span>
  </div>
</template>

<script setup lang="ts">
  import { ElMessage, useFormDisabled } from 'element-plus'
  import { computed, ref, toRef } from 'vue'

  const props = withDefaults(
    defineProps<{
      modelValue?: string[]
      maxCount?: number
      maxLength?: number
      placeholder?: string
      hint?: string
      disabled?: boolean
      emptyMessage?: string
      tooManyMessage?: string
      tooLongMessage?: string
      duplicateMessage?: string
    }>(),
    {
      maxCount: 20,
      maxLength: 20,
      placeholder: '输入关键词后点击确认添加',
      hint: '',
      disabled: false,
      emptyMessage: '关键词不能为空',
      tooManyMessage: '关键词数量已达上限',
      tooLongMessage: '单个关键词过长',
      duplicateMessage: '该关键词已添加'
    }
  )

  const emit = defineEmits<{ 'update:modelValue': [value: string[]] }>()

  const draft = ref('')
  const isDisabled = useFormDisabled(toRef(props, 'disabled'))
  const keywords = computed(() => props.modelValue ?? [])
  const reachedMax = computed(() => keywords.value.length >= props.maxCount)

  function handleConfirm() {
    if (isDisabled.value || reachedMax.value) return

    const value = draft.value.trim()
    if (!value) {
      ElMessage.warning(props.emptyMessage)
      return
    }
    if (value.length > props.maxLength) {
      ElMessage.warning(props.tooLongMessage)
      return
    }
    if (keywords.value.includes(value)) {
      ElMessage.warning(props.duplicateMessage)
      return
    }
    if (keywords.value.length >= props.maxCount) {
      ElMessage.warning(props.tooManyMessage)
      return
    }

    emit('update:modelValue', [...keywords.value, value])
    draft.value = ''
  }

  function removeAt(index: number) {
    if (isDisabled.value) return
    const next = [...keywords.value]
    next.splice(index, 1)
    emit('update:modelValue', next)
  }
</script>

<style scoped lang="scss">
  .keyword-tag-input {
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 100%;
  }

  .keyword-tag-input__row {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;

    .el-input {
      flex: 1;
    }
  }

  .keyword-tag-input__tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .field-hint {
    color: var(--el-text-color-secondary);
    font-size: 12px;
    line-height: 1.4;
  }
</style>
