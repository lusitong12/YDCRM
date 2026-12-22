<template>
  <div class="audience-panel" :class="{ 'audience-panel--readonly': readonly }">
    <div class="condition-block">
      <div v-if="!readonly" class="condition-actions">
        <ElButton type="primary" @click="openDialog">
          {{ summaryText ? '编辑客户条件' : '配置客户条件' }}
        </ElButton>
      </div>
      <div class="condition-echo" :class="{ 'condition-echo--empty': !summaryText }">
        <template v-if="summaryText">
          <p class="echo-label">已设条件</p>
          <p class="echo-text">{{ summaryText }}</p>
        </template>
        <p v-else class="echo-empty">
          {{ readonly ? '未配置条件（按默认范围圈选）' : '客户条件为选填；未配置时按默认条件圈选' }}
        </p>
      </div>
    </div>

    <SopAudienceConditionDialog
      v-if="!readonly"
      v-model="dialogVisible"
      :groups="config.conditionGroups"
      @confirm="onConfirm"
    />
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref, watch } from 'vue'

  defineOptions({ name: 'SopAudienceFilterPanel' })

  import {
    ensureConditionGroups,
    formatAudienceSummary,
    formatConditionGroupsSummary,
    mockEstimateReach,
    normalizeAudienceConfig
  } from '@/constants/sop-audience-filter'
  import type { SopAudienceConditionGroup, SopAudienceConfig } from '@/types/intelligent-sop'
  import SopAudienceConditionDialog from './SopAudienceConditionDialog.vue'

  const config = defineModel<SopAudienceConfig>('config', { required: true })

  const props = withDefaults(
    defineProps<{
      /** 查看 SOP：只读展示，隐藏配置/编辑按钮 */
      readonly?: boolean
    }>(),
    { readonly: false }
  )

  const emit = defineEmits<{
    summaryChange: [summary: string]
  }>()

  const dialogVisible = ref(false)

  const summaryText = computed(() => formatConditionGroupsSummary(ensureConditionGroups(config.value)))

  function recalc() {
    config.value.entity = 'customer'
    config.value.lostReach = 'skip'
    // 客户条件筛选恒为「按条件选择」，未配置条件时按默认范围圈选
    config.value.selectMode = 'condition'
    config.value.estimatedReach = mockEstimateReach(config.value)
    emit('summaryChange', formatAudienceSummary(config.value))
  }

  function openDialog() {
    if (props.readonly) return
    if (!config.value.conditionGroups?.length) {
      config.value.conditionGroups = ensureConditionGroups(config.value)
    }
    dialogVisible.value = true
  }

  function onConfirm(groups: SopAudienceConditionGroup[]) {
    config.value.conditionGroups = groups
    recalc()
  }

  watch(
    () => config.value.conditionGroups,
    () => recalc(),
    { deep: true }
  )

  onMounted(() => {
    Object.assign(config.value, normalizeAudienceConfig(config.value))
    recalc()
  })
</script>

<style lang="scss" scoped>
  .audience-panel {
    padding: 4px 0;
  }

  .condition-actions {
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

  .audience-panel--readonly {
    .condition-echo {
      opacity: 0.9;
    }
  }
</style>
