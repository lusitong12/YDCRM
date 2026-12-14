<!-- 管辖内部门、小组与人员下钻 -->
<template>
  <BoardCard title="组织与人员">
    <template v-if="view === 'people' || (view === 'group' && !startAtGroup)" #extra>
      <ElButton link @click="back">返回</ElButton>
    </template>
    <LeaderV2ChartPane v-if="view === 'dept' && depts?.length" :option="deptBarOption" :height="200" />
    <ElTable v-if="view === 'dept' && depts?.length" :data="depts">
      <ElTableColumn label="部门" min-width="140">
        <template #default="{ row }">
          <ElButton link @click="openDept(row)">{{ row.name }}</ElButton>
        </template>
      </ElTableColumn>
      <ElTableColumn prop="rate" label="完成率" min-width="100" />
      <ElTableColumn label="状态" width="90">
        <template #default="{ row }">
          <ElTag v-if="row.behind" type="danger">掉队</ElTag>
          <span v-else>正常</span>
        </template>
      </ElTableColumn>
    </ElTable>
    <ElTable v-else-if="view === 'group'" :data="groups">
      <ElTableColumn label="大组 / 小组" min-width="160">
        <template #default="{ row }">
          <ElButton link @click="openGroup(row)">{{ row.name }}</ElButton>
        </template>
      </ElTableColumn>
      <ElTableColumn prop="rate" label="完成率" min-width="100" />
      <ElTableColumn label="状态" width="90">
        <template #default="{ row }">
          <ElTag v-if="row.behind" type="danger">掉队</ElTag>
          <span v-else>正常</span>
        </template>
      </ElTableColumn>
    </ElTable>
    <ElTable v-else-if="view === 'people'" :data="people">
      <ElTableColumn prop="name" label="员工" min-width="120" />
      <ElTableColumn prop="devRate" label="开发率" min-width="100" />
      <ElTableColumn label="出单" min-width="100">
        <template #default="{ row }">{{ row.noOrder ? '未出单' : '已出单' }}</template>
      </ElTableColumn>
    </ElTable>
    <ElEmpty v-else description="暂无" />
    <div v-if="tiers?.length" class="split">
      <div>
        <h4>开发率分层</h4>
        <LeaderV2ChartPane :option="tierPieOption" :height="200" />
        <ElTable :data="tiers" size="small" class="tier-table">
          <ElTableColumn prop="band" label="分层" min-width="140" />
          <ElTableColumn prop="count" label="人数" min-width="80" />
          <ElTableColumn prop="ratio" label="占比" min-width="80" />
        </ElTable>
      </div>
      <div class="no-order">
        <h4>未出单</h4>
        <p v-if="noOrderCount !== null">{{ noOrderCount }} 人，持有资源 {{ noOrderResource }} 条</p>
        <ElEmpty v-else description="暂无" />
      </div>
    </div>
  </BoardCard>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import type { EChartsOption } from '@/utils/echarts'
  import type { OrgDept, OrgGroup, PersonRow, TierRow } from '@/types/leader-dashboard-v2'
  import { parsePercentText } from '../utils/parse-metric'
  import BoardCard from './BoardCard.vue'
  import LeaderV2ChartPane from './LeaderV2ChartPane.vue'

  defineOptions({ name: 'LeaderBoardV2Org' })

  const props = defineProps<{
    depts: OrgDept[] | null
    singleDept: boolean
    tiers: TierRow[] | null
    noOrderCount: number | null
    noOrderResource: number | null
  }>()

  const view = ref<'dept' | 'group' | 'people'>('dept')
  const groups = ref<OrgGroup[]>([])
  const people = ref<PersonRow[]>([])

  const startAtGroup = computed(() => props.singleDept && (props.depts?.length || 0) === 1)

  const deptBarOption = computed<EChartsOption>(() => {
    const list = props.depts ?? []
    return {
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: 8, right: 16, bottom: 8, top: 8, containLabel: true },
      xAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}%' } },
      yAxis: { type: 'category', data: list.map((d) => d.name) },
      series: [
        {
          type: 'bar',
          barMaxWidth: 16,
          data: list.map((d) => ({
            value: parsePercentText(d.rate),
            itemStyle: { color: d.behind ? '#f56c6c' : '#409eff' }
          }))
        }
      ]
    }
  })

  const tierPieOption = computed<EChartsOption>(() => {
    const list = props.tiers ?? []
    return {
      tooltip: { trigger: 'item', formatter: '{b}: {c}人 ({d}%)' },
      series: [
        {
          type: 'pie',
          radius: ['40%', '68%'],
          data: list.map((t) => ({ name: t.band, value: t.count }))
        }
      ]
    }
  })

  watch(
    () => props.depts,
    () => {
      people.value = []
      if (startAtGroup.value && props.depts?.[0]) {
        groups.value = props.depts[0].groups
        view.value = 'group'
        return
      }
      groups.value = []
      view.value = props.depts?.length ? 'dept' : 'dept'
    },
    { immediate: true }
  )

  function openDept(row: OrgDept) {
    groups.value = row.groups
    view.value = 'group'
  }

  function openGroup(row: OrgGroup) {
    people.value = row.people
    view.value = 'people'
  }

  function back() {
    if (view.value === 'people') {
      view.value = 'group'
      return
    }
    if (!startAtGroup.value) view.value = 'dept'
  }
</script>

<style scoped lang="scss">
  h4 {
    margin: 0 0 8px;
    font-size: 13px;
    font-weight: 600;
  }

  .split {
    display: grid;
    grid-template-columns: minmax(0, 1.4fr) minmax(0, 0.8fr);
    gap: 16px;
    margin-top: 16px;
  }

  .tier-table {
    margin-top: 8px;
  }

  .no-order p {
    margin: 0;
    font-size: 14px;
  }

  @media (max-width: 1200px) {
    .split {
      grid-template-columns: 1fr;
    }
  }
</style>
