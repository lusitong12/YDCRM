<template>
  <ElCard shadow="never" class="wiki-panel">
    <template #header>
      <div class="hdr-row">
        <span>升级指标表（部门四级 · Wiki 16160945）</span>
        <div class="hdr-actions">
          <ElCheckbox v-model="coreOnly" @change="load">仅核心指标</ElCheckbox>
          <ElButton size="small" @click="load">刷新</ElButton>
        </div>
      </div>
    </template>
    <ElForm :inline="true" class="filter-inline">
      <ElFormItem label="轮次类别">
        <ElSelect v-model="roundType" style="width: 120px" @change="load">
          <ElOption label="全部" value="全部" />
          <ElOption label="三升六" value="三升六" />
          <ElOption label="六升八" value="六升八" />
          <ElOption label="八升十" value="八升十" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="班次状态">
        <ElSelect v-model="classStatus" style="width: 120px" @change="load">
          <ElOption label="全部" value="全部" />
          <ElOption label="理念期" value="理念期" />
          <ElOption label="售卖期" value="售卖期" />
          <ElOption label="已完班" value="已完班" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="阶段视图">
        <ElRadioGroup v-model="stageView">
          <ElRadioButton value="concept">理念期</ElRadioButton>
          <ElRadioButton value="sell">售卖期</ElRadioButton>
        </ElRadioGroup>
      </ElFormItem>
    </ElForm>

    <div class="table-wrap">
      <ElTable v-loading="loading" :data="rows" border stripe max-height="420">
        <ElTableColumn label="基本信息" fixed>
          <ElTableColumn prop="roundType" label="轮次" width="80" fixed />
          <ElTableColumn prop="className" label="班次" width="120" show-overflow-tooltip />
          <ElTableColumn prop="classStatus" label="状态" width="80" />
          <ElTableColumn prop="dept" label="部门" width="96" />
          <ElTableColumn prop="staff" label="员工" width="80" />
          <ElTableColumn prop="currentResource" label="当期资源" width="92" />
          <ElTableColumn prop="stockResource" label="库存资源" width="92" />
        </ElTableColumn>
        <ElTableColumn v-if="showCol('target')" label="业绩目标">
          <ElTableColumn label="目标达成" width="96">
            <template #default="{ row }">
              <span :class="{ warn: row.targetRate < 80 }">{{ row.targetRate }}%</span>
            </template>
          </ElTableColumn>
        </ElTableColumn>
        <ElTableColumn v-if="stageView === 'concept' || !coreOnly" label="理念数据（理念1）">
          <ElTableColumn
            v-if="showCol('concept1AttendRate')"
            label="总到课率"
            width="92"
          >
            <template #default="{ row }">{{ row.concept1AttendRate }}%</template>
          </ElTableColumn>
          <ElTableColumn v-if="showCol('concept1Finish80Rate')" label="80%完课" width="92">
            <template #default="{ row }">{{ row.concept1Finish80Rate }}%</template>
          </ElTableColumn>
          <ElTableColumn label="一次理念" width="92">
            <template #default="{ row }">{{ row.concept1OnceRate }}%</template>
          </ElTableColumn>
          <ElTableColumn label="二次理念" width="92">
            <template #default="{ row }">{{ row.concept1TwiceRate }}%</template>
          </ElTableColumn>
        </ElTableColumn>
        <ElTableColumn v-if="stageView === 'sell' || !coreOnly" label="售卖数据（售卖1）">
          <ElTableColumn v-if="showCol('sell1AttendRate')" label="总到课率" width="92">
            <template #default="{ row }">{{ row.sell1AttendRate || '—' }}%</template>
          </ElTableColumn>
          <ElTableColumn label="报价率" width="80">
            <template #default="{ row }">{{ row.sell1QuoteRate || '—' }}%</template>
          </ElTableColumn>
          <ElTableColumn v-if="showCol('sell1LessonOpenRate')" label="课次开通率" width="108">
            <template #default="{ row }">{{ row.sell1LessonOpenRate || '—' }}%</template>
          </ElTableColumn>
          <ElTableColumn v-if="showCol('sell1DayOpenRate')" label="当天开通率" width="108">
            <template #default="{ row }">{{ row.sell1DayOpenRate || '—' }}%</template>
          </ElTableColumn>
          <ElTableColumn v-if="showCol('sell1NaturalOpenRate')" label="自然日开通率" width="120">
            <template #default="{ row }">{{ row.sell1NaturalOpenRate || '—' }}%</template>
          </ElTableColumn>
          <ElTableColumn v-if="showCol('sell1AfterClassPayRate')" label="课后支付率" width="108">
            <template #default="{ row }">{{ row.sell1AfterClassPayRate || '—' }}%</template>
          </ElTableColumn>
        </ElTableColumn>
      </ElTable>
    </div>
  </ElCard>
</template>

<script setup lang="ts">
  import { onMounted, ref } from 'vue'
  import { fetchUpgradeWikiMetrics } from '@/api/upgrade-wiki-metrics'
  import { UPGRADE_CORE_METRIC_KEYS } from '@/types/upgrade-wiki-metrics'
  import type { UpgradeWikiMetricRow } from '@/types/upgrade-wiki-metrics'

  const loading = ref(false)
  const rows = ref<UpgradeWikiMetricRow[]>([])
  const coreOnly = ref(false)
  const roundType = ref('全部')
  const classStatus = ref('全部')
  const stageView = ref<'concept' | 'sell'>('sell')

  function showCol(key: string) {
    if (!coreOnly.value) return true
    return (UPGRADE_CORE_METRIC_KEYS as readonly string[]).includes(key) || key === 'target'
  }

  async function load() {
    loading.value = true
    try {
      const res = await fetchUpgradeWikiMetrics({
        coreOnly: coreOnly.value,
        roundType: roundType.value,
        classStatus: classStatus.value
      })
      rows.value = res.data
    } finally {
      loading.value = false
    }
  }

  onMounted(load)
</script>

<style scoped lang="scss">
  .wiki-panel {
    border: none !important;
    border-radius: 12px;
  }

  .hdr-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
  }

  .hdr-actions {
    display: flex;
    gap: 12px;
    align-items: center;
  }

  .filter-inline {
    margin-bottom: 8px;
  }

  .warn {
    font-weight: 600;
    color: var(--el-color-danger);
  }
</style>