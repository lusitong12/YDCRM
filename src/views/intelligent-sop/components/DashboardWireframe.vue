<template>
  <!-- 看板线框：区块示意 -->
  <div class="wire">
    <div v-for="(zone, i) in zones" :key="i" class="zone" :style="{ minHeight: `${zone.height}px` }">
      <span class="label">{{ zone.label }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
  defineProps<{ zones: { label: string; height: number }[] }>()
</script>

<style lang="scss" scoped>
  .wire {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 8px;
    background: var(--el-fill-color-lighter);
    border-radius: 6px;
  }

  .zone {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 8px;
    background: #fff;
    border: 1px dashed var(--el-border-color);
    border-radius: 4px;
  }

  .label {
    font-size: 12px;
    color: var(--el-text-color-secondary);
    text-align: center;
  }
</style>