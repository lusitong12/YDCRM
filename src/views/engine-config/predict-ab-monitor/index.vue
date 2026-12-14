<template>
  <!-- 引擎配置-预测等级AB测监控 -->
  <div class="crm-list-page ab-monitor-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm class="filter-form-content" label-width="70px">
        <ElFormItem label="期次">
          <ElSelect
            v-model="classId"
            filterable
            placeholder="请选择期次"
            style="width: 280px"
            @change="loadDetail"
          >
            <ElOption v-for="c in classOptions" :key="c.id" :label="c.name" :value="c.id" />
          </ElSelect>
        </ElFormItem>
      </ElForm>
    </ElCard>

    <ElCard v-loading="loading" shadow="never" class="overview-card">
      <div class="overview-grid">
        <div class="ov-item">
          <div class="ov-label">实验组客户数</div>
          <div class="ov-value">{{ overview.experimentCustomerCount }}</div>
        </div>
        <div class="ov-item">
          <div class="ov-label">实验组销售数</div>
          <div class="ov-value">{{ overview.experimentSalesCount }}</div>
        </div>
        <div class="ov-item">
          <div class="ov-label">对照组客户数</div>
          <div class="ov-value">{{ overview.controlCustomerCount }}</div>
        </div>
        <div class="ov-item">
          <div class="ov-label">对照组销售数</div>
          <div class="ov-value">{{ overview.controlSalesCount }}</div>
        </div>
        <div class="ov-item">
          <div class="ov-label">实验组转化率</div>
          <div class="ov-value">{{ formatRate(overview.experimentConvertRate) }}</div>
        </div>
        <div class="ov-item">
          <div class="ov-label">对照组转化率</div>
          <div class="ov-value">{{ formatRate(overview.controlConvertRate) }}</div>
        </div>
        <div class="ov-item">
          <div class="ov-label">转化率差值</div>
          <div class="ov-value" :class="diffClass(overview.convertRateDiff)">
            {{ formatDiffRate(overview.convertRateDiff) }}
          </div>
        </div>
      </div>
    </ElCard>

    <ElCard shadow="never" class="chart-card">
      <div class="card-title">等级分布对比（实验组新购 vs 对照组原分级）</div>
      <div class="level-bars">
        <div v-for="item in levelDist" :key="item.level" class="level-row">
          <div class="level-name">{{ item.level }}</div>
          <div class="bars">
            <div class="bar-line">
              <span class="bar-tag exp">实验</span>
              <div class="bar-track">
                <div class="bar-fill exp" :style="{ width: barWidth(item.experimentCount) }" />
              </div>
              <span class="bar-num">{{ item.experimentCount }}</span>
            </div>
            <div class="bar-line">
              <span class="bar-tag ctrl">对照</span>
              <div class="bar-track">
                <div class="bar-fill ctrl" :style="{ width: barWidth(item.controlCount) }" />
              </div>
              <span class="bar-num">{{ item.controlCount }}</span>
            </div>
          </div>
        </div>
      </div>
    </ElCard>

    <ElCard shadow="never" class="table-card metrics-card">
      <div class="card-title">关键指标对比</div>
      <div class="table-container">
        <ElTable :data="metrics" height="100%">
          <ElTableColumn prop="level" label="等级" width="80" />
          <ElTableColumn label="实验组转化率" width="120" align="right">
            <template #default="{ row }">{{ formatRate(row.experimentConvertRate) }}</template>
          </ElTableColumn>
          <ElTableColumn label="对照组转化率" width="120" align="right">
            <template #default="{ row }">{{ formatRate(row.controlConvertRate) }}</template>
          </ElTableColumn>
          <ElTableColumn label="实验组客单价" width="120" align="right">
            <template #default="{ row }">
              {{ formatMoney(row.experimentAvgOrderAmount) }}
            </template>
          </ElTableColumn>
          <ElTableColumn label="对照组客单价" width="120" align="right">
            <template #default="{ row }">
              {{ formatMoney(row.controlAvgOrderAmount) }}
            </template>
          </ElTableColumn>
          <ElTableColumn label="实验组平均转化周期" width="150" align="right">
            <template #default="{ row }">{{ row.experimentAvgCycleDays }} 天</template>
          </ElTableColumn>
          <ElTableColumn label="对照组平均转化周期" width="150" align="right">
            <template #default="{ row }">{{ row.controlAvgCycleDays }} 天</template>
          </ElTableColumn>
          <ElTableColumn label="差值结论" min-width="120">
            <template #default="{ row }">
              <ElTag size="small" :type="betterTagType(row.betterSide)">
                {{ BETTER_SIDE_LABEL[row.betterSide as BetterSide] }}
              </ElTag>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import { computed, onMounted, reactive, ref } from 'vue'
  import { fetchAbClassOptions, fetchAbMonitorDetail } from '@/api/predict-level'
  import {
    BETTER_SIDE_LABEL,
    type AbLevelDistItem,
    type AbMetricRow,
    type AbMonitorOverview,
    type BetterSide,
    type PredictOption
  } from '@/types/predict-level'

  defineOptions({ name: 'PredictAbMonitor' })

  const loading = ref(false)
  const classId = ref<number>()
  const classOptions = ref<PredictOption[]>([])
  const levelDist = ref<AbLevelDistItem[]>([])
  const metrics = ref<AbMetricRow[]>([])
  const overview = reactive<AbMonitorOverview>({
    classId: 0,
    className: '',
    experimentCustomerCount: 0,
    experimentSalesCount: 0,
    controlCustomerCount: 0,
    controlSalesCount: 0,
    experimentConvertRate: 0,
    controlConvertRate: 0,
    convertRateDiff: 0
  })

  const maxDistCount = computed(() => {
    let max = 1
    levelDist.value.forEach((i) => {
      max = Math.max(max, i.experimentCount, i.controlCount)
    })
    return max
  })

  function formatRate(rate: number) {
    return `${(rate * 100).toFixed(1)}%`
  }

  function formatDiffRate(diff: number) {
    const sign = diff > 0 ? '+' : ''
    return `${sign}${(diff * 100).toFixed(1)}%`
  }

  function formatMoney(amount: number) {
    return `¥${amount.toLocaleString()}`
  }

  function diffClass(diff: number) {
    if (diff > 0) return 'is-up'
    if (diff < 0) return 'is-down'
    return 'is-same'
  }

  function betterTagType(side: BetterSide) {
    if (side === 'experiment') return 'success'
    if (side === 'control') return 'warning'
    return 'info'
  }

  function barWidth(count: number) {
    return `${Math.round((count / maxDistCount.value) * 100)}%`
  }

  async function loadDetail() {
    if (!classId.value) return
    loading.value = true
    try {
      const res = await fetchAbMonitorDetail(classId.value)
      Object.assign(overview, res.data.overview)
      levelDist.value = res.data.levelDist
      metrics.value = res.data.metrics
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败')
    } finally {
      loading.value = false
    }
  }

  onMounted(async () => {
    try {
      const res = await fetchAbClassOptions()
      classOptions.value = res.data
      if (res.data.length) {
        classId.value = res.data[0].id
        await loadDetail()
      }
    } catch (error: any) {
      ElMessage.error(error.message || '加载期次失败')
    }
  })
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page.scss';

  .overview-card,
  .chart-card {
    flex-shrink: 0;
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 16px 20px;
    }
  }

  .metrics-card {
    min-height: 280px;
  }

  .overview-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
    gap: 16px;
  }

  .ov-label {
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }

  .ov-value {
    margin-top: 6px;
    font-size: 22px;
    font-weight: 600;
  }

  .is-up {
    color: var(--el-color-success);
  }

  .is-down {
    color: var(--el-color-danger);
  }

  .is-same {
    color: var(--el-text-color-regular);
  }

  .card-title {
    margin-bottom: 14px;
    font-size: 15px;
    font-weight: 600;
  }

  .level-row {
    display: flex;
    gap: 12px;
    margin-bottom: 14px;
    align-items: flex-start;
  }

  .level-name {
    width: 28px;
    font-weight: 600;
    line-height: 28px;
  }

  .bars {
    flex: 1;
  }

  .bar-line {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 6px;
  }

  .bar-tag {
    width: 36px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .bar-track {
    flex: 1;
    height: 10px;
    border-radius: 999px;
    background: var(--el-fill-color);
    overflow: hidden;
  }

  .bar-fill {
    height: 100%;
    border-radius: 999px;
  }

  .bar-fill.exp {
    background: var(--el-color-primary);
  }

  .bar-fill.ctrl {
    background: var(--el-color-warning);
  }

  .bar-num {
    width: 36px;
    text-align: right;
    font-size: 13px;
  }
</style>
