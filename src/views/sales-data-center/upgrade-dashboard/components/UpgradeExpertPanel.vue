<template>
  <ElCollapse v-model="expanded">
    <ElCollapseItem name="expert">
      <template #title>
        <span class="collapse-title">P2 · 专家宽表（Wiki 16160945 全列）</span>
      </template>
      <div class="expert-actions">
        <ElRadioGroup v-model="stageView" size="small">
          <ElRadioButton value="concept">理念期列</ElRadioButton>
          <ElRadioButton value="sell">售卖期列</ElRadioButton>
        </ElRadioGroup>
        <ElButton size="small" @click="onExport">导出 Excel</ElButton>
      </div>
      <div class="table-wrap">
        <ElTable :data="rows" border stripe max-height="420" size="small">
          <ElTableColumn label="基本信息" fixed>
            <ElTableColumn prop="roundType" label="轮次" width="80" fixed />
            <ElTableColumn prop="className" label="班次" width="120" show-overflow-tooltip />
            <ElTableColumn prop="classStatus" label="状态" width="80" />
            <ElTableColumn prop="dept" label="部门" width="96" />
            <ElTableColumn prop="staff" label="员工" width="80" />
            <ElTableColumn prop="currentResource" label="当期资源" width="92" />
            <ElTableColumn prop="stockResource" label="库存资源" width="92" />
          </ElTableColumn>
          <ElTableColumn label="业绩目标">
            <ElTableColumn label="目标达成" width="96">
              <template #default="{ row }">
                <span :class="{ warn: row.targetRate < 80 }">{{ row.targetRate }}%</span>
              </template>
            </ElTableColumn>
          </ElTableColumn>
          <ElTableColumn v-if="stageView === 'concept' || !coreOnly" label="理念（理念1）">
            <ElTableColumn label="总到课率" width="92">
              <template #default="{ row }">{{ row.concept1AttendRate }}%</template>
            </ElTableColumn>
            <ElTableColumn label="80%完课" width="92">
              <template #default="{ row }">{{ row.concept1Finish80Rate }}%</template>
            </ElTableColumn>
            <ElTableColumn label="一次理念" width="92">
              <template #default="{ row }">{{ row.concept1OnceRate }}%</template>
            </ElTableColumn>
            <ElTableColumn label="二次理念" width="92">
              <template #default="{ row }">{{ row.concept1TwiceRate }}%</template>
            </ElTableColumn>
          </ElTableColumn>
          <ElTableColumn v-if="stageView === 'sell' || !coreOnly" label="售卖（售卖1）">
            <ElTableColumn label="总到课率" width="92">
              <template #default="{ row }">{{ row.sell1AttendRate || '—' }}%</template>
            </ElTableColumn>
            <ElTableColumn label="报价率" width="80">
              <template #default="{ row }">{{ row.sell1QuoteRate || '—' }}%</template>
            </ElTableColumn>
            <ElTableColumn label="课次开通率" width="108">
              <template #default="{ row }">{{ row.sell1LessonOpenRate || '—' }}%</template>
            </ElTableColumn>
            <ElTableColumn label="当天开通率" width="108">
              <template #default="{ row }">{{ row.sell1DayOpenRate || '—' }}%</template>
            </ElTableColumn>
            <ElTableColumn label="自然日开通率" width="120">
              <template #default="{ row }">{{ row.sell1NaturalOpenRate || '—' }}%</template>
            </ElTableColumn>
            <ElTableColumn label="课后支付率" width="108">
              <template #default="{ row }">{{ row.sell1AfterClassPayRate || '—' }}%</template>
            </ElTableColumn>
          </ElTableColumn>
        </ElTable>
      </div>
    </ElCollapseItem>
  </ElCollapse>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import { ref } from 'vue'
  import type { UpgradeWikiMetricRow } from '@/types/upgrade-wiki-metrics'

  defineProps<{ rows: UpgradeWikiMetricRow[]; coreOnly: boolean }>()

  const expanded = ref<string[]>([])
  const stageView = ref<'concept' | 'sell'>('sell')

  function onExport() {
    ElMessage.success('专家宽表导出任务已创建（原型 Mock）')
  }
</script>

<style scoped lang="scss">
  .collapse-title {
    font-weight: 600;
  }

  .expert-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 12px;
  }

  .warn {
    color: var(--el-color-danger);
    font-weight: 600;
  }
</style>