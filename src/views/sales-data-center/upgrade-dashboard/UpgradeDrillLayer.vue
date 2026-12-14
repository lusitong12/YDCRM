<template>
  <UpgradeTableDrawer
    v-model="watchOpen"
    :title="watchTitle"
    :columns="watchCols"
    :rows="watchRows"
    show-peak
    show-comments
    @peak="onPeak"
    @comments="onComments"
  />
  <UpgradeTableDrawer
    v-model="customerOpen"
    :title="customerTitle"
    :columns="customerCols"
    :rows="customerRows"
  />
  <UpgradeTableDrawer
    v-model="streakOpen"
    :title="streakTitle"
    :columns="streakCols"
    :rows="streakRows"
  />
  <UpgradeTableDrawer
    v-model="rankOpen"
    :title="rankTitle"
    :columns="rankCols"
    :rows="rankRows"
  />
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import { ref } from 'vue'
  import {
    listUpgradeCustomerDrillMock,
    listUpgradeRankDailyMock,
    listUpgradeStreakDrillMock,
    listUpgradeWatchDrillMock,
    type UpgradeLessonStage
  } from '@/mock/upgrade-drill'
  import type { UpgradeLessonCell } from '@/types/upgrade-dashboard'
  import UpgradeTableDrawer from './drill/UpgradeTableDrawer.vue'

  const STAGE_LABEL: Record<UpgradeLessonStage, string> = {
    grass: '种草',
    concept: '理念期',
    sell: '售卖期'
  }

  const watchOpen = ref(false)
  const watchTitle = ref('')
  const watchRows = ref<Record<string, unknown>[]>([])
  const watchCols = ref<{ prop: string; label: string; width?: number; minWidth?: number }[]>([])

  const customerOpen = ref(false)
  const customerTitle = ref('')
  const customerRows = ref<Record<string, unknown>[]>([])
  const customerCols = ref<{ prop: string; label: string; width?: number; minWidth?: number }[]>([])

  const streakOpen = ref(false)
  const streakTitle = ref('')
  const streakRows = ref<Record<string, unknown>[]>([])

  const rankOpen = ref(false)
  const rankTitle = ref('')
  const rankRows = ref<Record<string, unknown>[]>([])

  const streakCols = [
    { prop: 'customerName', label: '客户', width: 96 },
    { prop: 'streakType', label: '粘性类型', minWidth: 120 },
    { prop: 'streakLessons', label: '连续节数', width: 88 },
    { prop: 'resourceType', label: '资源类型', width: 88 }
  ]

  const rankCols = [
    { prop: 'date', label: '日期', width: 100 },
    { prop: 'orderCount', label: '单数', width: 72 },
    { prop: 'amount', label: '金额', width: 96 },
    { prop: 'productStar', label: '产品星级', width: 96 }
  ]

  function watchColumns(stage: UpgradeLessonStage) {
    const base = [
      { prop: 'customerName', label: '客户', width: 96 },
      { prop: 'staff', label: '跟进人', width: 80 },
      { prop: 'attendMinutes', label: '听课(分)', width: 88 },
      { prop: 'finish80', label: '80%完课', width: 88 },
      { prop: 'peakMinute', label: '峰值时刻', width: 96 },
      { prop: 'commentCount', label: '评论数', width: 80 }
    ]
    if (stage === 'concept') {
      return [
        ...base.slice(0, 4),
        { prop: 'onceConcept', label: '一次理念', width: 96 },
        { prop: 'twiceConcept', label: '二次理念', width: 96 },
        ...base.slice(4)
      ]
    }
    return base
  }

  function customerColumns(stage: UpgradeLessonStage) {
    const base = [
      { prop: 'customerName', label: '客户', width: 96 },
      { prop: 'phoneMask', label: '手机', width: 110 },
      { prop: 'lessonLabel', label: '课次', minWidth: 80 },
      { prop: 'attendStatus', label: '到课状态', width: 96 }
    ]
    if (stage === 'concept') {
      return [
        ...base,
        { prop: 'onceConcept', label: '一次理念', width: 96 },
        { prop: 'twiceConcept', label: '二次理念', width: 96 }
      ]
    }
    if (stage === 'sell') {
      return [
        ...base,
        { prop: 'quoteStatus', label: '报价', width: 88 },
        { prop: 'orderStatus', label: '下单', width: 88 },
        { prop: 'payStatus', label: '支付', width: 88 },
        { prop: 'openStatus', label: '开通', width: 88 }
      ]
    }
    return base
  }

  function openWatch(className: string, cell: UpgradeLessonCell, stage: UpgradeLessonStage) {
    const stageLabel = STAGE_LABEL[stage]
    watchTitle.value = `${className} · ${cell.lessonLabel} · ${stageLabel} · 看课行为（16166490）`
    watchCols.value = watchColumns(stage)
    watchRows.value = listUpgradeWatchDrillMock(className, cell.lessonLabel, stage).map((r) => ({
      ...r,
      finish80: r.finish80 ? '是' : '否'
    })) as Record<string, unknown>[]
    watchOpen.value = true
  }

  function openCustomer(className: string, cell: UpgradeLessonCell, stage: UpgradeLessonStage) {
    const stageLabel = STAGE_LABEL[stage]
    customerTitle.value = `${className} · ${cell.lessonLabel} · ${stageLabel} · 客户明细（16176419）`
    customerCols.value = customerColumns(stage)
    customerRows.value = listUpgradeCustomerDrillMock(
      className,
      cell.lessonLabel,
      stage
    ) as unknown as Record<string, unknown>[]
    customerOpen.value = true
  }

  function openStreak(label: string, resourceType: string) {
    streakTitle.value = `${label} · ${resourceType} · 点击明细（62820556）`
    streakRows.value = listUpgradeStreakDrillMock(label, resourceType) as unknown as Record<string, unknown>[]
    streakOpen.value = true
  }

  function openRankDaily(staffName: string) {
    rankTitle.value = `${staffName} · 周期内日单明细`
    rankRows.value = listUpgradeRankDailyMock(staffName) as unknown as Record<string, unknown>[]
    rankOpen.value = true
  }

  function onPeak() {
    ElMessage.info('分钟峰值趋势（原型占位，对接数仓曲线）')
  }

  function onComments() {
    ElMessage.success('评论导出任务已创建（原型 Mock）')
  }

  defineExpose({ openWatch, openCustomer, openStreak, openRankDaily })
</script>