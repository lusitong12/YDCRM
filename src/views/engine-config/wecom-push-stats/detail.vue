<template>
  <!-- 引擎配置-推码统计明细 -->
  <div class="crm-list-page">
    <ElCard shadow="never" class="breadcrumb-card">
      <div class="breadcrumb-content">
        <ElButton text @click="handleBack">
          <ElIcon><ArrowLeft /></ElIcon>
          返回推码统计
        </ElButton>
        <span class="divider">|</span>
        <span class="page-info">推码任务明细（批次 #{{ batchId }}）</span>
      </div>
    </ElCard>

    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="140px">
        <ElFormItem label="产品线客户号">
          <ElInput
            v-model="filterForm.customerNo"
            clearable
            placeholder="模糊搜索"
            style="width: 160px"
          />
        </ElFormItem>
        <ElFormItem label="接收人CRMID">
          <ElInput
            v-model="filterForm.receiverCrmId"
            clearable
            placeholder="模糊搜索"
            style="width: 160px"
          />
        </ElFormItem>
        <ElFormItem label="接收人企微账号ID">
          <ElInput
            v-model="filterForm.receiverWecomId"
            clearable
            placeholder="模糊搜索"
            style="width: 160px"
          />
        </ElFormItem>
        <ElFormItem label="原员工企微账号ID">
          <ElInput
            v-model="filterForm.senderWecomId"
            clearable
            placeholder="模糊搜索"
            style="width: 160px"
          />
        </ElFormItem>
        <ElFormItem label="发送状态">
          <ElSelect
            v-model="filterForm.sendStatus"
            clearable
            placeholder="全部"
            style="width: 140px"
          >
            <ElOption
              v-for="(label, value) in SEND_STATUS_LABEL"
              :key="value"
              :label="label"
              :value="value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label=" ">
          <div class="filter-buttons">
            <ElButton type="primary" :icon="Search" @click="handleSearch">查询</ElButton>
            <ElButton @click="handleReset">重置</ElButton>
          </div>
        </ElFormItem>
      </ElForm>
    </ElCard>

    <ElCard shadow="never" class="table-card">
      <div class="table-container">
        <ElTable v-loading="loading" :data="tableData" height="100%" border>
          <ElTableColumn prop="taskNo" label="任务序号" width="90" fixed />
          <ElTableColumn prop="triggerTime" label="触发时间" width="170" />
          <ElTableColumn prop="customerNo" label="产品线客户号" min-width="130" />
          <ElTableColumn prop="receiverCrmId" label="接收人CRMID" min-width="120" />
          <ElTableColumn prop="senderCorpName" label="原员工企业名称" min-width="130" />
          <ElTableColumn prop="senderCorpId" label="原员工企业ID" min-width="120" />
          <ElTableColumn prop="senderWecomId" label="原员工企微账号ID" min-width="150" />
          <ElTableColumn prop="receiverCorpName" label="接收人企业名称" min-width="130" />
          <ElTableColumn prop="receiverCorpId" label="接收人企业ID" min-width="120" />
          <ElTableColumn prop="receiverWecomId" label="接收人企微账号ID" min-width="150" />
          <ElTableColumn label="发送状态" width="110">
            <template #default="{ row }">{{
              SEND_STATUS_LABEL[row.sendStatus as SendStatus]
            }}</template>
          </ElTableColumn>
          <ElTableColumn label="失败原因" min-width="200" show-overflow-tooltip>
            <template #default="{ row }">
              {{
                row.failReason
                  ? FAIL_REASON_LABEL[row.failReason as keyof typeof FAIL_REASON_LABEL] || '-'
                  : '-'
              }}
            </template>
          </ElTableColumn>
          <ElTableColumn prop="createTime" label="创建时间" width="170" />
          <ElTableColumn prop="sendTime" label="发送时间" width="170">
            <template #default="{ row }">{{ row.sendTime || '-' }}</template>
          </ElTableColumn>
        </ElTable>
      </div>
      <div class="pagination-container">
        <ElPagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadList"
          @current-change="loadList"
        />
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { ArrowLeft, Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { computed, onMounted, reactive, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { fetchPushBatchDetail } from '@/api/wecom-push'
  import {
    FAIL_REASON_LABEL,
    SEND_STATUS_LABEL,
    type PushTaskDetail,
    type SendStatus
  } from '@/types/wecom-push'

  defineOptions({ name: 'EngineConfigWecomPushStatsDetail' })

  const route = useRoute()
  const router = useRouter()
  const loading = ref(false)
  const tableData = ref<PushTaskDetail[]>([])
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({
    customerNo: '',
    receiverCrmId: '',
    receiverWecomId: '',
    senderWecomId: '',
    sendStatus: ''
  })

  const batchId = computed(() => Number(route.params.id || route.params.batchId || 0))

  async function loadList() {
    if (!batchId.value) {
      ElMessage.error('批次 ID 无效')
      return
    }
    loading.value = true
    try {
      const res = await fetchPushBatchDetail(batchId.value, {
        page: pagination.page,
        pageSize: pagination.pageSize,
        customerNo: filterForm.customerNo || undefined,
        receiverCrmId: filterForm.receiverCrmId || undefined,
        receiverWecomId: filterForm.receiverWecomId || undefined,
        senderWecomId: filterForm.senderWecomId || undefined,
        sendStatus: filterForm.sendStatus || undefined
      })
      tableData.value = res.data.list
      pagination.total = res.data.total
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败')
    } finally {
      loading.value = false
    }
  }

  function handleSearch() {
    pagination.page = 1
    loadList()
  }

  function handleReset() {
    filterForm.customerNo = ''
    filterForm.receiverCrmId = ''
    filterForm.receiverWecomId = ''
    filterForm.senderWecomId = ''
    filterForm.sendStatus = ''
    handleSearch()
  }

  function handleBack() {
    router.push('/engine-config/wecom-push-stats')
  }

  watch(batchId, () => {
    pagination.page = 1
    loadList()
  })

  onMounted(() => {
    loadList()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .breadcrumb-card {
    flex-shrink: 0;
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 0 20px;
      height: 60px;
      display: flex;
      align-items: center;
    }

    .breadcrumb-content {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;

      .divider {
        color: #dcdfe6;
        font-size: 14px;
      }

      .page-info {
        font-size: 14px;
        color: #303133;
        font-weight: 500;
      }
    }
  }
</style>
