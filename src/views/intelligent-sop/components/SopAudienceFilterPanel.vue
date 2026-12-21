<template>
  <div class="audience-panel" :class="{ 'audience-panel--readonly': readonly }">
    <ElSegmented
      v-model="config.selectMode"
      :options="selectModeOptions"
      block
      class="mode-seg"
      :disabled="readonly"
    />

    <div v-if="config.selectMode === 'condition'" class="condition-block">
      <div v-if="!readonly" class="condition-actions">
        <ElButton type="primary" @click="openDialog">配置客户条件</ElButton>
        <ElButton v-if="summaryText" @click="openDialog">编辑</ElButton>
      </div>
      <div class="condition-echo" :class="{ 'condition-echo--empty': !summaryText }">
        <template v-if="summaryText">
          <p class="echo-label">已设条件</p>
          <p class="echo-text">{{ summaryText }}</p>
        </template>
        <p v-else class="echo-empty">
          {{ readonly ? '尚未配置条件' : '尚未配置条件，请点击「配置客户条件」' }}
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

  const selectModeOptions = [
    { label: '全部在期客户', value: 'all' },
    { label: '按条件选择', value: 'condition' }
  ]

  const summaryText = computed(() => {
    if (config.value.selectMode !== 'condition') return ''
    return formatConditionGroupsSummary(ensureConditionGroups(config.value))
  })

  function recalc() {
    config.value.entity = 'customer'
    config.value.lostReach = 'skip'
    if (config.value.selectMode === 'precise') {
      config.value.selectMode = 'condition'
    }
    if (config.value.selectMode !== 'all') {
      config.value.estimatedReach = mockEstimateReach(config.value)
    }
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
    () => config.value.selectMode,
    (mode) => {
      if (mode === 'condition') {
        config.value.conditionGroups = ensureConditionGroups(config.value)
      }
      recalc()
    }
  )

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

  .mode-seg {
    max-width: 320px;
    margin-bottom: 12px;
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
    .mode-seg {
      pointer-events: none;
    }
  }
</style>
