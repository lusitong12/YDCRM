<template>
  <!-- 业务提醒：四类人群模板，跳转手动圈选 -->
  <div class="crm-list-page">
    <ElAlert
      type="info"
      :closable="false"
      show-icon
      title="根据看课、暗号、安软件、成单等行为配置跟进；确认人群后可在「手动圈选发送」一键发素材。"
      class="tip"
    />
    <ElCard shadow="never" class="table-card">
      <div class="table-container">
        <ElTable :data="SOP_REMINDER_PRESETS" height="100%">
          <ElTableColumn prop="title" label="提醒场景" width="180" />
          <ElTableColumn prop="desc" label="说明" min-width="280" show-overflow-tooltip />
          <ElTableColumn prop="materialHint" label="建议素材" width="160" show-overflow-tooltip />
          <ElTableColumn label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <ElButton type="primary" link @click="goManual(row.key)">去圈选发送</ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { useRouter } from 'vue-router'
  import { SOP_REMINDER_PRESETS } from '@/types/sop-standard'

  const router = useRouter()

  function goManual(key: string) {
    router.push({
      path: '/new-workbench/sales',
      query: { tab: 'customer-pool', reminder: key }
    })
  }
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .tip {
    margin-bottom: 12px;
  }
</style>