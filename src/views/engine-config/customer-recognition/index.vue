<template>
  <!-- 引擎配置-客户认可日志 -->
  <div class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="90px">
        <ElFormItem label="客户">
          <ElInput
            v-model="filterForm.customer"
            clearable
            placeholder="姓名/手机号"
            style="width: 180px"
          />
        </ElFormItem>
        <ElFormItem label="认可类型">
          <ElSelect v-model="filterForm.recognitionType" clearable style="width: 180px">
            <ElOption
              v-for="(label, key) in RECOGNITION_TYPE_LABEL"
              :key="key"
              :label="label"
              :value="key"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="期次">
          <ElSelect v-model="filterForm.classId" clearable filterable style="width: 200px">
            <ElOption v-for="c in classOptions" :key="c.id" :label="c.name" :value="c.id" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="更新时间">
          <ElDatePicker
            v-model="dateRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 260px"
          />
        </ElFormItem>
        <ElFormItem label="更新类型">
          <ElSelect v-model="filterForm.updateType" clearable style="width: 140px">
            <ElOption
              v-for="(label, key) in UPDATE_TYPE_LABEL"
              :key="key"
              :label="label"
              :value="key"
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
        <ElTable v-loading="loading" :data="tableData" height="100%">
          <ElTableColumn prop="customerName" label="客户姓名" min-width="100" show-overflow-tooltip />
          <ElTableColumn prop="mobile" label="手机" width="120" />
          <ElTableColumn label="更新类型" width="100">
            <template #default="{ row }">
              <ElTag :type="row.updateType === 'ai' ? 'warning' : 'info'" size="small">
                {{ updateTypeLabel(row.updateType) }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn label="认可类型" min-width="140" show-overflow-tooltip>
            <template #default="{ row }">
              {{ recognitionTypeLabel(row.recognitionType) }}
            </template>
          </ElTableColumn>
          <ElTableColumn label="认可状态" width="100">
            <template #default="{ row }">
              <ElTag
                :type="row.recognitionStatus === 'recognized' ? 'success' : 'info'"
                size="small"
              >
                {{ recognitionStatusLabel(row.recognitionStatus) }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="className" label="期次" min-width="160" show-overflow-tooltip />
          <ElTableColumn prop="updateTime" label="更新时间" width="170" />
          <ElTableColumn prop="remark" label="备注" min-width="200" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row.remark || '-' }}
            </template>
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
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { onMounted, reactive, ref } from 'vue'
  import {
    fetchCustomerRecognitionClassOptions,
    fetchCustomerRecognitionList
  } from '@/api/customer-recognition'
  import {
    RECOGNITION_STATUS_LABEL,
    RECOGNITION_TYPE_LABEL,
    UPDATE_TYPE_LABEL,
    type CustomerRecognitionItem,
    type RecognitionStatus,
    type RecognitionType,
    type RecognitionUpdateType
  } from '@/types/customer-recognition'

  defineOptions({ name: 'EngineConfigCustomerRecognition' })

  const loading = ref(false)
  const tableData = ref<CustomerRecognitionItem[]>([])
  const classOptions = ref<Array<{ id: number; name: string }>>([])
  const dateRange = ref<[string, string] | null>(null)
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({
    customer: '',
    recognitionType: '' as RecognitionType | '',
    classId: undefined as number | undefined,
    updateType: '' as RecognitionUpdateType | ''
  })

  function updateTypeLabel(type: RecognitionUpdateType) {
    return UPDATE_TYPE_LABEL[type]
  }

  function recognitionTypeLabel(type: RecognitionType) {
    return RECOGNITION_TYPE_LABEL[type]
  }

  function recognitionStatusLabel(status: RecognitionStatus) {
    return RECOGNITION_STATUS_LABEL[status]
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchCustomerRecognitionList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        customer: filterForm.customer || undefined,
        recognitionType: filterForm.recognitionType || undefined,
        classId: filterForm.classId,
        updateType: filterForm.updateType || undefined,
        updateTimeStart: dateRange.value?.[0],
        updateTimeEnd: dateRange.value?.[1]
      })
      tableData.value = res.data.list
      pagination.total = res.data.total
    } catch (error: any) {
      ElMessage.error(error?.message || '加载失败')
    } finally {
      loading.value = false
    }
  }

  function handleSearch() {
    pagination.page = 1
    loadList()
  }

  function handleReset() {
    filterForm.customer = ''
    filterForm.recognitionType = ''
    filterForm.classId = undefined
    filterForm.updateType = ''
    dateRange.value = null
    handleSearch()
  }

  onMounted(async () => {
    try {
      const res = await fetchCustomerRecognitionClassOptions()
      classOptions.value = res.data
    } catch (error: any) {
      ElMessage.error(error?.message || '期次选项加载失败')
    }
    loadList()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';
</style>
