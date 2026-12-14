<template>
  <!-- 建期建班-班级详情 -->
  <div class="crm-list-page">
    <ElCard shadow="never" class="breadcrumb-card">
      <div class="breadcrumb-content">
        <ElButton text @click="handleBack">
          <ElIcon><ArrowLeft /></ElIcon>
          返回分班派量
        </ElButton>
        <span class="divider">|</span>
        <span class="page-info">班级详情：{{ detail.classInfo.name || '-' }}</span>
      </div>
    </ElCard>

    <ElCard v-loading="loading" shadow="never" class="table-card detail-card">
      <ElTabs v-model="activeTab">
        <ElTabPane label="班级信息" name="info">
          <ElScrollbar class="tab-scroll">
            <div class="section-title">基础信息</div>
            <ElDescriptions :column="2" border>
              <ElDescriptionsItem label="班级Id">{{
                detail.classInfo.id || '-'
              }}</ElDescriptionsItem>
              <ElDescriptionsItem label="班级名称">{{
                detail.classInfo.name || '-'
              }}</ElDescriptionsItem>
              <ElDescriptionsItem label="所属期次">{{ detail.termName || '-' }}</ElDescriptionsItem>
              <ElDescriptionsItem label="班主任">
                {{ detail.classInfo.teacherLabel || '-' }}
              </ElDescriptionsItem>
              <ElDescriptionsItem label="状态">
                {{ detail.classInfo.status === 'enabled' ? '启用' : '禁用' }}
              </ElDescriptionsItem>
              <ElDescriptionsItem label="创建时间">
                {{ detail.classInfo.createTime || '-' }}
              </ElDescriptionsItem>
            </ElDescriptions>
            <div class="section-title">接量信息</div>
            <ElDescriptions :column="2" border>
              <ElDescriptionsItem label="目标量">{{
                detail.classInfo.targetCount
              }}</ElDescriptionsItem>
              <ElDescriptionsItem label="已接量">
                {{ detail.classInfo.receivedCount }}
              </ElDescriptionsItem>
              <ElDescriptionsItem label="差额">{{ detail.classInfo.gapCount }}</ElDescriptionsItem>
              <ElDescriptionsItem label="接量状态">
                {{ detail.classInfo.intakeStatus || '-' }}
              </ElDescriptionsItem>
            </ElDescriptions>
          </ElScrollbar>
        </ElTabPane>

        <ElTabPane label="班内学员列表" name="students">
          <div class="tab-filter">
            <ElForm :model="studentFilter" class="filter-form-content" label-width="80px">
              <ElFormItem label="客户Id">
                <ElInput
                  v-model="studentFilter.customerId"
                  clearable
                  placeholder="精确匹配"
                  style="width: 180px"
                />
              </ElFormItem>
              <ElFormItem label="客户姓名">
                <ElInput
                  v-model="studentFilter.name"
                  clearable
                  placeholder="模糊搜索"
                  style="width: 180px"
                />
              </ElFormItem>
              <ElFormItem label=" ">
                <div class="filter-buttons">
                  <ElButton type="primary" :icon="Search" @click="applyStudentFilter"
                    >查询</ElButton
                  >
                  <ElButton @click="resetStudentFilter">重置</ElButton>
                </div>
              </ElFormItem>
            </ElForm>
          </div>
          <div class="tab-table">
            <ElTable :data="filteredStudents" height="100%">
              <ElTableColumn prop="customerId" label="客户Id" width="120" />
              <ElTableColumn prop="customerName" label="客户姓名" min-width="120" />
              <ElTableColumn prop="className" label="班级" min-width="120" />
              <ElTableColumn
                prop="teacherLabel"
                label="班主任"
                min-width="180"
                show-overflow-tooltip
              />
              <ElTableColumn prop="deptName" label="部门" min-width="120" />
              <ElTableColumn prop="joinTime" label="进班时间" width="170" />
            </ElTable>
          </div>
        </ElTabPane>

        <ElTabPane label="班内学员购买数据" name="purchases">
          <div class="tab-table full">
            <ElTable :data="detail.purchases" height="100%">
              <ElTableColumn prop="customerId" label="客户Id" width="120" />
              <ElTableColumn prop="customerName" label="客户姓名" min-width="120" />
              <ElTableColumn prop="termName" label="期次" min-width="200" show-overflow-tooltip />
              <ElTableColumn prop="className" label="班级" min-width="120" />
              <ElTableColumn label="订单号" min-width="180" show-overflow-tooltip>
                <template #default="{ row }">{{ (row.orderNos || []).join('、') || '-' }}</template>
              </ElTableColumn>
              <ElTableColumn label="开通时间" min-width="180" show-overflow-tooltip>
                <template #default="{ row }">{{
                  (row.openTimes || []).join('、') || '-'
                }}</template>
              </ElTableColumn>
            </ElTable>
          </div>
        </ElTabPane>

        <ElTabPane label="学员调期转班记录" name="transfers">
          <div class="tab-table full">
            <ElTable :data="detail.transfers" height="100%">
              <ElTableColumn prop="customerId" label="客户Id" width="120" />
              <ElTableColumn prop="customerName" label="客户姓名" min-width="120" />
              <ElTableColumn label="调整前所在期/班" min-width="220" show-overflow-tooltip>
                <template #default="{ row }">
                  {{ row.fromTermName }} / {{ row.fromClassName }}
                </template>
              </ElTableColumn>
              <ElTableColumn label="调整后所在期/班" min-width="220" show-overflow-tooltip>
                <template #default="{ row }">
                  {{ row.toTermName }} / {{ row.toClassName }}
                </template>
              </ElTableColumn>
              <ElTableColumn prop="transferTime" label="调期转班时间" width="170" />
              <ElTableColumn prop="transferType" label="类型" width="100" />
              <ElTableColumn prop="reason" label="原因" min-width="160" show-overflow-tooltip />
            </ElTable>
          </div>
        </ElTabPane>
      </ElTabs>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { ArrowLeft, Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { computed, onMounted, reactive, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { fetchPcClassDetail } from '@/api/period-class'
  import type {
    ClassBrief,
    TermPurchaseItem,
    TermStudentItem,
    TransferLogItem
  } from '@/types/period-class'

  defineOptions({ name: 'PeriodClassClassDetail' })

  const route = useRoute()
  const router = useRouter()
  const loading = ref(false)
  const activeTab = ref('info')
  const studentFilter = reactive({ customerId: '', name: '' })
  const appliedFilter = reactive({ customerId: '', name: '' })

  const detail = reactive({
    classInfo: {} as ClassBrief,
    termName: '',
    termId: 0,
    students: [] as TermStudentItem[],
    purchases: [] as TermPurchaseItem[],
    transfers: [] as TransferLogItem[]
  })

  const classId = computed(() => Number(route.params.classId) || 0)

  const filteredStudents = computed(() => {
    let rows = detail.students
    if (appliedFilter.customerId) {
      rows = rows.filter((s) => s.customerId === appliedFilter.customerId)
    }
    if (appliedFilter.name) {
      rows = rows.filter((s) => s.customerName.includes(appliedFilter.name))
    }
    return rows
  })

  async function loadDetail() {
    if (!classId.value) {
      ElMessage.error('班级 Id 无效')
      return
    }
    loading.value = true
    try {
      const res = await fetchPcClassDetail(classId.value)
      detail.classInfo = res.data.classInfo || ({} as ClassBrief)
      detail.termId = Number(res.data.termId) || 0
      detail.termName = res.data.termName || ''
      detail.students = res.data.students || []
      detail.purchases = res.data.purchases || []
      detail.transfers = res.data.transfers || []
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败')
    } finally {
      loading.value = false
    }
  }

  function applyStudentFilter() {
    appliedFilter.customerId = studentFilter.customerId.trim()
    appliedFilter.name = studentFilter.name.trim()
  }

  function resetStudentFilter() {
    studentFilter.customerId = ''
    studentFilter.name = ''
    applyStudentFilter()
  }

  function handleBack() {
    if (detail.termId) {
      router.push(`/period-class/term/${detail.termId}/assign`)
      return
    }
    router.push('/period-class/term')
  }

  watch(classId, () => loadDetail())

  onMounted(loadDetail)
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

  .detail-card {
    :deep(.el-card__body) {
      overflow: hidden;
    }

    :deep(.el-tabs) {
      height: 100%;
      display: flex;
      flex-direction: column;
    }

    :deep(.el-tabs__content) {
      flex: 1;
      overflow: hidden;
    }

    :deep(.el-tab-pane) {
      height: 100%;
      display: flex;
      flex-direction: column;
    }
  }

  .section-title {
    margin: 16px 0 12px;
    font-size: 14px;
    font-weight: 600;
    color: #303133;

    &:first-child {
      margin-top: 0;
    }
  }

  .tab-scroll {
    flex: 1;
    overflow: hidden;

    :deep(.el-scrollbar__view) {
      padding-bottom: 20px;
    }
  }

  .tab-filter {
    flex-shrink: 0;
    margin-bottom: 12px;

    .filter-form-content {
      display: flex;
      flex-wrap: wrap;
      gap: 12px 16px;
      align-items: center;

      :deep(.el-form-item) {
        margin-bottom: 0;
      }
    }

    .filter-buttons {
      display: flex;
      gap: 12px;
    }
  }

  .tab-table {
    flex: 1;
    overflow: hidden;
    min-height: 240px;

    &.full {
      min-height: 320px;
    }
  }
</style>
