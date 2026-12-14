<template>
  <div ref="hostRef" class="leader-v2-chart" :style="{ height: `${height}px` }" />
</template>

<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
  import { echarts, type EChartsOption } from '@/utils/echarts'

  const props = defineProps<{
    option: EChartsOption
    height?: number
  }>()

  const height = props.height ?? 220
  const hostRef = ref<HTMLElement>()
  let chart: ReturnType<typeof echarts.init> | null = null
  let resizeObs: ResizeObserver | null = null

  function render() {
    if (!hostRef.value) return
    if (!chart) chart = echarts.init(hostRef.value)
    chart.setOption(props.option, true)
  }

  function onResize() {
    chart?.resize()
  }

  watch(() => props.option, render, { deep: true })

  onMounted(() => {
    render()
    resizeObs = new ResizeObserver(onResize)
    if (hostRef.value) resizeObs.observe(hostRef.value)
    window.addEventListener('resize', onResize)
  })

  onBeforeUnmount(() => {
    resizeObs?.disconnect()
    window.removeEventListener('resize', onResize)
    chart?.dispose()
    chart = null
  })
</script>

<style scoped lang="scss">
  .leader-v2-chart {
    width: 100%;
    min-width: 0;
  }
</style>