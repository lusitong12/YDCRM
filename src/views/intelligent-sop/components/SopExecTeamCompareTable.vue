<template>
  <ElCard shadow="never" class="team-card">
    <ElTable
      :data="sortedRows"
      table-layout="auto"
      :default-sort="{ prop: 'executedRate', order: 'descending' }"
      @sort-change="onSortChange"
    >
      <ElTableColumn prop="deptName" label="执行组" min-width="160" sortable="custom" />
      <ElTableColumn prop="generated" label="已生成" width="100" align="center" sortable="custom" />
      <ElTableColumn
        prop="notRequired"
        label="无需审核数"
        width="110"
        align="center"
        sortable="custom"
      />
      <ElTableColumn prop="reviewed" label="已审核" width="100" align="center" sortable="custom" />
      <ElTableColumn
        prop="reviewedRate"
        label="审核率"
        width="100"
        align="center"
        sortable="custom"
      >
        <template #default="{ row }">{{ formatRate(row.reviewedRate) }}</template>
      </ElTableColumn>
      <ElTableColumn
        prop="pendingReview"
        label="待审核"
        width="100"
        align="center"
        sortable="custom"
      />
      <ElTableColumn
        prop="pendingExecute"
        label="待执行"
        width="100"
        align="center"
        sortable="custom"
      />
      <ElTableColumn
        prop="overduePendingExecute"
        label="逾期待执行数"
        width="120"
        align="center"
        sortable="custom"
      />
      <ElTableColumn
        prop="cancelled"
        label="取消任务数"
        width="110"
        align="center"
        sortable="custom"
      />
      <ElTableColumn prop="executed" label="已执行" width="100" align="center" sortable="custom" />
      <ElTableColumn
        prop="executedRate"
        label="执行率"
        width="100"
        align="center"
        sortable="custom"
      >
        <template #default="{ row }">{{ formatRate(row.executedRate) }}</template>
      </ElTableColumn>
      <ElTableColumn
        prop="overdueExecutedRate"
        label="逾期执行率"
        width="120"
        align="center"
        sortable="custom"
      >
        <template #default="{ row }">{{ formatRate(row.overdueExecutedRate) }}</template>
      </ElTableColumn>
      <ElTableColumn
        prop="customerCoverageRate"
        label="发送覆盖客户率"
        width="140"
        align="center"
        sortable="custom"
      >
        <template #default="{ row }">{{ formatRate(row.customerCoverageRate) }}</template>
      </ElTableColumn>
      <ElTableColumn
        prop="customerFailRate"
        label="发送失败客户率"
        width="140"
        align="center"
        sortable="custom"
      >
        <template #default="{ row }">{{ formatRate(row.customerFailRate) }}</template>
      </ElTableColumn>
      <ElTableColumn
        prop="customerExpiredRate"
        label="发送失效客户率"
        width="140"
        align="center"
        sortable="custom"
      >
        <template #default="{ row }">{{ formatRate(row.customerExpiredRate) }}</template>
      </ElTableColumn>
      <ElTableColumn
        prop="executedRateDelta"
        label="表现趋势"
        width="120"
        align="center"
        sortable="custom"
      >
        <template #default="{ row }">
          <span :class="['trend', `trend--${row.trend}`]">{{ formatTrendLabel(row) }}</span>
        </template>
      </ElTableColumn>
    </ElTable>
  </ElCard>
</template>

<script setup lang="ts">
  import { computed, reactive } from 'vue'
  import {
    formatRate,
    formatTrendLabel,
    type SopExecTeamRow
  } from '@/utils/intelligent-sop-exec-report'

  defineOptions({ name: 'SopExecTeamCompareTable' })

  const props = defineProps<{ rows: SopExecTeamRow[] }>()

  const sortState = reactive({
    prop: 'executedRate' as keyof SopExecTeamRow | '',
    order: 'descending' as '' | 'ascending' | 'descending'
  })

  const sortedRows = computed(() => {
    const rows = [...props.rows]
    const { prop, order } = sortState
    if (!prop || !order) return rows
    const factor = order === 'ascending' ? 1 : -1
    rows.sort((a, b) => {
      const av = a[prop]
      const bv = b[prop]
      if (av == null && bv == null) return 0
      if (av == null) return 1
      if (bv == null) return -1
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * factor
      if (typeof av === 'string' && typeof bv === 'string') {
        return av.localeCompare(bv, 'zh-CN') * factor
      }
      return String(av).localeCompare(String(bv), 'zh-CN') * factor
    })
    return rows
  })

  function onSortChange(payload: { prop: string; order: 'ascending' | 'descending' | null }) {
    sortState.prop = (payload.prop || '') as keyof SopExecTeamRow | ''
    sortState.order = payload.order || ''
  }
</script>

<style lang="scss" scoped>
  .team-card {
    :deep(.el-table .cell) {
      white-space: nowrap;
    }
  }

  .trend {
    font-weight: 600;

    &--up {
      color: var(--el-color-success);
    }

    &--down {
      color: var(--el-color-danger);
    }

    &--flat,
    &--none {
      color: var(--el-text-color-secondary);
      font-weight: 500;
    }
  }
</style>
