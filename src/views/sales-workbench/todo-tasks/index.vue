<template>
  <!-- 销售工作台-待办任务 -->
  <div class="crm-list-page todo-tasks-page">
    <ElCard shadow="never" class="filter-card">
      <ElTabs v-model="activeTab" class="pool-tabs" @tab-change="handleTabChange">
          <ElTabPane
            v-for="tab in tabOptions"
            :key="tab.name"
            :name="tab.name"
          >
            <template #label>
              <span class="tab-label">
                {{ tab.label }}
                <template v-if="activeTab === tab.name">
                  <ElBadge
                    :value="tagCounts.pendingCustomerCount"
                    :hidden="!tagCounts.pendingCustomerCount"
                    class="tab-badge"
                  />
                  <ElBadge
                    :value="tagCounts.alertCustomerCount"
                    :hidden="!tagCounts.alertCustomerCount"
                    type="warning"
                    class="tab-badge"
                  />
                </template>
              </span>
            </template>
          </ElTabPane>
        </ElTabs>

      <ElForm :model="filterForm" class="filter-form-content" label-width="80px">
        <ElFormItem label="SOP">
          <ElSelect
            v-model="filterForm.sopName"
            clearable
            filterable
            placeholder="全部SOP"
            style="width: 180px"
            @change="onSopChange"
          >
            <ElOption v-for="s in sopOptions" :key="s" :label="s" :value="s" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="期次名称">
          <ElSelect
            v-model="filterForm.className"
            clearable
            filterable
            placeholder="请选择期次"
            style="width: 200px"
          >
            <ElOption
              v-for="c in classOptions"
              :key="c.className"
              :label="c.className"
              :value="c.className"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="关键字">
          <ElInput
            v-model="filterForm.keyword"
            clearable
            placeholder="客户ID/昵称/姓名/手机/微信昵称"
            style="width: 240px"
          />
        </ElFormItem>
        <ElFormItem label="部门">
          <ElSelect
            v-model="filterForm.deptName"
            clearable
            filterable
            placeholder="全部部门"
            style="width: 160px"
          >
            <ElOption v-for="d in deptOptions" :key="d" :label="d" :value="d" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="销售">
          <ElSelect
            v-model="filterForm.salesName"
            clearable
            filterable
            placeholder="全部销售"
            style="width: 140px"
          >
            <ElOption v-for="s in salesOptions" :key="s" :label="s" :value="s" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label=" ">
          <div class="filter-buttons">
            <ElButton type="primary" :icon="Search" @click="handleSearch">查询</ElButton>
            <ElButton @click="handleReset">重置</ElButton>
          </div>
        </ElFormItem>
      </ElForm>

      <div class="node-bar">
        <div
          v-for="node in nodeStats"
          :key="node.nodeName"
          class="node-chip"
          :class="{
            active: selectedNode === node.nodeName,
            disabled: !node.nodeStarted
          }"
          @click="selectNode(node)"
        >
          <div class="node-title">
            <span>{{ node.nodeName }}</span>
            <ElBadge
              v-if="node.pendingCustomerCount"
              :value="node.pendingCustomerCount"
              class="node-badge"
            />
            <ElBadge
              v-if="node.alertCustomerCount"
              :value="node.alertCustomerCount"
              type="warning"
              class="node-badge"
            />
          </div>
          <div class="node-meta">
            {{ node.completedCustomerCount }}/{{ node.totalCustomerCount }}
            <span v-if="!node.nodeStarted" class="not-started">未开始</span>
          </div>
        </div>
        <div v-if="progressPercent !== null" class="sop-progress">
          <span class="progress-label">SOP进度</span>
          <ElProgress :percentage="progressPercent" :stroke-width="10" />
        </div>
      </div>
    </ElCard>

    <ElCard shadow="never" class="table-card">
      <div class="table-container">
        <ElTable v-loading="loading" :data="tableData" height="100%">
          <ElTableColumn label="客户昵称" min-width="120" fixed="left">
            <template #default="{ row }">
              <ElButton link type="primary" @click="goDetail(row.customerId)">
                {{ row.customerNickname }}
              </ElButton>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="customerName" label="姓名" min-width="90" show-overflow-tooltip />
          <ElTableColumn prop="wechatNickname" label="微信昵称" min-width="110" show-overflow-tooltip />
          <ElTableColumn prop="className" label="期次" min-width="140" show-overflow-tooltip />
          <ElTableColumn prop="customerLevel" label="客户分级" width="90" />
          <ElTableColumn prop="customerId" label="客户ID" width="100" />
          <ElTableColumn label="手机" width="130">
            <template #default="{ row }">
              <ElButton link type="primary" @click="callMobile(row.mobile)">
                {{ row.mobile }}
              </ElButton>
            </template>
          </ElTableColumn>
          <ElTableColumn label="待办任务项" min-width="140">
            <template #default="{ row }">
              <ElTooltip placement="top" :disabled="!row.taskNames?.length">
                <template #content>
                  <div v-for="(name, idx) in row.taskNames" :key="`${name}-${idx}`" class="tip-line">
                    {{ name }}（{{ row.taskStartTimes[idx] || '-' }}）
                  </div>
                </template>
                <span class="task-cell">
                  {{ row.pendingCount }}
                  <ElTag v-if="row.hasOverdue" type="danger" size="small">逾期</ElTag>
                </span>
              </ElTooltip>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="serviceDept" label="服务部门" min-width="140" show-overflow-tooltip />
          <ElTableColumn prop="serviceSales" label="服务销售" width="100" />
          <ElTableColumn label="操作" fixed="right" width="150">
            <template #default="{ row }">
              <ElButton link type="primary" @click="writeFollow(row)">写跟进</ElButton>
              <ElButton link type="primary" @click="goDetail(row.customerId)">客户详情</ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
      <div class="pagination-container">
        <ElPagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadList"
          @current-change="loadList"
        />
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { onMounted, reactive, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import {
    fetchDefaultTodoClass,
    fetchOrgTree,
    fetchTodoClassOptions,
    fetchTodoCustomerList,
    fetchTodoNodeStats,
    fetchTodoSopOptions
  } from '@/api/sop-task'
  import type { OrgTreeNode, PoolTab, TodoCustomerRow, TodoNodeStat } from '@/types/sop-task'

  defineOptions({ name: 'SalesWorkbenchTodoTasks' })

  const router = useRouter()
  const loading = ref(false)
  const activeTab = ref<PoolTab>('all')
  const selectedNode = ref('全部')
  const tableData = ref<TodoCustomerRow[]>([])
  const nodeStats = ref<TodoNodeStat[]>([])
  const sopOptions = ref<string[]>([])
  const classOptions = ref<Array<{ className: string; status: string; openTime: string }>>([])
  const deptOptions = ref<string[]>([])
  const salesOptions = ref<string[]>([])
  const progressPercent = ref<number | null>(null)
  const tagCounts = reactive({ pendingCustomerCount: 0, alertCustomerCount: 0 })
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({
    sopName: '',
    className: '',
    keyword: '',
    deptName: '',
    salesName: ''
  })

  const tabOptions: Array<{ name: PoolTab; label: string }> = [
    { name: 'all', label: '全部' },
    { name: 'current', label: '当期' },
    { name: 'month', label: '当月' },
    { name: 'stock', label: '库存' }
  ]

  function flattenOrg(nodes: OrgTreeNode[]) {
    const depts: string[] = []
    const sales: string[] = []
    const walk = (list: OrgTreeNode[]) => {
      list.forEach((n) => {
        if (n.level === 'dept' || n.level === 'big_group') depts.push(n.name)
        if (n.level === 'employee') sales.push(n.name)
        if (n.children?.length) walk(n.children)
      })
    }
    walk(nodes)
    return { depts, sales }
  }

  function calcProgress(progress: { start: string; end: string; now: string } | null) {
    if (!progress) return null
    const s = new Date(progress.start.replace(/-/g, '/')).getTime()
    const e = new Date(progress.end.replace(/-/g, '/')).getTime()
    const n = new Date(progress.now.replace(/-/g, '/')).getTime()
    if (!s || !e || e <= s) return 0
    return Math.min(100, Math.max(0, Math.round(((n - s) / (e - s)) * 100)))
  }

  async function loadClassOptions(keepClass = false) {
    const res = await fetchTodoClassOptions(filterForm.sopName || undefined)
    classOptions.value = res.data
    if (keepClass && filterForm.className) {
      const exists = classOptions.value.some((c) => c.className === filterForm.className)
      if (exists) return
    }
    const def = await fetchDefaultTodoClass(filterForm.sopName || undefined)
    filterForm.className = def.data || ''
  }

  async function loadNodeStats() {
    const res = await fetchTodoNodeStats({
      sopName: filterForm.sopName || undefined,
      tab: activeTab.value,
      className: filterForm.className || undefined
    })
    nodeStats.value = res.data.nodes
    tagCounts.pendingCustomerCount = res.data.tagCounts.pendingCustomerCount
    tagCounts.alertCustomerCount = res.data.tagCounts.alertCustomerCount
    progressPercent.value = calcProgress(res.data.progress)
    if (!nodeStats.value.some((n) => n.nodeName === selectedNode.value)) {
      selectedNode.value = '全部'
    }
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchTodoCustomerList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        tab: activeTab.value,
        sopName: filterForm.sopName || undefined,
        className: filterForm.className || undefined,
        nodeName: selectedNode.value,
        keyword: filterForm.keyword || undefined,
        deptName: filterForm.deptName || undefined,
        salesName: filterForm.salesName || undefined
      })
      tableData.value = res.data.list
      pagination.total = res.data.total
    } catch (error: any) {
      ElMessage.error(error?.message || '加载失败')
    } finally {
      loading.value = false
    }
  }

  async function refreshAll() {
    try {
      await loadNodeStats()
    } catch (error: any) {
      ElMessage.error(error?.message || '节点统计加载失败')
    }
    await loadList()
  }

  function handleSearch() {
    pagination.page = 1
    refreshAll()
  }

  function handleTabChange() {
    selectedNode.value = '全部'
    handleSearch()
  }

  async function handleReset() {
    filterForm.sopName = ''
    filterForm.keyword = ''
    filterForm.deptName = ''
    filterForm.salesName = ''
    selectedNode.value = '全部'
    try {
      await loadClassOptions(false)
    } catch (error: any) {
      ElMessage.error(error?.message || '期次加载失败')
    }
    handleSearch()
  }

  async function onSopChange() {
    try {
      await loadClassOptions(false)
      handleSearch()
    } catch (error: any) {
      ElMessage.error(error?.message || '期次加载失败')
    }
  }

  function selectNode(node: TodoNodeStat) {
    if (!node.nodeStarted) {
      ElMessage.info('该节点尚未开始，暂无客户')
      selectedNode.value = node.nodeName
      pagination.page = 1
      tableData.value = []
      pagination.total = 0
      return
    }
    selectedNode.value = node.nodeName
    pagination.page = 1
    loadList()
  }

  function goDetail(customerId: number) {
    router.push({
      path: `/customer-mgmt/detail/${customerId}`,
      query: { from: 'workbench', tab: 'todo-tasks' }
    })
  }

  function callMobile(mobile: string) {
    ElMessage.info(`即将拨打 ${mobile}`)
  }

  async function writeFollow(row: TodoCustomerRow) {
    try {
      const { value } = await ElMessageBox.prompt(
        `请输入对「${row.customerNickname}」的跟进内容`,
        '写跟进',
        {
          confirmButtonText: '提交',
          cancelButtonText: '取消',
          inputType: 'textarea',
          inputPlaceholder: '跟进文案',
          inputValidator: (v) => (v?.trim() ? true : '请输入跟进内容')
        }
      )
      ElMessage.success(`跟进已提交：${value.trim()}`)
    } catch {
      /* cancel */
    }
  }

  onMounted(async () => {
    try {
      const [sopRes, orgRes] = await Promise.all([fetchTodoSopOptions(), fetchOrgTree()])
      sopOptions.value = sopRes.data
      const flat = flattenOrg(orgRes.data)
      deptOptions.value = flat.depts
      salesOptions.value = flat.sales
      await loadClassOptions(false)
    } catch (error: any) {
      ElMessage.error(error?.message || '字典加载失败')
    }
    await refreshAll()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .pool-tabs { margin-bottom: 8px; }
  .tab-label { display: inline-flex; align-items: center; gap: 6px; }
  .tab-badge :deep(.el-badge__content),
  .node-badge :deep(.el-badge__content) {
    position: static;
    transform: none;
  }
  .node-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 12px;
    padding-top: 8px;
    border-top: 1px solid var(--el-border-color-lighter);
  }
  .node-chip {
    min-width: 110px;
    padding: 8px 12px;
    border-radius: 8px;
    background: var(--el-fill-color-light);
    cursor: pointer;
    &.active {
      background: var(--el-color-primary-light-9);
      outline: 1px solid var(--el-color-primary-light-5);
    }
    &.disabled { opacity: 0.65; }
  }
  .node-title { display: flex; align-items: center; gap: 4px; font-weight: 500; }
  .node-meta { margin-top: 4px; font-size: 12px; color: var(--el-text-color-secondary); }
  .not-started { margin-left: 4px; color: var(--el-color-warning); }
  .sop-progress { flex: 1; min-width: 180px; padding: 8px 12px; }
  .progress-label {
    display: block;
    margin-bottom: 4px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
  .task-cell { display: inline-flex; align-items: center; gap: 6px; }
  .tip-line + .tip-line { margin-top: 4px; }
</style>
