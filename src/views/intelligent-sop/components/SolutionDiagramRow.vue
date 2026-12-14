<template>
  <ElCard shadow="never" class="diag-row">
    <template #header>方案示意图（与整体规划对齐）</template>
    <ElRow :gutter="12">
      <ElCol v-for="item in items" :key="item.src" :span="8">
        <div class="tile">
          <ElImage :src="item.src" :preview-src-list="previewList" fit="contain" class="img" />
          <span>{{ item.title }}</span>
        </div>
      </ElCol>
    </ElRow>
  </ElCard>
</template>

<script setup lang="ts">
  const items = [
    { title: '分层方案架构', src: '/sop-proto/intelligent-sop-solution-arch.png' },
    { title: '经理日业务流程', src: '/sop-proto/intelligent-sop-main-flow.png' },
    { title: '核心实体关系', src: '/sop-proto/intelligent-sop-data-er.png' }
  ] as const

  const previewList = items.map((i) => i.src)
</script>

<style lang="scss" scoped>
  .diag-row {
    margin: 0 0 12px;
  }

  .tile {
    display: flex;
    flex-direction: column;
    gap: 6px;
    align-items: center;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .img {
    width: 100%;
    height: 140px;
    background: var(--el-fill-color-lighter);
    border-radius: 6px;
  }
</style>