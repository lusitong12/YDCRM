<template>
  <ElCard shadow="never" class="module-card">
    <template #header>
      <span class="title">A · 班次概览（班状态 · 主/分流 · 资源 · 禁止）</span>
    </template>
    <div class="card-grid">
      <div v-for="row in rows" :key="row.id" class="class-card">
        <div class="card-hdr">
          <span class="class-name">{{ row.className }}</span>
          <ElTag size="small" :type="row.classRole === '主班' ? 'primary' : 'info'">{{ row.classRole }}</ElTag>
          <ElTag size="small" :type="statusType(row.classStatus)">{{ row.classStatus }}</ElTag>
        </div>
        <div class="meta">{{ row.roundType }} · {{ row.sellPeriod }}</div>
        <div class="metrics">
          <span>
            <span class="lbl">总资源</span>
            <span class="val">{{ row.totalResource }}</span>
          </span>
          <span>
            <span class="lbl">当期</span>
            <span class="val">{{ row.currentResource }}</span>
          </span>
          <span>
            <span class="lbl">库存</span>
            <span class="val">{{ row.stockResource }}</span>
          </span>
          <span>
            <span class="lbl">禁止率</span>
            <span class="val" :class="{ warn: row.forbidRate >= 5 }">{{ row.forbidRate }}%</span>
            <span class="sub">（{{ row.forbidCount }}人）</span>
          </span>
        </div>
      </div>
    </div>
  </ElCard>
</template>

<script setup lang="ts">
  import type { UpgradeClassOverviewRow } from '@/types/upgrade-dashboard'
  import type { UpgradeClassStatus } from '@/types/upgrade-wiki-metrics'

  defineProps<{ rows: UpgradeClassOverviewRow[] }>()

  function statusType(s: UpgradeClassStatus) {
    if (s === '售卖期') return 'warning'
    if (s === '已完班') return 'success'
    return 'info'
  }
</script>

<style scoped lang="scss">
  .module-card {
    border: none !important;
    border-radius: 12px;
  }

  .title {
    font-weight: 600;
  }

  .card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 12px;
  }

  .class-card {
    padding: 12px 14px;
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 10px;
  }

  .card-hdr {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
  }

  .class-name {
    font-weight: 600;
    margin-right: 4px;
  }

  .meta {
    margin: 6px 0 10px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .metrics {
    display: flex;
    flex-wrap: wrap;
    gap: 14px;
    font-size: 13px;
  }

  .lbl {
    color: var(--el-text-color-secondary);
    margin-right: 4px;
  }

  .val {
    font-weight: 600;
  }

  .sub {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .warn {
    color: var(--el-color-danger);
  }
</style>