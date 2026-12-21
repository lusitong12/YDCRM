<template>
  <ElFormItem label="适用部门" required>
    <DeptTreePicker
      :model-value="deptIds"
      class="dept-field"
      :data="deptTree"
      value-field="id"
      coverage-mode
      show-self-node
      placeholder="请选择适用部门（选上级含下级，新增下级自动纳入）"
      @update:model-value="onUsableChange"
    />
  </ElFormItem>
</template>

<script setup lang="ts">
  import { INTELLI_SOP_DEPT_TREE } from '@/constants/intelligent-sop-dept-tree'
  import DeptTreePicker from '@/views/mini-program-ops/components/DeptTreePicker.vue'

  defineOptions({ name: 'MaterialDeptFields' })

  defineProps<{
    deptIds: string[]
  }>()

  const emit = defineEmits<{
    'update:deptIds': [string[]]
  }>()

  const deptTree = INTELLI_SOP_DEPT_TREE

  function onUsableChange(val: string[]) {
    emit('update:deptIds', val || [])
  }
</script>

<style lang="scss" scoped>
  .dept-field {
    width: 100%;
  }
</style>
