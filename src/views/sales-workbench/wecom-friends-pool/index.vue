<template>
  <div class="crm-list-page wecom-friends-pool-page">
    <ElAlert
      type="info"
      :closable="false"
      show-icon
      class="scope-tip"
      title="列表规则：仅展示您与客户仍为「有效企微好友」的客户；不要求 CRM 归属。非归属客户可查看行为并通过企微跟进。"
    />
    <ElCard shadow="never" class="filter-card filter-card--compact">
      <div class="pool-toolbar pool-toolbar--scope">
        <ElTabs v-model="activeTab" class="pool-tabs" @tab-change="handleTabChange">
          <ElTabPane label="全部" name="all" />
          <ElTabPane label="当期" name="current" />
          <ElTabPane label="当月" name="month" />
          <ElTabPane label="库存" name="stock" />
        </ElTabs>
      </div>
      <div class="pool-filter-row">
        <ElInput
          v-model="filterForm.keyword"
          clearable
          placeholder="客户ID/姓名/昵称/手机号"
          class="keyword-input"
          @keyup.enter="handleSearch"
        />
        <ElButton type="primary" :icon="Search" @click="handleSearch">查询</ElButton>
        <div class="filter-action-group">
          <CustomerPoolMyScenarioSelect
            v-model="activeUserScenarioId"
            :scenarios="scenarioSelectList"
            @pick="onUserScenarioPick"
            @edit="editUserScenario"
            @delete="deleteUserScenario"
          />
          <ElButton @click="openAdvancedFilter()">高级筛选</ElButton>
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
            v-for="col in WECOM_FRIEND_COLUMNS"
            :key="col.key"
            :label="col.label"
            :min-width="col.minWidth"
            :show-overflow-tooltip="col.label !== '当前企微好友'"
          >
            <template #default="{ row }">
              <WecomFriendsStaffCell
                v-if="col.label === '当前企微好友'"
                :friends="row.wecomFriends"
              />
              <template v-else>{{ wecomFriendCellText(row, col.label) }}</template>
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
          layout="total, sizes, prev, pager, next"
          @size-change="loadList"
          @current-change="loadList"
        />
      </div>
    </ElCard>

    <CustomerPoolAdvancedFilter
      v-model="advancedOpen"
      :filters="currentFilterState"
      :field-config="fieldConfig"
      :hidden-query-fields="['friendStatus', 'keyword']"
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
  </div>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { computed, onMounted, reactive, ref, watch } from 'vue'
  import { fetchWecomFriendsPoolList } from '@/api/wecom-friends-pool'
  import {
    fetchBizDeptOptions,
    fetchBizEmployeeOptions,
    fetchClassList,
    fetchFieldEngineList,
    fetchIntentLayerList,
    fetchSopOptions
  } from '@/api/sales-intent'
  import type { FieldEngineItem, PoolTab } from '@/types/sales-intent'
  import type { WecomFriendsPoolItem } from '@/types/wecom-friends-pool'
  import CustomerPoolAdvancedFilter from '../customer-pool/CustomerPoolAdvancedFilter.vue'
  import CustomerPoolMyScenarioSelect from '../customer-pool/CustomerPoolMyScenarioSelect.vue'
  import { WECOM_FRIEND_COLUMNS, wecomFriendCellText } from './wecom-friends-columns'
  import WecomFriendsStaffCell from './WecomFriendsStaffCell.vue'
  import type { CustomerPoolFilterScenario } from '../customer-pool/filter-scenarios'
  import {
    cloneFilterState,
    createEmptyFilterState,
    loadWecomFriendsScenarios,
    saveWecomFriendsScenarios,
    summarizeWecomFriendsFilterChips,
    type CustomerPoolFilterState,
    type WecomFriendsFilterScenario
  } from './wecom-friends-filter-scenarios'

  defineOptions({ name: 'SalesWorkbenchWecomFriendsPool' })

  const loading = ref(false)
  const activeTab = ref<PoolTab>('all')
  const activeUserScenarioId = ref('')
  const editingScenarioId = ref('')
  const editingScenarioName = ref('')
  const advancedOpen = ref(false)
  const userScenarios = ref(loadWecomFriendsScenarios())
  const tableData = ref<WecomFriendsPoolItem[]>([])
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

  const filterChips = computed(() =>
    summarizeWecomFriendsFilterChips(activeTab.value, currentFilterState.value)
  )

  const scenarioSelectList = computed<CustomerPoolFilterScenario[]>(() =>
    userScenarios.value.map((s) => ({
      id: s.id,
      name: s.name,
      tab: s.tab,
      filters: s.filters
    }))
  )

  const intentOptions = computed(() => {
    let list = [...allIntentLayers.value]
    if (filterForm.sopName) list = list.filter((i) => i.sopName === filterForm.sopName)
    return Array.from(new Set(list.sort((a, b) => a.sort - b.sort).map((i) => i.tagName)))
  })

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

  function matchesScenario(scenario: WecomFriendsFilterScenario) {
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
    const full = userScenarios.value.find((s) => s.id === scenario.id)
    if (!full) return
    editingScenarioId.value = full.id
    editingScenarioName.value = full.name
    activeTab.value = full.tab
    applyFilterState(cloneFilterState(full.filters))
    activeUserScenarioId.value = full.id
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
      filters: cloneFilterState({ ...state, keyword: filterForm.keyword })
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
      const id = `wecom-${Date.now()}`
      userScenarios.value = [...userScenarios.value, { id, ...payload }]
      activeUserScenarioId.value = id
      applyFilterState(cloneFilterState(state))
      handleSearch()
    }
    saveWecomFriendsScenarios(userScenarios.value)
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
    saveWecomFriendsScenarios(userScenarios.value)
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

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchWecomFriendsPoolList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        tab: activeTab.value,
        keyword: filterForm.keyword || undefined,
        className: filterForm.className || undefined,
        sopName: filterForm.sopName || undefined,
        deptName: deptNames.value.length ? deptNames.value.join(',') : undefined,
        employeeName: employeeNames.value.length ? employeeNames.value.join(',') : undefined,
        intentTag: filterForm.intentTag || undefined,
        friendStatus: filterForm.friendStatus || undefined,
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

  .scope-tip {
    margin-bottom: 12px;
  }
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

    &--scope {
      padding-bottom: 8px;
      border-bottom: 1px solid var(--el-border-color-lighter);
    }
  }

  .pool-tabs {
    flex: 1;
    min-width: 280px;
    margin-bottom: 0 !important;

    :deep(.el-tabs__header) {
      margin-bottom: 0;
    }
  }

  .pool-filter-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    margin-top: 10px;
  }

  .keyword-input {
    width: 200px;
    flex-shrink: 0;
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
</style>
