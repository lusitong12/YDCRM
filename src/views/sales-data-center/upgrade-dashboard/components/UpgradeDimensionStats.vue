<template>
  <ElCard v-loading="loading" shadow="never" class="module-card">
    <div class="module-head">
      <div class="module-title">升级指标 · 组织维度</div>
      <span v-if="scopeText" class="scope-hint">{{ scopeText }}</span>
    </div>
    <div class="table-toolbar table-toolbar--end">
      <ElButton size="small" :loading="exporting" @click="onExport">导出</ElButton>
    </div>
    <ElTable :data="rows" border stripe size="small" class="stat-table">
      <ElTableColumn :label="dimColumnLabel" prop="name" min-width="120" fixed show-overflow-tooltip />
      <ElTableColumn v-if="dimension !== 'center'" prop="centerName" label="中心" width="108" show-overflow-tooltip />
      <ElTableColumn v-if="dimension === 'group' || dimension === 'team' || dimension === 'staff'" prop="deptName" label="部门" width="96" show-overflow-tooltip />
      <ElTableColumn v-if="dimension === 'team' || dimension === 'staff'" prop="groupName" label="组" width="96" show-overflow-tooltip />
      <ElTableColumn v-if="dimension === 'staff'" prop="teamName" label="小组" width="120" show-overflow-tooltip />
      <ElTableColumn prop="classCount" label="在施班次" width="88" align="right" />
      <ElTableColumn prop="currentResource" label="当期资源" width="92" align="right" />
      <ElTableColumn label="目标达成" width="92" align="right">
        <template #default="{ row }">
          <span :class="{ warn: row.targetRate < 80 }">{{ row.targetRate }}%</span>
        </template>
      </ElTableColumn>
      <ElTableColumn label="理念到课" width="92" align="right">
        <template #default="{ row }">{{ row.conceptAttendRate }}%</template>
      </ElTableColumn>
      <ElTableColumn label="课次开通" width="92" align="right">
        <template #default="{ row }">{{ row.sellLessonOpenRate }}%</template>
      </ElTableColumn>
      <ElTableColumn label="连续7节到课" width="108" align="right">
        <template #default="{ row }">{{ row.attendStreak7Rate }}%</template>
      </ElTableColumn>
      <ElTableColumn prop="upgradeDealCount" label="升级单数" width="92" align="right" />
      <template #empty>
        <ElEmpty description="没有匹配的统计数据" />
      </template>
    </ElTable>
    <div class="pager">
      <ElPagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
        @current-change="loadRows"
        @size-change="onPageSizeChange"
      />
    </div>
  </ElCard>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import { computed, ref, watch } from 'vue'
  import { fetchUpgradeDimensionStats } from '@/api/upgrade-dimension-stats'
  import type { SalesDimension } from '@/types/new-purchase-dimension-stats'
  import type { UpgradeBoardFilter } from '@/types/upgrade-dashboard'
  import type { UpgradeDimensionStatRow } from '@/types/upgrade-dimension-stats'

  const props = defineProps<{
    filter: UpgradeBoardFilter
  }>()

  const dimension = defineModel<SalesDimension>('dimension', { required: true })

  const loading = ref(false)
  const exporting = ref(false)
  const rows = ref<UpgradeDimensionStatRow[]>([])
  const total = ref(0)
  const scopeText = ref('')
  const page = ref(1)
  const pageSize = ref(10)

  const dimColumnLabel = computed(() => {
    const map: Record<SalesDimension, string> = {
      center: '中心',
      dept: '部门',
      group: '组',
      team: '小组',
      staff: '员工'
    }
    return map[dimension.value]
  })

  async function loadRows() {
    loading.value = true
    try {
      const res = await fetchUpgradeDimensionStats({
        ...props.filter,
        dimension: dimension.value,
        page: page.value,
        pageSize: pageSize.value
      })
      rows.value = res.data.list
      total.value = res.data.total
      scopeText.value = res.data.scopeText
    } catch {
      ElMessage.error('维度统计数据加载失败')
    } finally {
      loading.value = false
    }
  }

  function onPageSizeChange() {
    page.value = 1
    loadRows()
  }

  function onExport() {
    exporting.value = true
    window.setTimeout(() => {
      exporting.value = false
      ElMessage.success('维度统计导出任务已创建（原型 Mock）')
    }, 400)
  }

  watch(
    () => [dimension.value, props.filter],
    () => {
      page.value = 1
      loadRows()
    },
    { deep: true, immediate: true }
  )
</script>

<style scoped lang="scss">
  .module-card {
    border: none !important;
    border-radius: 12px;
  }

  .module-head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 12px;
    margin-bottom: 8px;
  }

  .module-title {
    font-size: 15px;
    font-weight: 600;
  }

  .scope-hint {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .table-toolbar--end {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 8px;
  }

  .pager {
    display: flex;
    justify-content: flex-end;
    margin-top: 12px;
  }

  .warn {
    color: var(--el-color-danger);
    font-weight: 600;
  }
</style>