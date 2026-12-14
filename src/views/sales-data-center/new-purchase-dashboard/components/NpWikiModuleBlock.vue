<template>
  <div class="wiki-block">
    <div class="wiki-block-hdr">
      <div class="titles">
        <span class="title">{{ title }}</span>
        <span v-if="sub" class="sub">{{ sub }}</span>
      </div>
      <ElButton
        v-if="detailKey"
        link
        type="primary"
        @click="emit('more', detailKey)"
      >
        查看更多
      </ElButton>
    </div>
    <slot />
  </div>
</template>

<script setup lang="ts">
  import type { NpWikiModuleKey } from '../np-wiki-module-keys'

  defineProps<{
    title: string
    sub?: string
    detailKey?: NpWikiModuleKey
  }>()

  const emit = defineEmits<{
    more: [key: NpWikiModuleKey]
  }>()
</script>

<style scoped lang="scss">
  .wiki-block {
    padding: 16px 0;

    &:first-child {
      padding-top: 8px;
    }

    & + .wiki-block {
      border-top: 1px solid var(--el-border-color-lighter);
    }
  }

  .wiki-block-hdr {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
    gap: 12px;
  }

  .titles {
    display: flex;
    align-items: baseline;
    gap: 10px;
    flex-wrap: wrap;
  }

  .title {
    font-size: 15px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  .sub {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
</style>