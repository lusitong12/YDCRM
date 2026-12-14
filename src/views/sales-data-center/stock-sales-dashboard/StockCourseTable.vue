<template>
  <ElCard shadow="never" class="table-card">
    <template #header>
      <div class="hdr">
        <span>库存过程数据（课程维度 · Wiki 62819681）</span>
        <ElButton size="small" @click="emit('export')">导出</ElButton>
      </div>
    </template>
    <div class="table-wrap">
      <ElTable :data="rows" border stripe height="480" class="wiki-table">
        <ElTableColumn label="课程信息" fixed>
          <ElTableColumn prop="courseStart" label="开课时间" width="150" fixed />
          <ElTableColumn prop="roomId" label="房间号" width="76" />
          <ElTableColumn prop="courseTime" label="时长" width="72" />
          <ElTableColumn prop="selectedResource" label="所选库存量" width="108" />
          <ElTableColumn prop="dept" label="部门" width="100" show-overflow-tooltip />
          <ElTableColumn prop="group" label="业务组" width="108" show-overflow-tooltip />
          <ElTableColumn prop="team" label="小组" width="100" show-overflow-tooltip />
          <ElTableColumn prop="staff" label="业务员" width="88" />
          <ElTableColumn prop="type1Count" label="库存1类" width="88" />
          <ElTableColumn label="1类占比" width="80">
            <template #default="{ row }">{{ row.type1Share }}%</template>
          </ElTableColumn>
          <ElTableColumn prop="type2Count" label="库存2类" width="88" />
          <ElTableColumn label="2类占比" width="80">
            <template #default="{ row }">{{ row.type2Share }}%</template>
          </ElTableColumn>
        </ElTableColumn>
        <ElTableColumn label="拨打信息">
          <ElTableColumn prop="dialUsers" label="外呼人数" width="92" />
          <ElTableColumn label="外呼率" width="80">
            <template #default="{ row }">{{ row.dialUserRate }}%</template>
          </ElTableColumn>
          <ElTableColumn prop="connectUsers" label="接通人数" width="92" />
          <ElTableColumn label="接通率" width="80">
            <template #default="{ row }">{{ row.connectUserRate }}%</template>
          </ElTableColumn>
        </ElTableColumn>
        <ElTableColumn label="用户动作">
          <ElTableColumn prop="bubbleToday" label="当日冒泡" width="92" />
          <ElTableColumn label="当日冒泡率" width="100">
            <template #default="{ row }">{{ row.bubbleTodayRate }}%</template>
          </ElTableColumn>
          <ElTableColumn prop="deleteToday" label="当日删微" width="92" />
          <ElTableColumn label="删微率" width="80">
            <template #default="{ row }">{{ row.deleteTodayRate }}%</template>
          </ElTableColumn>
          <ElTableColumn prop="wecomReplyUsersToday" label="当日回复人数" width="112" />
          <ElTableColumn label="回复用户率" width="100">
            <template #default="{ row }">{{ row.wecomReplyUserRateToday }}%</template>
          </ElTableColumn>
        </ElTableColumn>
        <ElTableColumn label="课上数据">
          <ElTableColumn prop="attendCount" label="到课数" width="80" />
          <ElTableColumn label="到课率" width="80">
            <template #default="{ row }">
              <span :class="{ warn: row.attendRate < 58 }">{{ row.attendRate }}%</span>
            </template>
          </ElTableColumn>
          <ElTableColumn label="80%完播" width="88">
            <template #default="{ row }">{{ row.finish80Rate }}%</template>
          </ElTableColumn>
          <ElTableColumn prop="avgListenMin" label="均听课(min)" width="100" />
          <ElTableColumn prop="lessonOrder" label="课上下单" width="88" />
          <ElTableColumn prop="lessonPay" label="课上支付" width="88" />
          <ElTableColumn prop="openToday" label="当日开通" width="88" />
          <ElTableColumn label="当日转化率" width="100">
            <template #default="{ row }">{{ row.convertTodayRate }}%</template>
          </ElTableColumn>
        </ElTableColumn>
      </ElTable>
    </div>
  </ElCard>
</template>

<script setup lang="ts">
  import type { StockCourseRow } from '@/types/stock-sales-dashboard'

  defineProps<{ rows: StockCourseRow[] }>()
  const emit = defineEmits<{ export: [] }>()
</script>

<style scoped lang="scss">
  .table-card {
    border: none !important;
    border-radius: 12px;
  }

  .hdr {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .warn {
    font-weight: 600;
    color: var(--el-color-danger);
  }
</style>