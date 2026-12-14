<!-- 红灯生成的本周动作，确认后不改指标 -->
<template>
  <BoardCard title="本周动作">
    <template v-if="!actions.length">
      <p class="quiet">本周无须动作</p>
    </template>
    <template v-else>
      <ElTable :data="actions">
        <ElTableColumn prop="type" label="动作" min-width="120" />
        <ElTableColumn prop="reason" label="原因" min-width="280" />
        <ElTableColumn prop="targetName" label="对象" min-width="120" />
      </ElTable>
      <div class="foot">
        <ElButton v-if="!confirmed" type="primary" :loading="confirming" @click="$emit('confirm')">
          确认本周动作
        </ElButton>
        <span v-else class="quiet">已确认 {{ confirmedAt }}</span>
      </div>
    </template>
  </BoardCard>
</template>

<script setup lang="ts">
  import type { ActionItem } from '@/types/leader-dashboard-v2'
  import BoardCard from './BoardCard.vue'

  defineOptions({ name: 'LeaderBoardV2Actions' })

  defineProps<{
    actions: ActionItem[]
    confirmed: boolean
    confirmedAt: string
    confirming: boolean
  }>()

  defineEmits<{ confirm: [] }>()
</script>

<style scoped lang="scss">
  .quiet {
    margin: 0;
    color: var(--el-text-color-secondary);
    font-size: 13px;
  }

  .foot {
    margin-top: 12px;
  }
</style>
