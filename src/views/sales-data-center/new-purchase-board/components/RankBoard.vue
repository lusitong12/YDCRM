<template>
  <!-- 排行榜：员工/小组维度 + 删微率升序 Top10 + 冒泡率降序 Top10 -->
  <ElCard shadow="never" class="section-card">
    <div class="section-header">
      <span class="section-title">排行榜</span>
      <ElRadioGroup :model-value="dimension" size="small" @change="onDimensionChange">
        <ElRadioButton value="employee">员工维度</ElRadioButton>
        <ElRadioButton value="team">小组维度</ElRadioButton>
      </ElRadioGroup>
    </div>
    <div class="rank-grid">
      <div class="rank-panel">
        <div class="panel-title">删微率 Top10（升序）</div>
        <div class="panel-meta">
          <span>
            {{ data.deleteRate.unitLabel }}均值
            <ElTooltip :content="data.deleteRate.avgTip" placement="top">
              <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
            </ElTooltip>
            ：{{ data.deleteRate.avg.toFixed(1) }}%
          </span>
          <span>共 {{ data.deleteRate.totalCount }} 名{{ data.deleteRate.unitLabel }}</span>
          <span v-if="data.deleteRate.currentName && data.deleteRate.currentRank">
            当前：{{ data.deleteRate.currentName }}（第 {{ data.deleteRate.currentRank }} 名）
          </span>
        </div>
        <div class="bar-list">
          <div
            v-for="item in data.deleteRate.list"
            :key="item.id"
            class="bar-row"
            :class="{ highlight: item.highlighted }"
          >
            <span class="bar-name">{{ item.rank }}. {{ item.name }}</span>
            <div class="bar-track">
              <div class="bar-fill delete" :style="{ width: `${Math.min(item.value, 100)}%` }" />
            </div>
            <span class="bar-value">{{ item.value.toFixed(1) }}%</span>
          </div>
        </div>
        <ElTable :data="data.deleteRate.list" size="small" max-height="240">
          <ElTableColumn prop="rank" label="排名" width="60" />
          <ElTableColumn label="名称" min-width="100">
            <template #default="{ row }">
              <span :class="{ 'highlight-text': row.highlighted }">
                {{ row.name }}
                <span v-if="row.highlighted">★</span>
              </span>
            </template>
          </ElTableColumn>
          <ElTableColumn label="删微率" width="90">
            <template #default="{ row }">{{ row.value.toFixed(1) }}%</template>
          </ElTableColumn>
          <ElTableColumn label="均值" width="80">
            <template #default="{ row }">{{ row.avg.toFixed(1) }}%</template>
          </ElTableColumn>
          <ElTableColumn label="差值" width="90">
            <template #default="{ row }">
              <span :class="diffClass(row.diff, 'delete')">
                {{ formatDiff(row.diff) }}
              </span>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>

      <div class="rank-panel">
        <div class="panel-title">冒泡率 Top10（降序）</div>
        <div class="panel-meta">
          <span>
            {{ data.bubbleRate.unitLabel }}均值
            <ElTooltip :content="data.bubbleRate.avgTip" placement="top">
              <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
            </ElTooltip>
            ：{{ data.bubbleRate.avg.toFixed(1) }}%
          </span>
          <span>共 {{ data.bubbleRate.totalCount }} 名{{ data.bubbleRate.unitLabel }}</span>
          <span v-if="data.bubbleRate.currentName && data.bubbleRate.currentRank">
            当前：{{ data.bubbleRate.currentName }}（第 {{ data.bubbleRate.currentRank }} 名）
          </span>
        </div>
        <div class="bar-list">
          <div
            v-for="item in data.bubbleRate.list"
            :key="item.id"
            class="bar-row"
            :class="{ highlight: item.highlighted }"
          >
            <span class="bar-name">{{ item.rank }}. {{ item.name }}</span>
            <div class="bar-track">
              <div class="bar-fill bubble" :style="{ width: `${Math.min(item.value, 100)}%` }" />
            </div>
            <span class="bar-value">{{ item.value.toFixed(1) }}%</span>
          </div>
        </div>
        <ElTable :data="data.bubbleRate.list" size="small" max-height="240">
          <ElTableColumn prop="rank" label="排名" width="60" />
          <ElTableColumn label="名称" min-width="100">
            <template #default="{ row }">
              <span :class="{ 'highlight-text': row.highlighted }">
                {{ row.name }}
                <span v-if="row.highlighted">★</span>
              </span>
            </template>
          </ElTableColumn>
          <ElTableColumn label="冒泡率" width="90">
            <template #default="{ row }">{{ row.value.toFixed(1) }}%</template>
          </ElTableColumn>
          <ElTableColumn label="均值" width="80">
            <template #default="{ row }">{{ row.avg.toFixed(1) }}%</template>
          </ElTableColumn>
          <ElTableColumn label="差值" width="90">
            <template #default="{ row }">
              <span :class="diffClass(row.diff, 'bubble')">
                {{ formatDiff(row.diff) }}
              </span>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
    </div>
  </ElCard>
