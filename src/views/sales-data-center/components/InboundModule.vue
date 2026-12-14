<template>
  <!-- 进线模块：仅期次 + 企微账号 + 接量状态；筛选即查 -->
  <ElCard shadow="never" class="inbound-module">
    <div class="module-toolbar">
      <span class="module-title">进线数据</span>
      <ElForm :model="localFilter" class="module-filter" label-width="64px" size="small">
        <ElFormItem label="期次">
          <ElSelect
            v-model="localFilter.periodId"
            filterable
            placeholder="请选择期次"
            @change="emitReload"
          >
            <ElOption
              v-for="item in periodOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="企微账号">
          <ElSelect
            v-model="localFilter.wecomAccount"
            clearable
            filterable
            placeholder="全部账号"
          >
            <ElOption
              v-for="item in wecomAccountOptions"
              :key="item"
              :label="item"
              :value="item"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="接量状态">
          <ElSelect
            v-model="localFilter.receiveStatus"
            clearable
            placeholder="全部"
            @change="emitReload"
          >
            <ElOption
              v-for="item in receiveStatusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </ElSelect>
        </ElFormItem>
      </ElForm>
      <div class="module-meta">
        <span class="progress-brief">
          接量进度 {{ overview.actualCount }}/{{ overview.targetCount }}（{{
            overview.progressPercent.toFixed(1)
          }}%）
        </span>
        <ElPopover
          v-if="overview.inboundStatus"
          placement="bottom-end"
          trigger="hover"
          :width="280"
        >
          <template #reference>
            <span class="status-brief">
              进线状态
              <ElTag :type="inboundStatusTagType" size="small" effect="plain">
                {{ inboundStatusLabel }}
              </ElTag>
            </span>
          </template>
          <div class="status-popover">
            <div>开始时间：{{ overview.inboundStartTime || '-' }}</div>
            <div>结束时间：{{ overview.inboundEndTime || '-' }}</div>
          </div>
        </ElPopover>
      </div>
    </div>

    <WecomInboundTable :rows="filteredRows" embedded />
  </ElCard>
</template>

<script setup lang="ts">
  import { computed, reactive, watch } from 'vue'
  import {
    INBOUND_PERIOD_STATUS_LABEL,
    RECEIVE_STATUS_LABEL
  } from '@/constants/new-purchase-board'
  import type {
    InboundPeriodStatus,
    NpbInboundOverview,
    NpbPeriodOption,
    NpbWecomInboundRow,
    ReceiveStatus
  } from '@/types/new-purchase-board'
  import WecomInboundTable from '@/views/sales-data-center/new-purchase-board/components/WecomInboundTable.vue'

  defineOptions({ name: 'SalesInboundModule' })

  export type InboundReloadPayload = {
    periodId: string
    receiveStatus: ReceiveStatus | ''
  }

  const props = defineProps<{
    overview: NpbInboundOverview
    rows: NpbWecomInboundRow[]
    periodOptions: NpbPeriodOption[]
    periodId: string
    receiveStatus: ReceiveStatus | ''
  }>()

  const emit = defineEmits<{
    reload: [payload: InboundReloadPayload]
  }>()

  const localFilter = reactive({
    periodId: props.periodId,
    wecomAccount: '' as string,
    receiveStatus: props.receiveStatus
  })

  watch(
    () => [props.periodId, props.receiveStatus] as const,
    ([periodId, receiveStatus]) => {
      localFilter.periodId = periodId
      localFilter.receiveStatus = receiveStatus
    }
  )

  const receiveStatusOptions = (Object.keys(RECEIVE_STATUS_LABEL) as ReceiveStatus[]).map(
    (value) => ({ value, label: RECEIVE_STATUS_LABEL[value] })
  )

  const inboundStatusLabel = computed(() => {
    const status = props.overview.inboundStatus
    if (!status) return '-'
    return INBOUND_PERIOD_STATUS_LABEL[status]
  })

  const inboundStatusTagType = computed(() => {
    const map: Record<InboundPeriodStatus, 'info' | 'success' | 'warning'> = {
      pending: 'info',
      ing: 'success',
      ended: 'warning'
    }
    const status = props.overview.inboundStatus
    return status ? map[status] : 'info'
  })

  const wecomAccountOptions = computed(() => {
    const set = new Set<string>()
    props.rows.forEach((row) => {
      if (row.wecomAccount) set.add(row.wecomAccount)
    })
    return Array.from(set)
  })

  const filteredRows = computed(() => {
    if (!localFilter.wecomAccount) return props.rows
    return props.rows.filter((row) => row.wecomAccount === localFilter.wecomAccount)
  })

  function emitReload() {
    emit('reload', {
      periodId: localFilter.periodId,
      receiveStatus: localFilter.receiveStatus
    })
  }
</script>

<style scoped lang="scss">
  .inbound-module {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 12px 16px;
    }
  }

  .module-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 12px;
  }

  .module-title {
    flex-shrink: 0;
    font-size: 15px;
    font-weight: 600;
  }

  .module-filter {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 16px;
    align-items: center;

    :deep(.el-form-item) {
      margin-bottom: 0;
      width: 224px;
    }

    :deep(.el-form-item__label) {
      font-size: 12px;
      padding-right: 6px;
    }

    :deep(.el-select) {
      width: 160px !important;
    }
  }

  .module-meta {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 6px 14px;
    margin-left: auto;
  }

  .progress-brief {
    font-size: 13px;
    color: var(--el-text-color-regular);
  }

  .status-brief {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    color: var(--el-text-color-regular);
    cursor: default;
  }

  .status-popover {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 13px;
    line-height: 1.5;
    color: var(--el-text-color-regular);
  }
</style>
