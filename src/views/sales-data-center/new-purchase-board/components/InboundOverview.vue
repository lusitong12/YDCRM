<template>
  <!-- 进线概览：紧凑单行 — 进线状态 + 接量进度 -->
  <div class="inbound-overview" :class="{ 'is-embedded': embedded, 'is-card': !embedded }">
    <div class="overview-row">
      <div class="title-wrap">
        <span class="section-title">进线概览</span>
        <ElTooltip
          content="展示进线周期内进线的客户数据，进线结束后再分配将不再更新。"
          placement="top"
        >
          <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
        </ElTooltip>
      </div>
      <div v-if="data.showReceiveStatus" class="overview-item">
        <span class="label">接量状态</span>
        <span class="value">{{ statusLabel }}</span>
      </div>
      <div class="overview-item time-item">
        <span class="label">进线状态</span>
        <ElPopover
          v-if="data.inboundStatus"
          placement="bottom"
          trigger="hover"
          :width="280"
        >
          <template #reference>
            <span class="value status-value">
              {{ INBOUND_PERIOD_STATUS_LABEL[data.inboundStatus] }}
            </span>
          </template>
          <div class="status-popover">
            <div>开始时间：{{ data.inboundStartTime || '-' }}</div>
            <div>结束时间：{{ data.inboundEndTime || '-' }}</div>
          </div>
        </ElPopover>
        <span v-else class="value">-</span>
      </div>
      <div class="overview-item progress-item">
        <span class="label">接量进度</span>
        <div class="progress-wrap">
          <ElProgress
            :percentage="Math.min(data.progressPercent, 100)"
            :format="() => `${data.progressPercent.toFixed(1)}%`"
            :stroke-width="10"
          />
          <span class="progress-meta">
            实际 {{ data.actualCount }} / 目标 {{ data.targetCount }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { QuestionFilled } from '@element-plus/icons-vue'
  import { computed } from 'vue'
  import { INBOUND_PERIOD_STATUS_LABEL, RECEIVE_STATUS_LABEL } from '@/constants/new-purchase-board'
  import type { NpbInboundOverview } from '@/types/new-purchase-board'

  defineOptions({ name: 'NpbInboundOverview' })

  const props = withDefaults(
    defineProps<{
      data: NpbInboundOverview
      /** 嵌在进线模块内时去掉卡片外壳，减少占位 */
      embedded?: boolean
    }>(),
    { embedded: false }
  )

  const statusLabel = computed(() => {
    if (!props.data.receiveStatus) return '-'
    return RECEIVE_STATUS_LABEL[props.data.receiveStatus]
  })
</script>

<style lang="scss" scoped>
  .inbound-overview {
    flex-shrink: 0;

    &.is-card {
      padding: 10px 16px;
      border-radius: 12px;
      background: var(--el-bg-color);
    }

    &.is-embedded {
      padding: 0;
    }
  }

  .overview-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 20px;
  }

  .title-wrap {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    flex-shrink: 0;
  }

  .section-title {
    font-size: 14px;
    font-weight: 600;
  }

  .tip-icon {
    color: var(--el-text-color-secondary);
    cursor: pointer;
    font-size: 14px;
  }

  .overview-item {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex-shrink: 0;

    .label {
      color: var(--el-text-color-secondary);
      font-size: 12px;
      white-space: nowrap;
    }

    .value {
      font-size: 13px;
      font-weight: 500;
    }
  }

  .time-item .value {
    font-size: 12px;
    font-weight: 400;
  }

  .status-value {
    cursor: default;
    border-bottom: 1px dashed var(--el-border-color);
  }

  .status-popover {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 13px;
    line-height: 1.5;
  }

  .progress-item {
    flex: 1 1 220px;
    max-width: 360px;
    min-width: 200px;
  }

  .progress-wrap {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .progress-meta {
    font-size: 12px;
    color: var(--el-text-color-secondary);
    line-height: 1.2;
  }
</style>
