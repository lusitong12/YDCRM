<template>
  <div class="flow-strip">
    <div v-for="(node, i) in nodes" :key="node.key" class="flow-node-wrap">
      <button type="button" class="flow-node" @click="$emit('navigate', node.route)">
        <span class="num">{{ i + 1 }}</span>
        <span class="name">{{ node.label }}</span>
        <span class="hint">{{ node.hint }}</span>
      </button>
      <span v-if="i < nodes.length - 1" class="arrow" aria-hidden="true">→</span>
    </div>
  </div>
</template>

<script setup lang="ts">
  defineProps<{
    nodes: { key: string; label: string; hint: string; route: string }[]
  }>()
  defineEmits<{ navigate: [route: string] }>()
</script>

<style lang="scss" scoped>
  .flow-strip {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 8px;
    align-items: center;
    padding: 12px;
    margin: 12px 0;
    background: linear-gradient(90deg, var(--el-color-primary-light-9), var(--el-fill-color-blank));
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 8px;
  }

  .flow-node-wrap {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .flow-node {
    display: flex;
    flex-direction: column;
    gap: 2px;
    align-items: flex-start;
    min-width: 120px;
    padding: 8px 12px;
    cursor: pointer;
    background: #fff;
    border: 1px solid var(--el-border-color);
    border-radius: 6px;
    transition: border-color 0.15s;

    &:hover {
      border-color: var(--el-color-primary);
    }

    .num {
      font-size: 11px;
      font-weight: 700;
      color: var(--el-color-primary);
    }

    .name {
      font-size: 13px;
      font-weight: 600;
      color: var(--el-text-color-primary);
    }

    .hint {
      font-size: 11px;
      color: var(--el-text-color-secondary);
    }
  }

  .arrow {
    font-size: 16px;
    color: var(--el-text-color-placeholder);
  }
</style>