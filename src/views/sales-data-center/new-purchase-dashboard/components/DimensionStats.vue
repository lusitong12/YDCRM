<template>
  <div class="dimension-stats">
    <ElCard v-loading="loading" shadow="never" class="dimension-card">
      <div class="module-head">
        <div class="module-title">业绩指标</div>
        <span v-if="scopeHint" class="scope-hint">{{ scopeHint }}</span>
        <span class="scope-hint scope-hint--meta">
          数据自 2026 年 4 月起统计（渠道维度）；列表约每 20 分钟刷新。
        </span>
      </div>

      <div class="table-toolbar table-toolbar--end">
        <ElButton :icon="Download" :loading="exportingPerf" @click="onExportPerformance">导出</ElButton>
      </div>

      <div class="table-scroll">
        <ElTable
          :key="`perf-${dimension}-${columnKey}`"
          :data="rows"
          size="small"
          class="stat-table"
          border
          @sort-change="onSortChange"
        >
          <OrgColumns :dimension="dimension" :show-channel-column="showChannelColumn" />

          <!-- 图1 · 按月份：五列组并列，组下直接挂指标 -->
          <template v-if="isByMonth">
            <ResourceMetricColumns
              label="综合数据"
              prefix="total"
              :group-tip="RESOURCE_GROUP_TIPS.total"
              show-wiki-refund-r
              compact-header
            />
            <ResourceMetricColumns
              label="新资源"
              prefix="fresh"
              :group-tip="RESOURCE_GROUP_TIPS.fresh"
              :slice-from-row="(row) => row.fresh.period"
              metric-prop-prefix="fresh.period"
              show-delete-rate
              compact-header
              inbound-pair-start
            />
            <ResourceMetricColumns
              label="库存资源"
              prefix="stock"
              :group-tip="RESOURCE_GROUP_TIPS.stock"
              show-delete-rate
              compact-header
            />
            <ResourceMetricColumns
              label="重复进线"
              prefix="repeat"
              :group-tip="RESOURCE_GROUP_TIPS.repeat"
              :slice-from-row="(row) => row.repeat.period"
              metric-prop-prefix="repeat.period"
              compact-header
            />
            <ResourceMetricColumns
              label="新资源+重复进线"
              prefix="freshRepeat"
              :group-tip="RESOURCE_GROUP_TIPS.freshRepeat"
              :slice-from-row="freshRepeatPeriodSlice"
              compact-header
              inbound-pair-end
            />
            <ProcessSummaryColumns />
          </template>

          <!-- 图2 · 按期次：期次名称 + 新/重复（完班|当月）+ 合并 -->
          <template v-else>
            <TermNameColumn cell-class="np-term-block-start" />
            <ResourceDualScopeMetricColumns
              label="新资源"
              prefix="fresh"
              :group-tip="RESOURCE_GROUP_TIPS.freshTerm"
              period-scope-title="本月数据"
              show-delete-rate
              inbound-pair-start
            />
            <ResourceDualScopeMetricColumns
              label="重复进线"
              prefix="repeat"
              :group-tip="RESOURCE_GROUP_TIPS.repeatTerm"
              period-scope-title="本月数据"
            />
            <ResourceMetricColumns
              label="新资源+重复进线"
              prefix="freshRepeat"
              :group-tip="RESOURCE_GROUP_TIPS.freshRepeat"
              :slice-from-row="freshRepeatPeriodSlice"
              compact-header
              inbound-pair-end
            />
            <ProcessSummaryColumns />
          </template>

          <template #empty>
            <ElEmpty description="没有匹配的统计数据" />
          </template>
        </ElTable>
      </div>

      <div class="pager">
        <ElPagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="loadRows"
          @size-change="onPageSizeChange"
        />
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { Download } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { computed, ref, watch } from 'vue'
  import { RESOURCE_GROUP_TIPS } from '@/constants/new-purchase-metric-tips'
  import { fetchDimensionStats } from '@/api/new-purchase-dimension-stats'
  import { downloadDimensionStats } from '@/views/sales-data-center/new-purchase-dashboard/components/export-dimension-stats'
  import { freshRepeatPeriodSlice } from '@/views/sales-data-center/new-purchase-dashboard/components/perf-metric-column-defs'
  import OrgColumns from './OrgColumns.vue'
  import ResourceDualScopeMetricColumns from './ResourceDualScopeMetricColumns.vue'
  import ResourceMetricColumns from './ResourceMetricColumns.vue'
  import TermNameColumn from './TermNameColumn.vue'
  import ProcessSummaryColumns from './ProcessSummaryColumns.vue'
  import type { DimensionStatRow, PageStatFilter, SalesDimension, StatSortOrder } from '@/types/new-purchase-dimension-stats'

  defineOptions({ name: 'NewPurchaseDimensionStats' })

  const props = defineProps<{
    filter: PageStatFilter
    dimension: SalesDimension
  }>()

  const emit = defineEmits<{
    'update:dimension': [value: SalesDimension]
  }>()

  const isByMonth = computed(() => props.filter.queryScope === 'by_date_range')
  const isByTerm = computed(() => props.filter.queryScope === 'by_term')
  const showChannelColumn = computed(() => props.filter.showChannelDimension)
  const columnKey = computed(
    () =>
      `${props.filter.queryScope}${isByTerm.value ? 't' : ''}${showChannelColumn.value ? 'c' : ''}`
  )

  const loading = ref(false)
  const exportingPerf = ref(false)
  const rows = ref<DimensionStatRow[]>([])
  const total = ref(0)
  const scopeHint = ref('')
  const dimension = computed({
    get: () => props.dimension,
    set: (value: SalesDimension) => emit('update:dimension', value)
  })
  const page = ref(1)
  const pageSize = ref(10)
  const sortProp = ref('')
  const sortOrder = ref<StatSortOrder | ''>('')
  let requestId = 0

  async function loadRows() {
    const id = ++requestId
    loading.value = true
    try {
      const res = await fetchDimensionStats({
        ...props.filter,
        dimension: dimension.value,
        page: page.value,
        pageSize: pageSize.value,
        sortProp: sortProp.value || null,
        sortOrder: sortOrder.value || null
      })
      if (id !== requestId) return
      rows.value = res.data.list
      total.value = res.data.total
      scopeHint.value = res.data.scopeText
    } catch (error: unknown) {
      if (id !== requestId) return
      ElMessage.error(error instanceof Error ? error.message : '维度统计加载失败')
    } finally {
      if (id === requestId) loading.value = false
    }
  }

  function onSortChange(payload: { prop: string; order: 'ascending' | 'descending' | null }) {
    sortProp.value = payload.order ? payload.prop : ''
    sortOrder.value =
      payload.order === 'ascending' ? 'asc' : payload.order === 'descending' ? 'desc' : ''
    page.value = 1
    loadRows()
  }

  function onPageSizeChange() {
    page.value = 1
    loadRows()
  }

  async function fetchAllRows() {
    const res = await fetchDimensionStats({
      ...props.filter,
      dimension: dimension.value,
      page: 1,
      pageSize: Math.max(total.value, 1),
      sortProp: sortProp.value || null,
      sortOrder: sortOrder.value || null
    })
    return res.data.list
  }

  async function onExportPerformance() {
    exportingPerf.value = true
    try {
      const list = await fetchAllRows()
      if (!list.length) {
        ElMessage.warning('没有可导出的数据')
        return
      }
      downloadDimensionStats(list, dimension.value, props.filter.statCaliber, props.filter.queryScope, {
        showTermColumn: isByTerm.value,
        showChannelColumn: showChannelColumn.value
      })
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '导出失败')
    } finally {
      exportingPerf.value = false
    }
  }

  watch(
    () => props.dimension,
    () => {
      sortProp.value = ''
      sortOrder.value = ''
    }
  )

  watch(
    () => [props.filter, props.dimension] as const,
    () => {
      page.value = 1
      loadRows()
    },
    { deep: true, immediate: true }
  )
