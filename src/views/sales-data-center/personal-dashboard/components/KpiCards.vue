<template>
  <ElCard shadow="never" class="section-card">
    <div class="section-title">{{ title }}</div>
    <div class="kpi-grid" :class="dense ? 'dense' : 'hero'" :style="{ '--kpi-cols': items.length }">
      <button
        v-for="item in items"
        :key="item.key"
        type="button"
        class="kpi-item"
        :class="{ warn: item.warn, clickable: Boolean(item.link) }"
        @click="go(item.link)"
      >
        <div class="kpi-label">
          {{ item.label }}
          <ElTooltip v-if="item.tip" :content="item.tip" placement="top">
            <ElIcon class="tip-icon" @click.stop><QuestionFilled /></ElIcon>
          </ElTooltip>
        </div>
        <div class="kpi-value">{{ item.value }}</div>
        <div v-if="item.sub" class="kpi-sub">{{ item.sub }}</div>
      </button>
    </div>
  </ElCard>
</template>

<script setup lang="ts">
  import { QuestionFilled } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { useRouter } from 'vue-router'
  import type { DashboardKpiItem } from '@/types/sales-dashboard'

  withDefaults(defineProps<{ items: DashboardKpiItem[]; title?: string; dense?: boolean }>(), {
    title: '核心概览',
    dense: false
  })
  defineOptions({ name: 'PersonalKpiCards' })

  const router = useRouter()

  const ALLOWED_PATHS = new Set([
    '/business-stats/account-open-follow',
    '/new-workbench/sales',
    '/sales-data-center/new-purchase-board',
    '/business-stats/urge-customer',
    '/business-stats/urge-session',
    '/sales-data-center/kexiang'
  ])

  function go(link?: string) {
    if (!link) return
    const [rawPath, rawQuery = ''] = link.split('?')
    const path = rawPath || ''
    if (!ALLOWED_PATHS.has(path)) {
      ElMessage.warning('无效跳转地址')
      return
    }
    const query: Record<string, string> = {}
    rawQuery.split('&').forEach((pair) => {
      if (!pair) return
      const eq = pair.indexOf('=')
      const rawKey = eq >= 0 ? pair.slice(0, eq) : pair
      const rawVal = eq >= 0 ? pair.slice(eq + 1) : ''
      if (!rawKey) return
      try {
        query[decodeURIComponent(rawKey)] = decodeURIComponent(rawVal)
      } catch {
        query[rawKey] = rawVal
      }
    })
    router.push({ path, query })
  }
</script>

<style scoped lang="scss">
  .section-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 16px 20px;
    }
  }

  .section-title {
    margin-bottom: 12px;
    font-size: 15px;
    font-weight: 600;
  }

  .kpi-grid {
    display: grid;
    gap: 12px;
    grid-template-columns: repeat(var(--kpi-cols, 6), minmax(0, 1fr));

    &.dense {
      gap: 8px;

      .kpi-item {
        padding: 10px 12px;
      }

      .kpi-value {
        font-size: 16px;
      }
    }
  }

  .kpi-item {
    display: block;
    width: 100%;
    padding: 12px 14px;
    border: none;
    border-radius: 10px;
    background: var(--el-fill-color-light);
    text-align: left;
    color: inherit;
    font: inherit;

    &.clickable {
      cursor: pointer;
    }

    &.clickable:hover {
      background: var(--el-color-primary-light-9);
    }

    &.warn {
      background: var(--el-color-warning-light-9);
    }

    &.warn.clickable:hover {
      filter: brightness(0.97);
    }
  }

  .kpi-label {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .tip-icon {
    cursor: help;
  }

  .kpi-value {
    margin-top: 6px;
    font-size: 20px;
    font-weight: 600;
    line-height: 1.2;
    word-break: break-all;
  }

  .kpi-sub {
    margin-top: 4px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  @media (max-width: 1400px) {
    .kpi-grid.hero,
    .kpi-grid.dense {
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    }
  }

  @media (max-width: 900px) {
    .kpi-grid.hero,
    .kpi-grid.dense {
      grid-template-columns: repeat(auto-fit, minmax(148px, 1fr));
    }
  }
</style>
