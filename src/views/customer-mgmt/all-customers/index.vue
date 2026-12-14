<template>
  <div class="crm-list-page customer-mgmt-all-customers">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="70px">
        <ElFormItem label="姓名">
          <ElInput
            v-model="filterForm.name"
            clearable
            maxlength="50"
            placeholder="请输入客户姓名"
            style="width: 200px"
            @keyup.enter="handleSearch"
          />
        </ElFormItem>
        <ElFormItem label=" ">
          <div class="filter-buttons">
            <ElButton type="primary" @click="handleSearch">查询</ElButton>
            <ElButton @click="handleReset">重置</ElButton>
          </div>
        </ElFormItem>
      </ElForm>
    </ElCard>

    <ElCard shadow="never" class="table-card">
      <div class="table-container">
        <ElTable v-loading="loading" :data="tableData" height="100%">
          <ElTableColumn prop="name" label="姓名" min-width="120" show-overflow-tooltip />
          <ElTableColumn prop="customerNo" label="客户号" min-width="120" show-overflow-tooltip />
          <ElTableColumn prop="salesName" label="服务销售" min-width="120" show-overflow-tooltip />
          <ElTableColumn prop="deptName" label="部门" min-width="140" show-overflow-tooltip />
          <ElTableColumn label="好友关系" min-width="100">
            <template #default="{ row }">
              <ElTag :type="row.isFriend ? 'success' : 'info'" size="small">
                {{ row.isFriend ? '好友' : '非好友' }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn label="操作" fixed="right" width="140">
            <template #default="{ row }">
              <ElButton link type="primary" @click="goDetail(row)">详情</ElButton>
              <ElButton link type="primary" @click="openAssign(row)">分配</ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
    </ElCard>

    <ManualAssignDialog
      v-model="assignVisible"
      :customer-id="assignCustomerId"
      @success="loadList"
    />
  </div>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import { onMounted, reactive, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { fetchCustomerBriefList } from '@/api/wecom-push'
  import type { CustomerBrief } from '@/types/wecom-push'
  import ManualAssignDialog from './ManualAssignDialog.vue'

  defineOptions({ name: 'CustomerMgmtAllCustomers' })

  const router = useRouter()
  const loading = ref(false)
  const tableData = ref<CustomerBrief[]>([])
  const filterForm = reactive({ name: '' })

  const assignVisible = ref(false)
  const assignCustomerId = ref(0)

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchCustomerBriefList({
        name: filterForm.name.trim() || undefined
      })
      tableData.value = res.data || []
    } catch (error: any) {
      ElMessage.error(error?.message || '加载客户列表失败')
    } finally {
      loading.value = false
    }
  }

  function handleSearch() {
    loadList()
  }

  function handleReset() {
    filterForm.name = ''
    loadList()
  }

  function goDetail(row: CustomerBrief) {
    router.push(`/customer-mgmt/detail/${row.id}`)
  }

  function openAssign(row: CustomerBrief) {
    assignCustomerId.value = row.id
    assignVisible.value = true
  }

  onMounted(() => {
    loadList()
  })
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page.scss';
</style>
