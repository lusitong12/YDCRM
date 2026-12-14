<template>
  <!-- 企微进线明细表；embedded 时由外层统一标题，本组件只出表；支持分页 -->
  <ElCard shadow="never" class="section-card" :class="{ embedded }">
    <div v-if="!embedded" class="section-header">
      <span class="section-title">企微进线明细</span>
      <template v-if="overview">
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
              <ElTag size="small" effect="plain">
                {{ INBOUND_PERIOD_STATUS_LABEL[overview.inboundStatus] }}
              </ElTag>
            </span>
          </template>
          <div class="status-popover">
            <div>开始时间：{{ overview.inboundStartTime || '-' }}</div>
            <div>结束时间：{{ overview.inboundEndTime || '-' }}</div>
          </div>
        </ElPopover>
      </template>
    </div>
    <ElTable :data="pagedRows" stripe max-height="280" empty-text="暂无进线明细" size="small">
      <ElTableColumn prop="employeeName" label="员工姓名" width="100" />
      <ElTableColumn prop="deptName" label="所在部门" min-width="160" show-overflow-tooltip />
      <ElTableColumn prop="wecomCorp" label="企微主体" width="120" show-overflow-tooltip />
      <ElTableColumn prop="wecomAccount" label="企微账号" min-width="140" show-overflow-tooltip />
      <ElTableColumn label="接量状态" width="100">
        <template #default="{ row }">
          {{ RECEIVE_STATUS_LABEL[row.receiveStatus as ReceiveStatus] }}
        </template>
      </ElTableColumn>
      <ElTableColumn prop="actualCount" label="实际进线量" width="110" align="right" />
      <ElTableColumn prop="ratioText" label="进线占比" width="100" align="right" />
    </ElTable>
    <div class="pagination-container">
      <ElPagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="rows.length"
        :page-sizes="[5, 10, 20, 50]"
        layout="total, sizes, prev, pager, next, jumper"
        background
        small
      />
    </div>
  </ElCard>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import {
    INBOUND_PERIOD_STATUS_LABEL,
    RECEIVE_STATUS_LABEL
  } from '@/constants/new-purchase-board'
  import type {
    NpbInboundOverview,
    NpbWecomInboundRow,
    ReceiveStatus
  } from '@/types/new-purchase-board'

  defineOptions({ name: 'NpbWecomInboundTable' })

  const props = withDefaults(
    defineProps<{
      rows: NpbWecomInboundRow[]
      /** 传入时在标题后展示接量进度简要说明（非 embedded） */
      overview?: NpbInboundOverview
      /** 嵌在进线模块内：隐藏本卡标题，仅表格 */
      embedded?: boolean
    }>(),
    { embedded: false }
  )

  const page = ref(1)
  const pageSize = ref(5)

  const pagedRows = computed(() => {
    const start = (page.value - 1) * pageSize.value
    return props.rows.slice(start, start + pageSize.value)
  })

  watch(
    () => props.rows,
    () => {
      page.value = 1
    }
  )

  watch(pageSize, () => {
    page.value = 1
  })
</script>

<style lang="scss" scoped>
  .section-card {
    flex-shrink: 0;
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 12px 16px;
    }

    &.embedded :deep(.el-card__body) {
      padding: 0;
    }
  }

  .section-header {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 8px 16px;
    margin-bottom: 10px;
  }

  .section-title {
    font-size: 15px;
    font-weight: 600;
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
  }

  .pagination-container {
    display: flex;
    justify-content: flex-end;
    margin-top: 12px;
  }
</style>
