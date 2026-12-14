<template>
  <div class="proto-board">
    <div v-for="card in cards" :key="card.key" class="proto-card">
      <div class="proto-head">
        <span class="step">{{ card.step }}</span>
        <span class="title">{{ card.title }}</span>
        <ElButton link type="primary" size="small" @click="$emit('navigate', card.route)">打开页面</ElButton>
      </div>
      <p class="desc">{{ card.desc }}</p>
      <div class="wire" :class="card.layout">
        <div
          v-for="(zone, i) in card.zones"
          :key="i"
          class="zone"
          :style="zoneStyle(zone)"
        >
          {{ zone.label }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import type { SopProtoCard, SopWireZone } from '@/types/intelligent-sop'

  defineProps<{ cards: SopProtoCard[] }>()
  defineEmits<{ navigate: [route: string] }>()

  function zoneStyle(zone: SopWireZone) {
    return {
      gridRow: `${zone.row} / span ${zone.rowSpan ?? 1}`,
      gridColumn: `${zone.col} / span ${zone.colSpan ?? 1}`
    }
  }
</script>

<style lang="scss" scoped>
  .proto-board {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
    margin-top: 12px;
  }

  .proto-card {
    padding: 12px;
    background: var(--el-fill-color-blank);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 8px;
  }

  .proto-head {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-bottom: 4px;

    .step {
      font-size: 12px;
      font-weight: 600;
      color: var(--el-color-primary);
    }

    .title {
      flex: 1;
      font-size: 14px;
      font-weight: 600;
    }
  }

  .desc {
    margin: 0 0 10px;
    font-size: 12px;
    line-height: 1.5;
    color: var(--el-text-color-secondary);
  }

  .wire {
    display: grid;
    gap: 6px;
    min-height: 120px;
    padding: 8px;
    background: var(--el-fill-color-lighter);
    border-radius: 6px;

    &.materials {
      grid-template-columns: 1fr 1.2fr 1fr;
      grid-template-rows: auto auto auto;
    }

    &.scene {
      grid-template-columns: 1fr 1fr 0.9fr;
      grid-template-rows: auto auto;
    }

    &.instance {
      grid-template-columns: 1fr 1fr 1fr;
      grid-template-rows: auto auto;
    }

    &.send {
      grid-template-columns: 1fr 1fr 1.1fr;
      grid-template-rows: auto auto;
    }

    &.report {
      grid-template-columns: 1fr 1fr 1fr;
      grid-template-rows: auto 1fr;
    }
  }

  .zone {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    padding: 6px;
    font-size: 11px;
    line-height: 1.35;
    color: var(--el-text-color-secondary);
    text-align: center;
    background: #fff;
    border: 1px dashed var(--el-border-color);
    border-radius: 4px;
  }

  @media (width <= 1200px) {
    .proto-board {
      grid-template-columns: 1fr;
    }
  }
</style>