</script>

<style scoped lang="scss">
  .dimension-stats {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .dimension-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;
    flex-shrink: 0;

    :deep(.el-card__body) {
      padding: 12px 16px 16px;
    }
  }

  .module-head {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: baseline;
    margin-bottom: 10px;
  }

  .module-title {
    font-size: 16px;
    font-weight: 600;
    line-height: 24px;
    color: var(--el-text-color-primary);
  }

  .scope-hint {
    flex-basis: 100%;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .table-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 10px;

    &--end {
      justify-content: flex-end;
    }
  }

  .table-scroll {
    width: 100%;
    overflow-x: auto;
  }

  .stat-table {
    min-width: 960px;

    :deep(.el-table__header-wrapper .el-table__header th.el-table__cell) {
      height: 14px !important;
      padding: 0 !important;
      vertical-align: middle;
    }

    :deep(.el-table__header tr) {
      height: 14px;
    }

    :deep(.el-table__header th .cell) {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 2px;
      height: 14px;
      min-height: 0;
      padding: 0 4px;
      font-size: 12px;
      line-height: 14px;
      white-space: nowrap;
    }

    :deep(.el-table__header th.np-header-scope-row .cell) {
      font-weight: 600;
    }

    :deep(.el-table__body td.el-table__cell) {
      padding: 4px 0;
    }

    :deep(.el-table__body .cell) {
      padding: 0 6px;
      font-size: 12px;
      line-height: 18px;
      white-space: nowrap;
    }

    :deep(th.np-metric-tone--total),
    :deep(td.np-metric-tone--total) {
      background-color: #ede9fe;
    }

    :deep(th.np-metric-tone--fresh),
    :deep(td.np-metric-tone--fresh) {
      background-color: #fef9c3;
    }

    :deep(th.np-metric-tone--stock),
    :deep(td.np-metric-tone--stock) {
      background-color: #ffe4e6;
    }

    :deep(th.np-metric-tone--repeat),
    :deep(td.np-metric-tone--repeat) {
      background-color: #f5f5f5;
    }

    :deep(th.np-metric-tone--freshRepeat),
    :deep(td.np-metric-tone--freshRepeat) {
      background-color: #fef3c7;
    }

    :deep(tr:hover > td.np-metric-tone--total) {
      background-color: #ddd6fe;
    }

    :deep(tr:hover > td.np-metric-tone--fresh) {
      background-color: #fef08a;
    }

    :deep(tr:hover > td.np-metric-tone--stock) {
      background-color: #fecdd3;
    }

    :deep(tr:hover > td.np-metric-tone--repeat) {
      background-color: #e5e5e5;
    }

    :deep(th.np-metric-tone-start),
    :deep(td.np-metric-tone-start) {
      border-left: 2px solid #d4d4d8;
    }

    :deep(th.np-term-block-start),
    :deep(td.np-term-block-start) {
      border-left: 3px solid var(--el-color-primary);
    }

    :deep(th.np-term-block-group) {
      border-left: 3px solid var(--el-color-primary);
    }

    :deep(th.np-inbound-pair-start),
    :deep(td.np-inbound-pair-start) {
      border-left: 2px solid #a78bfa;
    }
  }

  .pager {
    display: flex;
    justify-content: flex-end;
    margin-top: 12px;
  }
</style>
