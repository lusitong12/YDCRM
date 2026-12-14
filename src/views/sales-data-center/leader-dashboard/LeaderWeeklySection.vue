<!-- 领导销售看板 · 例会数据区（原 V2.0） -->
<template>
  <section class="weekly-section">
    <div class="section-head">
      <h2 class="section-title">例会数据 · 周目标与过程</h2>
      <p v-if="scopeText" class="scope-tip">管辖范围：{{ scopeText }}</p>
    </div>
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="draft" class="filter-form-content" label-width="84px">
        <ElFormItem label="统计周">
          <ElDatePicker
            v-model="draft.week"
            type="week"
            format="YYYY 第 ww 周"
            value-format="YYYY-MM-DD"
            placeholder="选择统计周"
            :clearable="false"
          />
        </ElFormItem>
        <ElFormItem label="部门">
          <ElSelect v-model="draft.deptId" clearable filterable placeholder="全部">
            <ElOption v-for="item in deptOptions" :key="item.id" :label="item.name" :value="item.id" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label=" ">
          <div class="filter-buttons">
            <ElButton type="primary" :icon="Search" @click="onSearch">查询例会数据</ElButton>
            <ElButton @click="onReset">重置</ElButton>
          </div>
        </ElFormItem>
      </ElForm>
    </ElCard>

    <ElAlert
      v-if="noScope"
      type="warning"
      show-icon
      :closable="false"
      title="当前账号无下级组织，无法查看例会数据"
    />

    <div v-else-if="data" v-loading="loading" class="weekly-body">
      <TargetLights :cards="data.targets" />
      <DevRateBoard :rows="data.devRates" />
      <ChannelClassBoard :key="queryKey" :channels="data.channels" :classes="data.classes" />
      <OrgPeopleBoard
        :key="`${queryKey}-org`"
        :depts="data.orgs"
        :single-dept="Boolean(applied.deptId)"
        :tiers="data.tiers"
        :no-order-count="data.noOrderCount"
        :no-order-resource="data.noOrderResource"
      />
      <UpgradePriceBoard
        :key="`${queryKey}-price`"
        :upgrades="data.upgrades"
        :prices="data.prices"
        :accounts="data.accounts"
      />
      <RiskBoard :risks="data.risks" :complaints="data.complaints" :refund="data.refund" />
      <WeeklyActions
        :actions="data.actions"
        :confirmed="data.confirmed"
        :confirmed-at="data.confirmedAt"
        :confirming="confirming"
        @confirm="onConfirm"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { computed, onMounted, reactive, ref } from 'vue'
  import {
    confirmLeaderDashboardV2Actions,
    fetchLeaderDashboardV2,
    fetchLeaderDashboardV2Options
  } from '@/api/leader-dashboard-v2'
  import type { LeaderBoardV2Data, LeaderBoardV2Dept } from '@/types/leader-dashboard-v2'
  import ChannelClassBoard from '@/views/sales-data-center/leader-dashboard-v2/components/ChannelClassBoard.vue'
  import DevRateBoard from '@/views/sales-data-center/leader-dashboard-v2/components/DevRateBoard.vue'
  import OrgPeopleBoard from '@/views/sales-data-center/leader-dashboard-v2/components/OrgPeopleBoard.vue'
  import RiskBoard from '@/views/sales-data-center/leader-dashboard-v2/components/RiskBoard.vue'
  import TargetLights from '@/views/sales-data-center/leader-dashboard-v2/components/TargetLights.vue'
  import UpgradePriceBoard from '@/views/sales-data-center/leader-dashboard-v2/components/UpgradePriceBoard.vue'
  import WeeklyActions from '@/views/sales-data-center/leader-dashboard-v2/components/WeeklyActions.vue'

  defineOptions({ name: 'LeaderWeeklySection' })

  const DEFAULT_WEEK = '2026-10-19'

  const loading = ref(false)
  const confirming = ref(false)
  const noScope = ref(false)
  const scopeText = ref('')
  const deptOptions = ref<LeaderBoardV2Dept[]>([])
  const data = ref<LeaderBoardV2Data | null>(null)
  const draft = reactive({ week: DEFAULT_WEEK, deptId: '' })
  const applied = reactive({ week: DEFAULT_WEEK, deptId: '' })

  const queryKey = computed(() => `${applied.week}|${applied.deptId}`)
  let requestSeq = 0

  function mondayOf(value: string) {
    const date = new Date(`${value.slice(0, 10)}T00:00:00`)
    if (Number.isNaN(date.getTime())) return DEFAULT_WEEK
    const day = date.getDay() || 7
    date.setDate(date.getDate() - day + 1)
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const dayNum = String(date.getDate()).padStart(2, '0')
    return `${date.getFullYear()}-${month}-${dayNum}`
  }

  async function loadBoard() {
    const seq = ++requestSeq
    const query = { week: applied.week, deptId: applied.deptId }
    loading.value = true
    try {
      const res = await fetchLeaderDashboardV2(query)
      if (seq !== requestSeq) return
      data.value = res.data
      if (res.data.scopeText && res.data.scopeText !== '管辖范围外') {
        scopeText.value = res.data.scopeText
      }
    } catch {
      if (seq !== requestSeq) return
      data.value = null
      ElMessage.error('例会数据加载失败')
    } finally {
      if (seq === requestSeq) loading.value = false
    }
  }

  async function loadOptions() {
    loading.value = true
    try {
      const res = await fetchLeaderDashboardV2Options()
      noScope.value = !res.data.hasScope
      scopeText.value = res.data.scopeNames.join('、')
      deptOptions.value = res.data.depts
      draft.week = res.data.defaultWeek || DEFAULT_WEEK
      applied.week = draft.week
      if (!noScope.value) await loadBoard()
    } catch {
      ElMessage.error('例会管辖范围加载失败')
    } finally {
      loading.value = false
    }
  }

  function onSearch() {
    applied.week = mondayOf(draft.week || DEFAULT_WEEK)
    applied.deptId = draft.deptId || ''
    loadBoard()
  }

  function onReset() {
    draft.week = DEFAULT_WEEK
    draft.deptId = ''
    onSearch()
  }

  async function onConfirm() {
    const query = { week: applied.week, deptId: applied.deptId }
    confirming.value = true
    try {
      const res = await confirmLeaderDashboardV2Actions(query)
      const sameQuery = query.week === applied.week && query.deptId === applied.deptId
      if (data.value && sameQuery) {
        data.value.confirmed = res.data.confirmed
        data.value.confirmedAt = res.data.confirmedAt
      }
    } catch {
      ElMessage.error('确认失败')
    } finally {
      confirming.value = false
    }
  }

  onMounted(loadOptions)
</script>

<style scoped lang="scss">
  .weekly-section {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .section-head {
    margin-top: 4px;
  }

  .section-title {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
  }

  .scope-tip {
    margin: 6px 0 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .filter-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 12px 20px;
    }

    :deep(.el-select),
    :deep(.el-date-editor) {
      width: 200px;
    }
  }

  .filter-form-content {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    align-items: center;

    :deep(.el-form-item) {
      margin-bottom: 0;
    }
  }

  .filter-buttons .el-button:not(:first-child) {
    margin-left: 12px;
  }

  .weekly-body {
    display: flex;
    flex-direction: column;
    gap: 16px;
    min-height: 80px;
  }
</style>