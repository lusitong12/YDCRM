<template>
  <!-- 文本素材：只填内容，不填名称 -->
  <div class="rich-text">
    <Toolbar :editor="editorRef" :default-config="toolbarConfig" mode="default" />
    <Editor
      :model-value="modelValue"
      :default-config="editorConfig"
      mode="default"
      @onCreated="onCreated"
      @update:model-value="onInput"
    />
  </div>
</template>

<script setup lang="ts">
  import { onBeforeUnmount, shallowRef } from 'vue'
  import type { IDomEditor, IEditorConfig, IToolbarConfig } from '@wangeditor/editor'
  import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
  import '@wangeditor/editor/dist/css/style.css'

  const props = defineProps<{ modelValue: string }>()
  const emit = defineEmits<{ 'update:modelValue': [string] }>()

  const editorRef = shallowRef<IDomEditor>()
  const toolbarConfig: Partial<IToolbarConfig> = {
    toolbarKeys: [
      'bold',
      'italic',
      'underline',
      'through',
      'color',
      'bulletedList',
      'numberedList',
      'insertLink',
      'undo',
      'redo'
    ]
  }
  const editorConfig: Partial<IEditorConfig> = { placeholder: '请输入文本内容' }

  function onCreated(editor: IDomEditor) {
    editorRef.value = editor
  }

  function onInput(value: string) {
    if (value === props.modelValue) return
    emit('update:modelValue', value)
  }

  onBeforeUnmount(() => {
    editorRef.value?.destroy()
  })
</script>

<style lang="scss" scoped>
  .rich-text {
    width: 100%;
    overflow: hidden;
    border: 1px solid var(--el-border-color);
    border-radius: 4px;
  }

  .rich-text :deep(.w-e-text-container) {
    height: 140px !important;
  }
</style>
