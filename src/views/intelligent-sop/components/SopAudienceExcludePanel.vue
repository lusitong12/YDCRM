<template>
  <div class="exclude-panel">
    <div class="condition-actions">
      <ElButton type="primary" @click="openDialog">配置排除条件</ElButton>
      <ElButton v-if="summaryText" @click="openDialog">编辑</ElButton>
      <ElButton v-if="summaryText" @click="clearAll">清空</ElButton>
    </div>
    <div class="condition-echo" :class="{ 'condition-echo--empty': !summaryText }">
      <template v-if="summaryText">
        <p class="echo-label">已设排除条件（选填）</p>
        <p class="echo-text">{{ summaryText }}</p>
      </template>
      <p v-else class="echo-empty">选填：需要时配置排除条件；不配置则不排除</p>
    </div>

    <SopAudienceConditionDialog
      v-model="dialogVisible"
      variant="exclude"
      title="排除客户条件"
      :groups="groups"
      @confirm="onConfirm"
    />
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import {
    defaultAudienceConditionGroup,
    ensureConditionGroups,
    formatConditionGroupsSummary
  } from '@/constants/sop-audience-filter'
  import type { SopAudienceConditionGroup } from '@/types/intelligent-sop'
  import SopAudienceConditionDialog from './SopAudienceConditionDialog.vue'

  defineOptions({ name: 'SopAudienceExcludePanel' })

  export type SopAudienceExcludeConfig = {
    /** 有有效条件即排除；空则不排除 */
    conditionGroups: SopAudienceConditionGroup[]
  }

  const model = defineModel<SopAudienceExcludeConfig>({ required: true })

  const dialogVisible = ref(false)

  const groups = computed(() => model.value.conditionGroups || [])

  const summaryText = computed(() =>
    formatConditionGroupsSummary(ensureConditionGroups({ conditionGroups: groups.value }))
  )

  function openDialog() {
    if (!model.value.conditionGroups?.length) {
      model.value.conditionGroups = [defaultAudienceConditionGroup()]
    }
    dialogVisible.value = true
  }

  function onConfirm(next: SopAudienceConditionGroup[]) {
    model.value.conditionGroups = next
  }

  function clearAll() {
    model.value.conditionGroups = []
  }
</script>

<style lang="scss" scoped>
  .exclude-panel {
    padding: 4px 0;
  }

  .condition-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 10px;
  }

  .condition-echo {
    padding: 12px 14px;
    background: var(--el-fill-color-lighter);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 8px;
  }

  .condition-echo--empty {
    background: var(--el-fill-color-blank);
  }

  .echo-label {
    margin: 0 0 6px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .echo-text {
    margin: 0;
    font-size: 13px;
    line-height: 1.6;
    color: var(--el-text-color-primary);
    word-break: break-word;
  }

  .echo-empty {
    margin: 0;
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }
</style>
