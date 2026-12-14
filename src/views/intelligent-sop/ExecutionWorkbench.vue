<template>
  <div class="sop-shell">
    <SopSubTaskSendPane />
  </div>
</template>

<script setup lang="ts">
  import SopSubTaskSendPane from './SopSubTaskSendPane.vue'

  defineOptions({ name: 'IntelligentSopExecutionWorkbench' })
</script>

<style lang="scss" scoped>
  .sop-shell {
    height: 100%;
    min-height: 0;
  }
</style>
