<template>
  <div class="panel">
    <ElAlert
      type="info"
      :closable="false"
      show-icon
      title="按月视图时可与顶部「按月份统计」联动；重复资源已去重口径（Wiki 62817258）。"
      class="tip"
    />
    <ElTable :data="rows" border stripe size="small" max-height="260">
      <ElTableColumn prop="month" label="月份" width="96" fixed />
      <ElTableColumn prop="term" label="本月班次" width="120" />
      <ElTableColumn prop="totalResource" label="总资源量" width="100" align="right" />
      <ElTableColumn label="综合支付率" width="108" align="right">
        <template #default="{ row }">{{ row.compositePayRate }}%</template>
      </ElTableColumn>
      <ElTableColumn label="新资源支付率" width="116" align="right">
        <template #default="{ row }">{{ row.newResPayRate }}%</template>
      </ElTableColumn>
      <ElTableColumn label="重复资源支付率" width="128" align="right">
        <template #default="{ row }">{{ row.repeatResPayRate }}%</template>
      </ElTableColumn>
      <ElTableColumn label="其他资源支付率" width="128" align="right">
        <template #default="{ row }">{{ row.otherPayRate }}%</template>
      </ElTableColumn>
    </ElTable>
  </div>
</template>

<script setup lang="ts">
  import type { NpMonthlyRepeatDevRow } from '@/types/new-purchase-wiki-modules'

  defineProps<{ rows: NpMonthlyRepeatDevRow[] }>()
</script>

<style scoped lang="scss">
  .tip {
    margin-bottom: 12px;
  }
</style>