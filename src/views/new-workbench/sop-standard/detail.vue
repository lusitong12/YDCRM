<template>
  <!-- 批次明细：每个客户的发送结果和原因 -->
  <div class="crm-list-page">
    <ElCard shadow="never" class="breadcrumb-card">
      <div class="breadcrumb-content">
        <ElButton text :icon="ArrowLeft" @click="goBack">返回</ElButton>
        <ElBreadcrumb separator="/">
          <ElBreadcrumbItem :to="{ path: reportPath }">执行报表</ElBreadcrumbItem>
          <ElBreadcrumbItem>批次明细</ElBreadcrumbItem>
        </ElBreadcrumb>
      </div>
    </ElCard>
    <ElCard v-loading="loading" shadow="never" class="table-card">
      <div v-if="detail" class="summary">
        <span>{{ detail.batch.strategyName }}</span>
        <span>圈选 {{ detail.batch.circled }}</span>
        <span>已发 {{ detail.batch.sent }}</span>
        <span>没发 {{ detail.batch.missed }}</span>
        <span>失败 {{ detail.batch.failed }}</span>
        <span v-if="sentMaterials.length">
          同时发送 {{ sentMaterials.length }} 个（{{ materialKindText(sentMaterials) }}）
        </span>
      </div>
      <div class="table-container">
        <ElTable :data="detail?.list || []" height="100%">
          <ElTableColumn prop="customerName" label="客户" width="100" />
          <ElTableColumn prop="salesName" label="责任销售" width="100" />
          <ElTableColumn prop="wecomAccount" label="企微账号" width="140" />
          <ElTableColumn label="素材" min-width="260">
            <template #default="{ row }">
              <div class="material-tags">
                <ElTag v-for="item in row.materials" :key="item.id" size="small">
                  {{ MATERIAL_KIND_LABEL[item.kind] }} · {{ item.name }}
                </ElTag>
              </div>
            </template>
          </ElTableColumn>
          <ElTableColumn label="结果" width="90">
            <template #default="{ row }">
              <ElTag :type="tagType(row.result)">{{ SEND_RESULT_LABEL[row.result] }}</ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="reason" label="原因" min-width="140" show-overflow-tooltip />
          <ElTableColumn prop="sendTime" label="发送时间" width="160" />
          <template #empty><ElEmpty description="暂无" /></template>
        </ElTable>
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue'
  import { ElMessage } from 'element-plus'
  import { useRoute, useRouter } from 'vue-router'
  import { ArrowLeft } from '@element-plus/icons-vue'
  import { INTELLIGENT_SOP_REPORT } from '@/constants/intelligent-sop-paths'
  import { fetchBatchDetail } from '@/api/sop-standard'
  import {
    MATERIAL_KIND_LABEL,
    SEND_RESULT_LABEL,
    materialKindText,
    type SendResult,
    type SopBatchDetail,
    type SopMaterial
  } from '@/types/sop-standard'

  defineOptions({ name: 'NewWorkbenchSopStandardDetail' })

  const route = useRoute()
  const router = useRouter()
  const reportPath = INTELLIGENT_SOP_REPORT
  const loading = ref(false)
  const detail = ref<SopBatchDetail | null>(null)
  const sentMaterials = computed<SopMaterial[]>(() => detail.value?.list[0]?.materials || [])

  function tagType(result: SendResult) {
    if (result === 'sent') return 'success'
    if (result === 'failed') return 'danger'
    return 'info'
  }

  function goBack() {
    router.push({ path: reportPath })
  }

  onMounted(async () => {
    loading.value = true
    try {
      const res = await fetchBatchDetail(String(route.params.id || ''))
      detail.value = res.data
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '批次不存在')
    } finally {
      loading.value = false
    }
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .breadcrumb-card {
    flex-shrink: 0;
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;
  }

  .breadcrumb-content {
    display: flex;
    gap: 12px;
    align-items: center;
  }

  .summary {
    display: flex;
    flex-shrink: 0;
    gap: 20px;
    margin-bottom: 12px;
    font-size: 14px;
  }

  .material-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
</style>
