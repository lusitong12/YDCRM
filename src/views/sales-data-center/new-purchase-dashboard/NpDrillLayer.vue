<template>
  <NpPeakMinuteDrawer v-model="peakOpen" :data="peakData" />
  <NpConvertDrillDrawer
    v-model="convertOpen"
    :title="convertTitle"
    :rows="convertRows"
    @star="(id) => emit('star', id)"
  />
  <NpCoreLockDetailDrawer v-model="lockOpen" :date="lockDate" :rows="lockRows" />
  <NpRankDailyDrawer v-model="rankOpen" :title="rankTitle" :rows="rankRows" />
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import {
    fetchNpPeakMinuteMock,
    listNpConvertCustomersMock,
    listNpCoreLockDetailMock,
    listNpRankDailyMock
  } from '@/mock/new-purchase-drill'
  import type { NpPeakMinutePayload } from '@/types/new-purchase-drill'
  import type { NpWatchLessonRow } from '@/types/new-purchase-wiki-modules'
  import NpConvertDrillDrawer from './drill/NpConvertDrillDrawer.vue'
  import NpCoreLockDetailDrawer from './drill/NpCoreLockDetailDrawer.vue'
  import NpPeakMinuteDrawer from './drill/NpPeakMinuteDrawer.vue'
  import NpRankDailyDrawer from './drill/NpRankDailyDrawer.vue'

  const emit = defineEmits<{ star: [customerId: string] }>()

  const peakOpen = ref(false)
  const peakData = ref<NpPeakMinutePayload | null>(null)

  const convertOpen = ref(false)
  const convertTitle = ref('')
  const convertRows = ref<ReturnType<typeof listNpConvertCustomersMock>>([])

  const lockOpen = ref(false)
  const lockDate = ref('')
  const lockRows = ref<ReturnType<typeof listNpCoreLockDetailMock>>([])

  const rankOpen = ref(false)
  const rankTitle = ref('')
  const rankRows = ref<ReturnType<typeof listNpRankDailyMock>>([])

  function openPeak(row: NpWatchLessonRow) {
    peakData.value = fetchNpPeakMinuteMock(row)
    peakOpen.value = true
  }

  function openConvert(segment: string, stepLabel: string) {
    convertTitle.value = `${segment} · ${stepLabel} 客户明细`
    convertRows.value = listNpConvertCustomersMock(stepLabel, segment)
    convertOpen.value = true
  }

  function openCoreLock(date: string) {
    lockDate.value = date
    lockRows.value = listNpCoreLockDetailMock(date)
    lockOpen.value = true
  }

  function openRankDaily(staffName: string, metricLabel: string) {
    rankTitle.value = `${staffName} · ${metricLabel} · 日业绩`
    rankRows.value = listNpRankDailyMock(staffName, metricLabel)
    rankOpen.value = true
  }

  defineExpose({ openPeak, openConvert, openCoreLock, openRankDaily })
</script>