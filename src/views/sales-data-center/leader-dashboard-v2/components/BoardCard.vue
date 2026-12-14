<!-- 看板区块卡片 -->
<template>
  <ElCard shadow="never" class="board-card">
    <div class="head">
      <h3>{{ title }}</h3>
      <slot name="extra" />
    </div>
    <slot />
  </ElCard>
</template>

<script setup lang="ts">
  defineOptions({ name: 'LeaderBoardV2Card' })

  defineProps<{ title: string }>()
</script>

<style scoped lang="scss">
  .board-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 16px 20px;
    }
  }

  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;

    h3 {
      margin: 0;
      font-size: 15px;
      font-weight: 600;
    }
  }
</style>
