<template>
  <!-- 客户明细：已加微 / 未加微 / 已删微 / 全部 -->
  <ElCard shadow="never" class="section-card table-card">
    <div class="section-header">
      <div class="header-left">
        <span class="section-title">客户明细</span>
        <ElTooltip content="展示首次下分资源的客户数据，期次结束后数据不再更新" placement="top">
          <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
        </ElTooltip>
      </div>
      <div class="header-right">
        <span class="filter-label">是否冒泡</span>
        <ElSelect v-model="bubbleFilter" clearable placeholder="全部" style="width: 120px">
          <ElOption label="是" value="yes" />
          <ElOption label="否" value="no" />
        </ElSelect>
      </div>
    </div>

    <ElTabs v-model="activeTab">
      <ElTabPane label="已加微" name="added" />
      <ElTabPane label="未加微" name="not_added" />
      <ElTabPane label="已删微" name="deleted" />
      <ElTabPane label="全部" name="all" />
    </ElTabs>

    <div class="table-container">
      <ElTable :data="filteredRows" border stripe height="100%" empty-text="暂无客户数据">
        <ElTableColumn prop="customerName" label="客户姓名" width="100" />
        <ElTableColumn prop="customerNickname" label="客户昵称" width="120" show-overflow-tooltip />
        <ElTableColumn prop="wechatAccount" label="微信账号" min-width="120" show-overflow-tooltip />
        <ElTableColumn v-if="activeTab === 'all'" label="加微状态" width="100">
          <template #default="{ row }">
            {{ WECHAT_STATUS_LABEL[row.wechatStatus as WechatAddStatus] }}
          </template>
        </ElTableColumn>
        <ElTableColumn
          v-if="activeTab === 'added' || activeTab === 'all'"
          label="是否冒泡"
          width="90"
        >
          <template #default="{ row }">{{ row.bubbled ? '是' : '否' }}</template>
        </ElTableColumn>
        <ElTableColumn prop="inboundTime" label="进线时间" width="170" />
        <ElTableColumn v-if="activeTab === 'added'" prop="addTime" label="加微时间" width="170" />
        <ElTableColumn
          v-if="activeTab === 'deleted'"
          prop="deleteTime"
          label="删微时间"
          width="170"
        />
        <ElTableColumn
          v-if="activeTab === 'all'"
          prop="statusUpdateTime"
          label="加微状态更新时间"
          width="170"
        />
        <ElTableColumn
          v-if="activeTab === 'added' || activeTab === 'all'"
          prop="lastBubbleTime"
          label="最近冒泡时间"
          width="170"
        >
          <template #default="{ row }">{{ row.lastBubbleTime || '-' }}</template>
        </ElTableColumn>
      </ElTable>
    </div>
  </ElCard>
</template>

<script setup lang="ts">
  import { QuestionFilled } from '@element-plus/icons-vue'
  import { computed, ref } from 'vue'
  import { WECHAT_STATUS_LABEL } from '@/constants/new-purchase-board'
  import type { CustomerTab, NpbCustomerRow, WechatAddStatus } from '@/types/new-purchase-board'

  defineOptions({ name: 'NpbCustomerDetail' })

  const props = defineProps<{ rows: NpbCustomerRow[] }>()

  const activeTab = ref<CustomerTab>('added')
  const bubbleFilter = ref<'yes' | 'no' | ''>('')

  const filteredRows = computed(() => {
    let list = props.rows
    if (activeTab.value !== 'all') {
      list = list.filter((r) => r.wechatStatus === activeTab.value)
    }
    if (bubbleFilter.value === 'yes') {
      list = list.filter((r) => r.bubbled)
    } else if (bubbleFilter.value === 'no') {
      list = list.filter((r) => !r.bubbled)
    }
    return list
  })
</script>

<style lang="scss" scoped>
  .section-card {
    flex: 1;
    min-height: 320px;
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;
    overflow: hidden;
    display: flex;
    flex-direction: column;

    :deep(.el-card__body) {
      padding: 16px 20px;
      height: 100%;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
  }

  .section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-shrink: 0;
    margin-bottom: 4px;
  }

  .header-left {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .header-right {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .filter-label {
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }

  .section-title {
    font-size: 15px;
    font-weight: 600;
  }

  .tip-icon {
    color: var(--el-text-color-secondary);
    cursor: pointer;
  }

  .table-container {
    flex: 1;
    overflow: hidden;
    min-height: 200px;
  }
</style>
