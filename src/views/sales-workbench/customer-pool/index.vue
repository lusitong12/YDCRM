<template>
  <!-- 销售工作台-我的客户池 -->
  <div class="crm-list-page customer-pool-page">
    <ElCard shadow="never" class="filter-card filter-card--compact">
      <div class="pool-toolbar">
        <ElTabs v-model="activeTab" class="pool-tabs" @tab-change="handleTabChange">
          <ElTabPane label="全部" name="all" />
          <ElTabPane label="当期" name="current" />
          <ElTabPane label="当月" name="month" />
          <ElTabPane label="库存" name="stock" />
        </ElTabs>
        <div class="pool-toolbar__right">
          <ElInput
            v-model="filterForm.keyword"
            clearable
            placeholder="姓名/昵称/手机"
            class="keyword-input"
            @keyup.enter="handleSearch"
          />
          <ElButton type="primary" :icon="Search" @click="handleSearch">查询</ElButton>
          <div class="filter-action-group">
            <CustomerPoolMyScenarioSelect
              v-model="activeUserScenarioId"
              :scenarios="userScenarios"
              @pick="onUserScenarioPick"
              @edit="editUserScenario"
              @delete="deleteUserScenario"
            />
            <ElButton @click="openAdvancedFilter()">高级筛选</ElButton>
            <ElButton @click="manualVisible = true">圈选补发</ElButton>
          </div>
        </div>
      </div>
      <div v-if="filterChips.length" class="filter-chips">
        <span class="filter-chips__label">已选</span>
        <ElTag
          v-for="chip in filterChips"
          :key="chip.key"
          size="small"
          closable
          @close="clearFilterChip(chip.key)"
        >
          {{ chip.label }}
        </ElTag>
        <ElButton link type="primary" size="small" @click="handleReset">清空</ElButton>
      </div>
    </ElCard>

    <ElCard shadow="never" class="table-card">
      <div class="table-container">
        <ElTable v-loading="loading" :data="tableData" height="100%">
          <ElTableColumn
            v-for="col in listColumns"
            :key="col.apiName"
            :prop="col.apiName"
            :label="col.fieldName"
            :min-width="col.apiName === 'className' || col.apiName === 'clueTags' ? 180 : 110"
            :fixed="col.fixed ? 'left' : undefined"
            show-overflow-tooltip
          >
            <template #default="{ row }">
              <template v-if="col.apiName === 'friendStatus'">
                <ElTag
                  :type="
                    row.friendStatus === 'added'
                      ? 'success'
                      : row.friendStatus === 'deleted'
                        ? 'danger'
                        : 'info'
                  "
                  size="small"
                >
                  {{
                    WECOM_ADD_STATUS_LABEL[row.friendStatus as keyof typeof WECOM_ADD_STATUS_LABEL] ||
                    row.friendStatus
                  }}
                </ElTag>
              </template>
              <template v-else-if="col.apiName === 'customerAnalysis'">
                {{ row.customerAnalysis || '-' }}
              </template>
              <template v-else-if="col.apiName === 'customerGrade'">
                {{ row.customerGrade || '-' }}
              </template>
              <template
                v-else-if="
                  [
                    'ordered',
                    'openedAccount',
                    'watchedPreview',
                    'installedBlueDisk',
                    'claimedIndicator'
                  ].includes(col.apiName)
                "
              >
                {{ row[col.apiName as keyof CustomerPoolItem] ? '是' : '否' }}
              </template>
              <template v-else-if="col.apiName === 'intentTag'">
                <ElTag size="small">{{ row.intentTag }}</ElTag>
              </template>
              <template v-else-if="col.apiName === 'mobile'">
                {{ maskMobile(row.mobile) || '-' }}
              </template>
              <template v-else-if="col.apiName === 'customerNickname'">
                <ElButton link type="primary" @click="goCustomerDetail(row.customerId)">
                  {{ row.customerNickname }}
                </ElButton>
              </template>
              <template v-else-if="col.apiName === 'clueTags'">
                <div v-if="behaviorTagList(row).length" class="tag-cell">
                  <ElTag
                    v-for="tag in behaviorTagList(row)"
                    :key="tag"
                    size="small"
                    class="tag-item"
                  >
                    {{ tag }}
                  </ElTag>
                </div>
                <span v-else>-</span>
              </template>
              <template v-else>
                {{ row[col.apiName as keyof CustomerPoolItem] }}
              </template>
            </template>
          </ElTableColumn>
          <ElTableColumn label="企微备注" min-width="120" show-overflow-tooltip>
            <template #default="{ row }">
              <template v-if="wecomCache[row.customerId]?.loaded">
                {{ wecomCache[row.customerId]?.remark || '-' }}
              </template>
              <ElButton
                v-else
                link
                type="primary"
                :loading="wecomCache[row.customerId]?.loading"
                @click="loadWecomProfile(row.customerId)"
              >
                查看
              </ElButton>
            </template>
          </ElTableColumn>
          <ElTableColumn label="企微描述" min-width="180">
            <template #default="{ row }">
              <template v-if="wecomCache[row.customerId]?.loaded">
                <div class="desc-cell">
                  <span class="desc-text">{{ wecomCache[row.customerId]?.description || '-' }}</span>
                  <ElButton
                    v-if="wecomCache[row.customerId]?.description"
                    link
                    type="primary"
                    @click="openDescLogs(row)"
                  >
                    更多
                  </ElButton>
                </div>
              </template>
              <ElButton
                v-else
                link
                type="primary"
                :loading="wecomCache[row.customerId]?.loading"
                @click="loadWecomProfile(row.customerId)"
              >
                查看
              </ElButton>
            </template>
          </ElTableColumn>
          <ElTableColumn label="操作" fixed="right" width="160">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openFollow(row)">跟进</ElButton>
              <ElButton link type="primary" @click="goCustomerDetail(row.customerId)">
                客户详情
              </ElButton>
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

    <CustomerPoolAdvancedFilter
      v-model="advancedOpen"
      :filters="currentFilterState"
      :field-config="fieldConfig"
      :class-options="classOptions"
      :sop-options="sopOptions"
      :dept-options="deptOptions"
      :employee-options="employeeOptions"
      :intent-options="intentOptions"
      :editing-scenario-id="editingScenarioId"
      :editing-scenario-name="editingScenarioName"
      @apply="onAdvancedApply"
      @reset="handleReset"
      @save-scenario="onSaveScenario"
      @closed="onAdvancedClosed"
    />

    <FollowDialog v-model="followVisible" :customer="followCustomer" />
    <ManualResendDialog v-model="manualVisible" />

    <DescLogDialog
      v-model:visible="descLogVisible"
      :customer-name="descLogCustomerName"
      :loading="descLogLoading"
      :list="descLogList"
    />
  </div>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { computed, onMounted, reactive, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { fetchWecomDescLogs, fetchWecomProfile } from '@/api/sop-task'
  import {
    fetchBizDeptOptions,
    fetchBizEmployeeOptions,
    fetchClassList,
    fetchCustomerPoolList,
    fetchFieldEngineList,
    fetchIntentLayerList,
    fetchSopOptions
  } from '@/api/sales-intent'
  import type { CustomerPoolItem, FieldEngineItem, PoolTab } from '@/types/sales-intent'
  import { WECOM_ADD_STATUS_LABEL } from '@/types/sales-intent'
  import type { WecomSyncLog } from '@/types/sop-task'
  import CustomerPoolAdvancedFilter from './CustomerPoolAdvancedFilter.vue'
  import CustomerPoolMyScenarioSelect from './CustomerPoolMyScenarioSelect.vue'
  import {
    cloneFilterState,
    createEmptyFilterState,
    loadUserScenarios,
    saveUserScenarios,
    summarizeFilterChips,
    type CustomerPoolFilterScenario,
    type CustomerPoolFilterState
  } from './filter-scenarios'
  import { maskMobile } from '@/utils/dataprocess/format'
  import FollowDialog from './FollowDialog.vue'
  import DescLogDialog from './DescLogDialog.vue'
  import ManualResendDialog from './ManualResendDialog.vue'

  defineOptions({ name: 'SalesWorkbenchCustomerPool' })

  const route = useRoute()
  const router = useRouter()
  const loading = ref(false)
  const followVisible = ref(false)
  const manualVisible = ref(false)

  watch(
    () => route.query.resend || route.query.reminder,
    (flag) => {
      if (flag) manualVisible.value = true
    },
    { immediate: true }
  )
  const followCustomer = ref<CustomerPoolItem | null>(null)
  const activeTab = ref<PoolTab>('all')
  const activeUserScenarioId = ref('')
  const editingScenarioId = ref('')
  const editingScenarioName = ref('')
  const advancedOpen = ref(false)
  const userScenarios = ref(loadUserScenarios())
  const tableData = ref<CustomerPoolItem[]>([])
  const fieldConfig = ref<FieldEngineItem[]>([])
  const classOptions = ref<string[]>([])
  const sopOptions = ref<Array<{ id: number; name: string }>>([])
  const deptOptions = ref<Array<{ id: string; name: string }>>([])
  const employeeOptions = ref<string[]>([])
  const allIntentLayers = ref<Array<{ tagName: string; sopName: string; sort: number }>>([])
  const employeeNames = ref<string[]>([])
  const deptNames = ref<string[]>([])
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({
    className: '',
    sopName: '',
    intentTag: '',
    friendStatus: '',
    newPurchaseLevel: '',
    keyword: '',
    bubbleCountMin: undefined as number | undefined,
    ordered: '',
    openedAccount: ''
  })

  const currentFilterState = computed<CustomerPoolFilterState>(() => ({
    className: filterForm.className,
    sopName: filterForm.sopName,
    intentTag: filterForm.intentTag,
    friendStatus: filterForm.friendStatus,
    newPurchaseLevel: filterForm.newPurchaseLevel,
    keyword: filterForm.keyword,
    bubbleCountMin: filterForm.bubbleCountMin,
    ordered: filterForm.ordered,
    openedAccount: filterForm.openedAccount,
    deptNames: [...deptNames.value],
    employeeNames: [...employeeNames.value]
  }))

  const filterChips = computed(() => summarizeFilterChips(activeTab.value, currentFilterState.value))

  const wecomCache = reactive<
    Record<number, { loaded: boolean; loading: boolean; remark: string; description: string }>
  >({})

  const descLogVisible = ref(false)
  const descLogLoading = ref(false)
  const descLogList = ref<WecomSyncLog[]>([])
  const descLogCustomerName = ref('')

  const listColumns = computed(() =>
    fieldConfig.value.filter((f) => f.showInList).sort((a, b) => a.sort - b.sort)
  )

  const intentOptions = computed(() => {
    let list = [...allIntentLayers.value]
    if (filterForm.sopName) list = list.filter((i) => i.sopName === filterForm.sopName)
    return Array.from(new Set(list.sort((a, b) => a.sort - b.sort).map((i) => i.tagName)))
  })

  function behaviorTagList(row: CustomerPoolItem) {
    if (row.behaviorTags?.length) return row.behaviorTags
    if (!row.clueTags) return []
    return row.clueTags
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
  }

  function applyFilterState(state: CustomerPoolFilterState) {
    filterForm.className = state.className
    filterForm.sopName = state.sopName
    filterForm.intentTag = state.intentTag
    filterForm.friendStatus = state.friendStatus
    filterForm.newPurchaseLevel = state.newPurchaseLevel
    filterForm.keyword = state.keyword
    filterForm.bubbleCountMin = state.bubbleCountMin
    filterForm.ordered = state.ordered
    filterForm.openedAccount = state.openedAccount
    deptNames.value = [...state.deptNames]
    employeeNames.value = [...state.employeeNames]
  }

  function clearScenarioHighlight() {
    activeUserScenarioId.value = ''
  }

  function openAdvancedFilter() {
    editingScenarioId.value = ''
    editingScenarioName.value = ''
    advancedOpen.value = true
  }

  function onAdvancedClosed() {
    editingScenarioId.value = ''
    editingScenarioName.value = ''
  }

  function matchesScenario(scenario: { tab: PoolTab; filters: CustomerPoolFilterState }) {
    return (
      activeTab.value === scenario.tab &&
      JSON.stringify(currentFilterState.value) === JSON.stringify(scenario.filters)
    )
  }

  watch(
    () => ({ ...currentFilterState.value, tab: activeTab.value }),
    () => {
      const user = userScenarios.value.find((s) => s.id === activeUserScenarioId.value)
      if (user && matchesScenario(user)) return
      if (activeUserScenarioId.value) activeUserScenarioId.value = ''
    },
    { deep: true }
  )

  function onUserScenarioPick(id: string) {
    if (!id) return
    const scenario = userScenarios.value.find((s) => s.id === id)
    if (!scenario) return
    activeTab.value = scenario.tab
    applyFilterState(cloneFilterState(scenario.filters))
    activeUserScenarioId.value = id
    handleSearch()
  }

  function editUserScenario(scenario: CustomerPoolFilterScenario) {
    editingScenarioId.value = scenario.id
    editingScenarioName.value = scenario.name
    activeTab.value = scenario.tab
    applyFilterState(cloneFilterState(scenario.filters))
    activeUserScenarioId.value = scenario.id
    advancedOpen.value = true
  }

  function onAdvancedApply(state: CustomerPoolFilterState) {
    applyFilterState(state)
    clearScenarioHighlight()
    handleSearch()
  }

  function onSaveScenario(name: string, state: CustomerPoolFilterState, updateId?: string) {
    const payload = {
      name,
      tab: activeTab.value,
      filters: cloneFilterState(state)
    }
    if (updateId) {
      userScenarios.value = userScenarios.value.map((s) =>
        s.id === updateId ? { ...s, ...payload } : s
      )
      activeUserScenarioId.value = updateId
      applyFilterState(cloneFilterState(state))
      editingScenarioId.value = ''
      editingScenarioName.value = ''
      handleSearch()
    } else {
      const id = `user-${Date.now()}`
      userScenarios.value = [...userScenarios.value, { id, ...payload }]
      activeUserScenarioId.value = id
      applyFilterState(cloneFilterState(state))
      handleSearch()
    }
    saveUserScenarios(userScenarios.value)
  }

  async function deleteUserScenario(id: string) {
    const target = userScenarios.value.find((s) => s.id === id)
    if (!target) return
    try {
      await ElMessageBox.confirm(`确定删除场景「${target.name}」？`, '删除场景', {
        type: 'warning',
        confirmButtonText: '删除',
        cancelButtonText: '取消'
      })
    } catch {
      return
    }
    userScenarios.value = userScenarios.value.filter((s) => s.id !== id)
    saveUserScenarios(userScenarios.value)
    if (activeUserScenarioId.value === id) activeUserScenarioId.value = ''
    ElMessage.success('已删除场景')
  }

  function clearFilterChip(key: string) {
    switch (key) {
      case 'tab':
        activeTab.value = 'all'
        break
      case 'deptNames':
        deptNames.value = []
        break
      case 'employeeNames':
        employeeNames.value = []
        break
      case 'bubbleCountMin':
        filterForm.bubbleCountMin = undefined
        break
      case 'className':
        filterForm.className = ''
        break
      case 'sopName':
        filterForm.sopName = ''
        break
      case 'intentTag':
        filterForm.intentTag = ''
        break
      case 'friendStatus':
        filterForm.friendStatus = ''
        break
      case 'ordered':
        filterForm.ordered = ''
        break
      case 'openedAccount':
        filterForm.openedAccount = ''
        break
      case 'keyword':
        filterForm.keyword = ''
        break
      default:
        break
    }
    clearScenarioHighlight()
    handleSearch()
  }

  function goCustomerDetail(customerId: number) {
    router.push({
      path: `/customer-mgmt/detail/${customerId}`,
      query: { from: 'workbench', tab: 'customer-pool' }
    })
  }

  async function loadWecomProfile(customerId: number) {
    if (!wecomCache[customerId]) {
      wecomCache[customerId] = { loaded: false, loading: false, remark: '', description: '' }
    }
    if (wecomCache[customerId].loaded || wecomCache[customerId].loading) return
    wecomCache[customerId].loading = true
    try {
      const res = await fetchWecomProfile(customerId)
      wecomCache[customerId].remark = res.data.remark || ''
      wecomCache[customerId].description = res.data.description || ''
      wecomCache[customerId].loaded = true
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '当前客户不是您的好友')
    } finally {
      wecomCache[customerId].loading = false
    }
  }

  async function openDescLogs(row: CustomerPoolItem) {
    descLogCustomerName.value = row.customerName || row.customerNickname
    descLogVisible.value = true
    descLogLoading.value = true
    try {
      const res = await fetchWecomDescLogs(row.customerId)
      descLogList.value = res.data || []
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '加载描述日志失败')
      descLogList.value = []
    } finally {
      descLogLoading.value = false
    }
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchCustomerPoolList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        tab: activeTab.value,
        className: filterForm.className || undefined,
        sopName: filterForm.sopName || undefined,
        deptName: deptNames.value.length ? deptNames.value.join(',') : undefined,
        employeeName: employeeNames.value.length ? employeeNames.value.join(',') : undefined,
        intentTag: filterForm.intentTag || undefined,
        friendStatus: filterForm.friendStatus || undefined,
        keyword: filterForm.keyword || undefined,
        bubbleCountMin: filterForm.bubbleCountMin,
        ordered: filterForm.ordered || undefined,
        openedAccount: filterForm.openedAccount || undefined
      })
      tableData.value = res.data.list
      pagination.total = res.data.total
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '加载失败')
    } finally {
      loading.value = false
    }
  }

  function handleSearch() {
    pagination.page = 1
    loadList()
  }

  function handleReset() {
    applyFilterState(createEmptyFilterState())
    activeTab.value = 'all'
    activeUserScenarioId.value = ''
    editingScenarioId.value = ''
    editingScenarioName.value = ''
    handleSearch()
  }

  function handleTabChange() {
    clearScenarioHighlight()
    handleSearch()
  }

  function openFollow(row: CustomerPoolItem) {
    followCustomer.value = row
    followVisible.value = true
  }

  onMounted(async () => {
    try {
      const [fieldRes, classRes, sopRes, deptRes, empRes, intentRes] = await Promise.all([
        fetchFieldEngineList(),
        fetchClassList({ page: 1, pageSize: 100 }),
        fetchSopOptions(),
        fetchBizDeptOptions(),
        fetchBizEmployeeOptions(),
        fetchIntentLayerList({ page: 1, pageSize: 100 })
      ])
      fieldConfig.value = fieldRes.data
      classOptions.value = classRes.data.list.map((i) => i.name)
      sopOptions.value = sopRes.data
      deptOptions.value = deptRes.data
      employeeOptions.value = empRes.data.map((e: unknown) =>
        typeof e === 'string' ? e : (e as { name: string }).name
      )
      allIntentLayers.value = intentRes.data.list
        .filter((i) => i.status === 'enabled')
        .map((i) => ({ tagName: i.tagName, sopName: i.sopName, sort: i.sort }))
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '字典加载失败')
    }
    loadList()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .filter-card--compact {
    :deep(.el-card__body) {
      padding: 10px 16px 12px;
    }
  }

  .pool-toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    align-items: center;
    justify-content: space-between;
  }

  .pool-tabs {
    flex: 1;
    min-width: 280px;
    margin-bottom: 0 !important;

    :deep(.el-tabs__header) {
      margin-bottom: 0;
    }
  }

  .pool-toolbar__right {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    justify-content: flex-end;
  }

  .keyword-input {
    width: 180px;
  }

  .filter-action-group {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  .filter-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px solid var(--el-border-color-lighter);

    &__label {
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }
  }

  .tag-cell {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }

  .tag-item {
    margin: 0;
  }

  .desc-cell {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }

  .desc-text {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    flex: 1;
    min-width: 0;
  }
</style>
