<template>
  <section class="collapse-section">
    <header class="section-head" @click="emit('toggle')">
      <div class="head-left">
        <span class="title">{{ title }}</span>
        <span v-if="count != null" class="count">{{ count }}</span>
      </div>
      <ElIcon class="arrow" :class="{ open: expanded }"><ArrowDown /></ElIcon>
    </header>
    <div v-show="expanded" class="section-body">
      <slot />
      <div v-if="showMore" class="more-row">
        <ElButton link type="primary" @click.stop="emit('more')">
          {{ moreText }}
        </ElButton>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { ArrowDown } from '@element-plus/icons-vue'

  withDefaults(
    defineProps<{
      title: string
      expanded?: boolean
      count?: number
      showMore?: boolean
      moreText?: string
    }>(),
    { expanded: true, showMore: false, moreText: '展开全部' }
  )

  const emit = defineEmits<{ toggle: []; more: [] }>()
</script>

<style scoped lang="scss">
  .collapse-section {
    margin-bottom: 12px;
    background: var(--el-bg-color);
    border-radius: 12px;
    border: 1px solid var(--el-border-color-lighter);
    overflow: hidden;
  }

  .section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 18px;
    cursor: pointer;
    user-select: none;

    &:hover {
      background: var(--el-fill-color-lighter);
    }
  }

  .head-left {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .title {
    font-size: 15px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  .count {
    min-width: 20px;
    height: 20px;
    padding: 0 6px;
    border-radius: 10px;
    background: var(--el-color-primary-light-9);
    color: var(--el-color-primary);
    font-size: 12px;
    line-height: 20px;
    text-align: center;
  }

  .arrow {
    transition: transform 0.2s ease;
    color: var(--el-text-color-secondary);

    &.open {
      transform: rotate(180deg);
    }
  }

  .section-body {
    padding: 0 18px 16px;
  }

  .more-row {
    margin-top: 8px;
    text-align: center;
  }
</style>
