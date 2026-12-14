<!-- 渠道 Day6、删除率与班次过程，下钻管辖内小组 -->
<template>
  <BoardCard title="渠道与班次过程">
    <template v-if="drillTitle" #extra>
      <ElButton link @click="clearDrill">返回</ElButton>
    </template>
    <template v-if="drillTeams">
      <p class="drill-title">{{ drillTitle }} · 管辖内承接小组</p>
      <ElTable v-if="drillTeams.length" :data="drillTeams">
        <ElTableColumn prop="name" label="小组" min-width="140" />
        <ElTableColumn prop="primary" label="过程" min-width="100" />
        <ElTableColumn prop="secondary" label="对照" min-width="100" />
      </ElTable>
      <ElEmpty v-else description="暂无" />
    </template>
    <template v-else>
      <div v-if="channels?.length || classes?.length" class="chart-row">
        <LeaderV2ChartPane v-if="channels?.length" :option="channelOption" :height="220" />
        <LeaderV2ChartPane v-if="classes?.length" :option="classOption" :height="220" />
      </div>
      <h4>渠道</h4>
      <ElTable v-if="channels?.length" :data="channels">
        <ElTableColumn label="渠道" min-width="140">
          <template #default="{ row }">
            <ElButton link @click="openChannel(row)">{{ row.name }}</ElButton>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="day6" label="Day6转化" min-width="110" />
        <ElTableColumn label="目标" min-width="90">
          <template #default="{ row }">{{ row.hasTarget ? row.target : '—' }}</template>
        </ElTableColumn>
        <ElTableColumn prop="deleteRate" label="24小时删除" min-width="120" />
        <ElTableColumn label="状态" width="110">
          <template #default="{ row }">
            <ElTag v-if="row.behind" type="danger">掉队</ElTag>
            <span v-else>{{ row.hasTarget ? '正常' : '无目标' }}</span>
          </template>
        </ElTableColumn>
      </ElTable>
      <ElEmpty v-else description="暂无" />
      <h4>班次</h4>
      <ElTable v-if="classes?.length" :data="classes">
        <ElTableColumn label="班次" min-width="160">
          <template #default="{ row }">
            <ElButton link @click="openClass(row)">{{ row.name }}</ElButton>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="attend" label="到课" min-width="90" />
        <ElTableColumn prop="installRate" label="安装软件" min-width="100" />
        <ElTableColumn prop="homework" label="作业" min-width="90" />
      </ElTable>
      <ElEmpty v-else description="暂无" />
    </template>
  </BoardCard>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import type { EChartsOption } from '@/utils/echarts'
  import type { ChannelRow, ClassRow, TeamMetric } from '@/types/leader-dashboard-v2'
  import { parsePercentText } from '../utils/parse-metric'
  import BoardCard from './BoardCard.vue'
  import LeaderV2ChartPane from './LeaderV2ChartPane.vue'

  defineOptions({ name: 'LeaderBoardV2Channel' })

  const props = defineProps<{
    channels: ChannelRow[] | null
    classes: ClassRow[] | null
  }>()

  const drillTitle = ref('')
  const drillTeams = ref<TeamMetric[] | null>(null)

  const channelOption = computed<EChartsOption>(() => {
    const list = props.channels ?? []
    return {
      title: { text: '渠道 Day6 / 删除率', textStyle: { fontSize: 12, fontWeight: 500 } },
      tooltip: { trigger: 'axis' },
      legend: { data: ['Day6转化', '24h删除'], top: 22 },
      grid: { left: 8, right: 8, bottom: 8, top: 52, containLabel: true },
      xAxis: { type: 'category', data: list.map((r) => r.name), axisLabel: { interval: 0, rotate: 12 } },
      yAxis: { type: 'value', axisLabel: { formatter: '{value}%' } },
      series: [
        {
          name: 'Day6转化',
          type: 'bar',
          barMaxWidth: 22,
          data: list.map((r) => parsePercentText(r.day6)),
          itemStyle: { color: '#409eff' }
        },
        {
          name: '24h删除',
          type: 'bar',
          barMaxWidth: 22,
          data: list.map((r) => parsePercentText(r.deleteRate)),
          itemStyle: { color: '#e6a23c' }
        }
      ]
    }
  })

  const classOption = computed<EChartsOption>(() => {
    const list = props.classes ?? []
    return {
      title: { text: '班次过程指标', textStyle: { fontSize: 12, fontWeight: 500 } },
      tooltip: { trigger: 'axis' },
      legend: { data: ['到课', '安装', '作业'], top: 22 },
      grid: { left: 8, right: 8, bottom: 8, top: 52, containLabel: true },
      xAxis: { type: 'category', data: list.map((r) => r.name), axisLabel: { interval: 0, rotate: 12 } },
      yAxis: { type: 'value', axisLabel: { formatter: '{value}%' } },
      series: [
        { name: '到课', type: 'line', smooth: true, data: list.map((r) => parsePercentText(r.attend)) },
        { name: '安装', type: 'line', smooth: true, data: list.map((r) => parsePercentText(r.installRate)) },
        { name: '作业', type: 'line', smooth: true, data: list.map((r) => parsePercentText(r.homework)) }
      ]
    }
  })

  function openChannel(row: ChannelRow) {
    drillTitle.value = row.name
    drillTeams.value = row.teams
  }

  function openClass(row: ClassRow) {
    drillTitle.value = row.name
    drillTeams.value = row.teams
  }

  function clearDrill() {
    drillTitle.value = ''
    drillTeams.value = null
  }
</script>

<style scoped lang="scss">
  .chart-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-bottom: 8px;
  }

  h4 {
    margin: 12px 0 8px;
    font-size: 13px;
    font-weight: 600;
  }

  .drill-title {
    margin: 0 0 8px;
    font-size: 13px;
  }

  @media (max-width: 1100px) {
    .chart-row {
      grid-template-columns: 1fr;
    }
  }
</style>