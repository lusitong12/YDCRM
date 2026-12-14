<template>
  <ElCard shadow="never" class="stage-card">
    <div class="toolbar">
      <ElRadioGroup v-if="stage === 'attend'" v-model="lessonNo" size="small">
        <ElRadioButton v-for="item in attendLessons" :key="item.no" :value="item.no">
          {{ item.label }}
        </ElRadioButton>
      </ElRadioGroup>
      <span v-else-if="stage === 'convert'" class="stage-name">第 3–5 节课上支付/开通（分母：7 日加微）</span>
      <span v-else class="stage-name">{{ stageTitle }}</span>
      <ElButton :icon="Download" @click="onExport">导出</ElButton>
    </div>
    <ElTable :data="pageRows" size="small" height="420">
      <ElTableColumn prop="className" label="班次" fixed width="110" />
      <ElTableColumn prop="dept" label="业务部门" fixed width="100" />
      <ElTableColumn v-if="dimension !== 'dept'" prop="group" label="业务组" width="90" />
      <ElTableColumn
        v-if="dimension === 'team' || dimension === 'staff'"
        prop="team"
        label="业务小组"
        width="100"
      />
      <ElTableColumn v-if="dimension === 'staff'" prop="staff" label="业务人员" width="90" />
      <ElTableColumn
        v-for="col in columns"
        :key="col.prop"
        :label="col.label"
        :min-width="col.width"
        sortable
        :sort-method="(a, b) => col.sort(a, lessonIndexForSort(col)) - col.sort(b, lessonIndexForSort(col))"
      >
        <template #default="{ row }">{{ col.text(row, lessonIndexForSort(col)) }}</template>
      </ElTableColumn>
      <template #empty>
        <ElEmpty description="暂无" />
      </template>
    </ElTable>
    <div class="pager">
      <ElPagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="rows.length"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
      />
    </div>
  </ElCard>
</template>

<script setup lang="ts">
  import { Download } from '@element-plus/icons-vue'
  import { computed, ref, watch } from 'vue'
  import type { BoardStage, OrgDimension, RetransferOrgRow } from '@/types/retransfer-dashboard'
  import { exportSheet } from '@/views/sales-data-center/retransfer-dashboard/export-sheet'
  import { columnsFor } from '@/views/sales-data-center/retransfer-dashboard/stage-columns'

  const props = defineProps<{
    stage: BoardStage
    dimension: OrgDimension
    rows: RetransferOrgRow[]
  }>()

  const lessonNo = ref(props.stage === 'convert' ? 3 : 1)
  const page = ref(1)
  const pageSize = ref(10)
  const attendLessons = [
    { no: 1, label: '第一节' },
    { no: 2, label: '第二节' },
    { no: 3, label: '第三节' },
    { no: 4, label: '第四节' },
    { no: 5, label: '第五节' }
  ]
  const stageTitle = computed(() => {
    if (props.stage === 'inherit') return '继承和加微'
    if (props.stage === 'follow') return '跟进动作'
    if (props.stage === 'attend') return `第${lessonNo.value}节到课`
    return '第3–5节课上转化'
  })
  const lessonIndex = computed(() => Math.max(lessonNo.value - 1, 0))

  function lessonIndexForSort(col: ReturnType<typeof columnsFor>[number]) {
    if (props.stage !== 'convert') return lessonIndex.value
    return 0
  }
  const columns = computed(() => columnsFor(props.stage))
  const pageRows = computed(() => {
    const start = (page.value - 1) * pageSize.value
    return props.rows.slice(start, start + pageSize.value)
  })

  watch(
    () => props.stage,
    (stage) => {
      page.value = 1
      lessonNo.value = stage === 'convert' ? 3 : 1
    }
  )

  watch(
    () => props.rows,
    () => {
      page.value = 1
    }
  )

  function orgCells(row: RetransferOrgRow) {
    const cells: Record<string, string> = { 班次: row.className, 业务部门: row.dept }
    if (props.dimension !== 'dept') cells['业务组'] = row.group
    if (props.dimension === 'team' || props.dimension === 'staff') cells['业务小组'] = row.team
    if (props.dimension === 'staff') cells['业务人员'] = row.staff
    return cells
  }

  function onExport() {
    const data = props.rows.map((row) => {
      const line = orgCells(row)
      columns.value.forEach((col) => {
        line[col.label] = col.text(row, lessonIndexForSort(col))
      })
      return line
    })
    exportSheet(`新购再转销售看板-${stageTitle.value}.xlsx`, data)
  }
</script>

<style scoped lang="scss">
  .stage-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 12px 20px 16px;
    }
  }

  .toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 12px;
  }

  .stage-name {
    font-size: 14px;
    font-weight: 600;
  }

  .pager {
    display: flex;
    justify-content: flex-end;
    margin-top: 12px;
  }
</style>
