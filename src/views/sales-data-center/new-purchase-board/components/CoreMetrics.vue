<template>
  <!-- 核心指标卡：删微 / 冒泡 / 加微 / 未加微 -->
  <ElCard shadow="never" class="section-card">
    <div class="section-header">
      <span class="section-title">核心指标</span>
      <ElTooltip content="展示首次下分资源的各指标数据，期次结束后指标不再更新" placement="top">
        <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
      </ElTooltip>
    </div>
    <div class="metrics-grid">
      <div v-for="item in metricItems" :key="item.key" class="metric-card">
        <div class="metric-label">
          <span>{{ item.label }}</span>
          <ElTooltip :content="item.tip" placement="top">
            <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
          </ElTooltip>
        </div>
        <div class="metric-value">
          <span class="main">{{ item.main }}</span>
          <span v-if="item.sub" class="sub">{{ item.sub }}</span>
        </div>
      </div>
    </div>
  </ElCard>
</template>

<script setup lang="ts">
  import { QuestionFilled } from '@element-plus/icons-vue'
  import { computed } from 'vue'
  import type { NpbCoreMetrics } from '@/types/new-purchase-board'

  defineOptions({ name: 'NpbCoreMetrics' })

  const props = defineProps<{ data: NpbCoreMetrics }>()

  const metricItems = computed(() => [
    {
      key: 'delete',
      label: '删微量 / 删微率',
      main: `${props.data.deleteCount}`,
      sub: `${props.data.deleteRate.toFixed(1)}%`,
      tip: '删微量：删除企微好友的客户数；删微率 = 删微量 /（实际进线量-未加微量） × 100%'
    },
    {
      key: 'bubble',
      label: '冒泡量 / 冒泡率',
      main: `${props.data.bubbleCount}`,
      sub: `${props.data.bubbleRate.toFixed(1)}%`,
      tip: '冒泡量：主动发送企微消息的客户数（包括群聊和私聊）；冒泡率 = 冒泡量 /（实际进线量-未加微量）× 100%'
    },
    {
      key: 'add',
      label: '加微量 / 加微率',
      main: `${props.data.addCount}`,
      sub: `${props.data.addRate.toFixed(1)}%`,
      tip: '加微量：已加企微好友的客户数（加微后删除不计算）；加微率 = 加微量/实际进线量 × 100%'
    },
    {
      key: 'notAdd',
      label: '未加微量',
      main: `${props.data.notAddCount}`,
      sub: '',
      tip: '未加微量：未加企微好友的客户数'
    }
  ])
</script>

<style lang="scss" scoped>
  .section-card {
    flex-shrink: 0;
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 16px 20px;
    }
  }

  .section-header {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 12px;
  }

  .section-title {
    font-size: 15px;
    font-weight: 600;
  }

  .tip-icon {
    color: var(--el-text-color-secondary);
    cursor: pointer;
    font-size: 14px;
  }

  .metrics-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 12px;
  }

  .metric-card {
    padding: 12px 14px;
    background: var(--el-fill-color-light);
    border-radius: 8px;
  }

  .metric-label {
    display: flex;
    align-items: center;
    gap: 4px;
    font-size: 13px;
    color: var(--el-text-color-secondary);
    margin-bottom: 8px;
  }

  .metric-value {
    display: flex;
    align-items: baseline;
    gap: 10px;

    .main {
      font-size: 22px;
      font-weight: 600;
      line-height: 1.2;
    }

    .sub {
      font-size: 14px;
      color: var(--el-color-primary);
      font-weight: 500;
    }
  }

  @media (max-width: 1100px) {
    .metrics-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
</style>
