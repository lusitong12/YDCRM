<template>
  <ElDialog
    :model-value="modelValue"
    title="手动圈选补发"
    width="1080px"
    top="6vh"
    destroy-on-close
    @close="emit('update:modelValue', false)"
  >
    <div class="manual-body">
      <ManualPane />
    </div>
  </ElDialog>
</template>

<script setup lang="ts">
  import ManualPane from '@/views/new-workbench/sop-standard/ManualPane.vue'

  defineOptions({ name: 'CustomerPoolManualResendDialog' })

  defineProps<{ modelValue: boolean }>()

  const emit = defineEmits<{
    'update:modelValue': [boolean]
  }>()
</script>

<style lang="scss" scoped>
  .manual-body {
    height: 70vh;
  }
</style>
