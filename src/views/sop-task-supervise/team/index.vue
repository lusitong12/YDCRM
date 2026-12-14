<template>
  <div class="crm-list-page supervise-team-page">
    <ElCard shadow="never" class="filter-card">
      <SuperviseTabs />
      <ElForm :model="filterForm" class="filter-form-content" label-width="80px">
        <ElFormItem label="截止日期">
          <ElDatePicker
            v-model="filterForm.asOf"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="选择日期"
            clearable
            style="width: 180px"
          />
        </ElFormItem>
        <ElFormItem label="客户池">
          <ElRadioGroup v-model="filterForm.tab">
            <ElRadioButton value="all">全部</ElRadioButton>
            <ElRadioButton value="current">当期</ElRadioButton>
            <ElRadioButton value="month">当月</ElRadioButton>
            <ElRadioButton value="stock">库存</ElRadioButton>
          </ElRadioGroup>
        </ElFormItem>
        <ElFormItem label="自定义表头">
          <ElSelect
            v-model="filterForm.taskNames"
            multiple
            collapse-tags
            collapse-tags-tooltip
            clearable
            filterable
            placeholder="选择任务类型"
            style="width: 260px"
          >
            <ElOption v-for="name in taskNameOptions" :key="name" :label="name" :value="name" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label=" ">
          <ElCheckbox v-model="showTaskQty">展示任务量</ElCheckbox>
        </ElFormItem>
        <ElFormItem label=" ">
          <div class="filter-buttons">
            <ElButton type="primary" :icon="Search" @click="handleSearch">查询</ElButton>
            <ElButton @click="handleReset">重置</ElButton>
          </div>
        </ElFormItem>
      </ElForm>
    </ElCard>

    <div class="split-layout">
      <ElCard shadow="never" class="tree-card">
        <div class="tree-title">组织架构</div>
        <ElScrollbar class="tree-scroll">
          <ElTree
            ref="treeRef"
            :data="treeData"
            :props="{ label: 'name', children: 'children' }"
            node-key="id"
            highlight-current
            default-expand-all
            @node-click="handleNodeClick"
          />
        </ElScrollbar>
      </ElCard>

      <ElCard shadow="never" class="table-card">
        <div class="table-container">
          <ElTable v-loading="loading" :data="tableData" height="100%">
            <ElTableColumn prop="level" label="层级" width="90">
              <template #default="{ row }">
                {{ LEVEL_LABEL[row.level as OrgTreeNode['level']] || row.level }}
              </template>
            </ElTableColumn>
            <ElTableColumn prop="name" label="名称" min-width="120" fixed="left">
              <template #default="{ row }">
                <ElButton
                  v-if="row.level === 'employee' && row.salesId"
                  link
                  type="primary"
                  @click="openStaff(row)"
                >
                  {{ row.name }}
                </ElButton>
                <span v-else>{{ row.name }}</span>
              </template>
            </ElTableColumn>
            <ElTableColumn
              v-for="col in totalCols"
              :key="col.key"
              :label="col.label"
              :min-width="100"
              align="right"
            >
              <template #default="{ row }">
                {{
                  col.isRate
                    ? formatMetricRate(pickMetric(row)[col.field])
                    : pickMetric(row)[col.field]
                }}
              </template>
            </ElTableColumn>
            <ElTableColumn
              v-for="item in taskCols"
              :key="item.key"
              :label="item.label"
              :min-width="110"
              align="right"
            >
              <template #default="{ row }">
                {{
                  item.col.isRate
                    ? formatMetricRate(pickMetric(row, item.taskName)[item.col.field])
                    : pickMetric(row, item.taskName)[item.col.field]
                }}
              </template>
            </ElTableColumn>
            <ElTableColumn label="负责期次" min-width="160" show-overflow-tooltip>
              <template #default="{ row }">{{ row.classNames?.join('、') || '-' }}</template>
            </ElTableColumn>
          </ElTable>
        </div>
      </ElCard>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, nextTick, onMounted, ref } from 'vue'
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { fetchOrgTree, fetchSuperviseTeam } from '@/api/sop-task'
  import type { OrgTreeNode, PoolTab, SuperviseTeamRow } from '@/types/sop-task'
  import SuperviseTabs from '../components/SuperviseTabs.vue'
  import {
    buildMetricColDefs,
    formatMetricRate,
    pickMetric,
    type MetricColDef
  } from '../components/metric-columns'

  defineOptions({ name: 'SopTaskSuperviseTeam' })

  const LEVEL_LABEL: Record<OrgTreeNode['level'], string> = {
    dept: '部门',
    big_group: '大组',
    group: '组',
    employee: '员工'
  }

  const treeRef = ref()
  const loading = ref(false)
  const showTaskQty = ref(true)
  const treeData = ref<OrgTreeNode[]>([])
  const tableData = ref<SuperviseTeamRow[]>([])
  const taskNameOptions = ref<string[]>([])
  const displayTaskNames = ref<string[]>([])
  const currentNodeId = ref('d1')

  const filterForm = ref<{ asOf: string; tab: PoolTab; taskNames: string[] }>({
    asOf: '',
    tab: 'all',
    taskNames: []
  })

  const totalCols = computed(() => buildMetricColDefs(showTaskQty.value))

  const taskCols = computed(() => {
    const list: { key: string; label: string; taskName: string; col: MetricColDef }[] = []
    displayTaskNames.value.forEach((taskName) => {
      buildMetricColDefs(showTaskQty.value).forEach((col) => {
        list.push({
          key: `${taskName}-${col.key}`,
          label: `${taskName}-${col.label}`,
          taskName,
          col
        })
      })
    })
    return list
  })

  async function loadTree() {
    const res = await fetchOrgTree()
    treeData.value = res.data || []
    if (treeData.value[0]) {
      currentNodeId.value = treeData.value[0].id
      await nextTick()
      treeRef.value?.setCurrentKey(currentNodeId.value)
    }
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchSuperviseTeam({
        nodeId: currentNodeId.value,
        asOf: filterForm.value.asOf || undefined,
        tab: filterForm.value.tab,
        taskNames: filterForm.value.taskNames.length ? filterForm.value.taskNames : undefined
      })
      tableData.value = res.data.rows || []
      taskNameOptions.value = res.data.taskNames || []
      displayTaskNames.value = filterForm.value.taskNames.length
        ? filterForm.value.taskNames.filter((n) => taskNameOptions.value.includes(n))
        : [...taskNameOptions.value]
      if (res.data.tree?.length) treeData.value = res.data.tree
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败')
    } finally {
      loading.value = false
    }
  }

  function handleNodeClick(node: OrgTreeNode) {
    currentNodeId.value = node.id
    loadList()
  }

  function handleSearch() {
    loadList()
  }

  function handleReset() {
    filterForm.value = { asOf: '', tab: 'all', taskNames: [] }
    showTaskQty.value = true
    if (treeData.value[0]) {
      currentNodeId.value = treeData.value[0].id
      treeRef.value?.setCurrentKey(currentNodeId.value)
    }
    loadList()
  }

  function openStaff(row: SuperviseTeamRow) {
    const params = new URLSearchParams({
      salesId: String(row.salesId || ''),
      salesName: row.name || '',
      poolTab: filterForm.value.tab
    })
    window.open(
      `/new-workbench/sop-supervise?tab=staff&${params.toString()}`,
      '_blank',
      'noopener,noreferrer'
    )
  }

  onMounted(async () => {
    try {
      await loadTree()
      await loadList()
    } catch (error: any) {
      ElMessage.error(error.message || '初始化失败')
    }
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .supervise-team-page {
    .split-layout {
      flex: 1;
      display: flex;
      gap: 16px;
      overflow: hidden;
      min-height: 0;
    }

    .tree-card {
      width: 280px;
      flex-shrink: 0;
      border: none !important;
      box-shadow: none !important;
      border-radius: 12px;
      display: flex;
      flex-direction: column;
      overflow: hidden;

      :deep(.el-card__body) {
        padding: 16px;
        height: 100%;
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }

      .tree-title {
        font-weight: 600;
        margin-bottom: 12px;
        flex-shrink: 0;
      }

      .tree-scroll {
        flex: 1;
        overflow: hidden;
      }
    }

    .table-card {
      flex: 1;
      min-width: 0;
    }
  }
</style>