</template>

<script setup lang="ts">
  import { QuestionFilled } from '@element-plus/icons-vue'
  import type { NpbRankBoard, RankDimension } from '@/types/new-purchase-board'

  defineOptions({ name: 'NpbRankBoard' })

  defineProps<{ data: NpbRankBoard; dimension: RankDimension }>()
  const emit = defineEmits<{ 'update:dimension': [value: RankDimension] }>()

  function onDimensionChange(val: string | number | boolean | undefined) {
    if (val === 'employee' || val === 'team') {
      emit('update:dimension', val)
    }
  }

  /** 删微率：均值-值>0 绿（优于均值），冒泡率相反 */
  function diffClass(diff: number, type: 'delete' | 'bubble') {
    if (diff === 0) return ''
    if (type === 'delete') return diff > 0 ? 'diff-good' : 'diff-bad'
    return diff > 0 ? 'diff-bad' : 'diff-good'
  }

  function formatDiff(diff: number) {
    if (diff === 0) return '0.0'
    const abs = Math.abs(diff).toFixed(1)
    return diff > 0 ? `+${abs}` : `-${abs}`
  }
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
    justify-content: space-between;
    margin-bottom: 12px;
  }

  .section-title {
    font-size: 15px;
    font-weight: 600;
  }

  .tip-icon {
    color: var(--el-text-color-secondary);
    cursor: pointer;
    vertical-align: middle;
  }

  .rank-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
  }

  .rank-panel {
    padding: 12px;
    background: var(--el-fill-color-blank);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 8px;
  }

  .panel-title {
    font-size: 14px;
    font-weight: 600;
    margin-bottom: 8px;
  }

  .panel-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
    margin-bottom: 10px;
  }

  .bar-list {
    margin-bottom: 10px;
  }

  .bar-row {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 6px;
    font-size: 12px;

    &.highlight .bar-name {
      color: var(--el-color-primary);
      font-weight: 600;
    }
  }

  .bar-name {
    width: 90px;
    flex-shrink: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .bar-track {
    flex: 1;
    height: 8px;
    background: var(--el-fill-color);
    border-radius: 4px;
    overflow: hidden;
  }

  .bar-fill {
    height: 100%;
    border-radius: 4px;

    &.delete {
      background: var(--el-color-warning);
    }

    &.bubble {
      background: var(--el-color-success);
    }
  }

  .bar-value {
    width: 52px;
    text-align: right;
    flex-shrink: 0;
  }

  .highlight-text {
    color: var(--el-color-primary);
    font-weight: 600;
  }

  .diff-good {
    color: var(--el-color-success);
  }

  .diff-bad {
    color: var(--el-color-danger);
  }

  @media (max-width: 1200px) {
    .rank-grid {
      grid-template-columns: 1fr;
    }
  }
</style>
