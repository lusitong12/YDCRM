<template>
  <ElDialog v-model="visible" title="复制" width="480px" destroy-on-close @closed="onClosed">
    <ElForm label-width="96px">
      <ElFormItem label="新标题" required>
        <ElInput v-model="title" />
      </ElFormItem>
      <ElFormItem label="目标分组" required>
        <ElSelect v-model="groupId" style="width: 100%">
          <ElOption v-for="g in groups" :key="g.id" :label="g.name" :value="g.id" />
        </ElSelect>
      </ElFormItem>
      <p class="hint">复制后生成新素材 id，可与源素材独立启用/禁用与指令修订。</p>
    </ElForm>
    <template #footer>
      <ElButton @click="visible = false">取消</ElButton>
      <ElButton type="primary" :loading="loading" @click="submit">确认复制</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { ref, watch } from 'vue'
  import { ElMessage } from 'element-plus'

  defineOptions({ name: 'MaterialCopyDialog' })

  import { duplicateIntelliSopMaterial } from '@/api/intelligent-sop'
  import type { IntelliSopMaterial, IntelliSopMaterialGroup } from '@/types/intelligent-sop'

  const props = defineProps<{
    groups: IntelliSopMaterialGroup[]
  }>()

  const emit = defineEmits<{ done: [] }>()

  const visible = defineModel<boolean>('visible', { default: false })
  const source = defineModel<IntelliSopMaterial | null>('source', { default: null })

  const title = ref('')
  const groupId = ref('')
  const loading = ref(false)

  watch(visible, (open) => {
    if (!open || !source.value) return
    title.value = `${source.value.title}（副本）`
    groupId.value = source.value.groupId
  })

  function onClosed() {
    source.value = null
  }

  async function submit() {
    if (!source.value?.id) return
    if (!title.value.trim()) {
      ElMessage.warning('请填写新标题')
      return
    }
    loading.value = true
    try {
      await duplicateIntelliSopMaterial(source.value.id, {
        groupId: groupId.value,
        title: title.value.trim()
      })
      ElMessage.success('复制成功')
      visible.value = false
      emit('done')
    } finally {
      loading.value = false
    }
  }
</script>

<style scoped>
  .hint {
    margin: 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
</style>