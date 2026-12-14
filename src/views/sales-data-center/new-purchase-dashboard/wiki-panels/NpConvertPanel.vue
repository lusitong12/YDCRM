<template>
  <div class="panel">
    <ElRadioGroup v-model="segment" size="small" class="seg-row">
      <ElRadioButton v-for="b in blocks" :key="b.segment" :value="b.segment">
        {{ b.label }}
      </ElRadioButton>
    </ElRadioGroup>
    <div v-if="active" class="convert-body">
      <div class="funnel-wrap">
        <ConvertFunnel
          :steps="active.funnel"
          :guidance="active.guidance"
          @step-click="onStep"
        />
      </div>
      <ElTable
        :data="active.rows"
        border
        stripe
        size="small"
        max-height="260"
        @row-click="onRow"
      >
        <ElTableColumn prop="dept" label="部门" width="100" fixed />
        <ElTableColumn prop="staff" label="员工" width="88" />
        <ElTableColumn prop="inbound" label="进线量" width="88" align="right" />
        <ElTableColumn label="支付链接浏览率" width="128" align="right">
          <template #default="{ row }">{{ row.browseRate }}%</template>
        </ElTableColumn>
        <ElTableColumn label="支付率" width="88" align="right">
          <template #default="{ row }">{{ row.payRate }}%</template>
        </ElTableColumn>
        <ElTableColumn label="开通率" width="88" align="right">
          <template #default="{ row }">{{ row.openRate }}%</template>
        </ElTableColumn>
      </ElTable>
    </div>
    <p class="hint">点击漏斗段或员工行 → 客户明细抽屉，可进行为星空 / 订单</p>
  </div>
</template>

<script setup lang="ts">
  import { computed, inject, ref } from 'vue'
  import type { NpConvertSegment, NpConvertSegmentBlock } from '@/types/new-purchase-wiki-modules'
  import type { FunnelStep } from '@/types/sales-dashboard'
  import ConvertFunnel from '@/views/sales-data-center/personal-dashboard/components/ConvertFunnel.vue'
  import { NP_DASHBOARD_CTX } from '../composables/np-dashboard-context'

  const props = defineProps<{ blocks: NpConvertSegmentBlock[] }>()

  const ctx = inject(NP_DASHBOARD_CTX)
  const segment = ref<NpConvertSegment>('lesson')
  const active = computed(() => props.blocks.find((b) => b.segment === segment.value))

  function drill(stepLabel: string) {
    if (!active.value) return
    ctx?.openConvertDrill({ segment: active.value.label, stepLabel })
  }

  function onStep(step: FunnelStep) {
    drill(step.label)
  }

  function onRow() {
    drill('全款支付')
  }
</script>

<style scoped lang="scss">
  .seg-row {
    margin-bottom: 12px;
  }

  .convert-body {
    display: grid;
    gap: 16px;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
    align-items: stretch;
  }

  .funnel-wrap {
    min-width: 0;
  }

  .hint {
    margin: 8px 0 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  @media (max-width: 1200px) {
    .convert-body {
      grid-template-columns: 1fr;
    }
  }
</style>