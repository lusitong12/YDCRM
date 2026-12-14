<template>
  <!-- 建期建班-期次详情 -->
  <div class="pc-detail-page">
    <ElCard shadow="never" class="breadcrumb-card">
      <div class="breadcrumb-content">
        <ElButton text @click="handleBack">
          <ElIcon><ArrowLeft /></ElIcon>
          返回期次列表
        </ElButton>
        <span class="divider">|</span>
        <span class="page-info">期次详情：{{ detail?.name || '-' }}</span>
      </div>
    </ElCard>

    <ElCard v-loading="loading" shadow="never" class="content-card">
      <ElTabs v-model="activeTab">
        <ElTabPane label="期次信息" name="info">
          <ElDescriptions :column="2" border>
            <ElDescriptionsItem label="期次名称">{{ detail?.name || '-' }}</ElDescriptionsItem>
            <ElDescriptionsItem label="期型">{{ detail?.termTypeName || '-' }}</ElDescriptionsItem>
            <ElDescriptionsItem label="讲师">{{ detail?.teacherLabel || '-' }}</ElDescriptionsItem>
            <ElDescriptionsItem label="总周期"
              >{{ detail?.totalDays ?? '-' }} 天</ElDescriptionsItem
            >
            <ElDescriptionsItem label="开课时间">{{
              detail?.classStart || '-'
            }}</ElDescriptionsItem>
            <ElDescriptionsItem label="结课时间">{{ detail?.classEnd || '-' }}</ElDescriptionsItem>
            <ElDescriptionsItem label="进线时间" :span="2">
              {{ detail?.intakeRange || '-' }}
            </ElDescriptionsItem>
          </ElDescriptions>
          <div class="block-title">课程阶段</div>
          <StageEditor v-model="infoStages" :stage-options="[]" readonly show-time />
        </ElTabPane>

        <ElTabPane label="期内学员列表" name="students">
          <ElForm :model="studentFilter" class="inline-filter" label-width="70px">
            <ElFormItem label="班级">
              <ElSelect
                v-model="studentFilter.classId"
                clearable
                placeholder="全部"
                style="width: 180px"
              >
                <ElOption
                  v-for="c in classOptions"
                  :key="c.id"
                  :label="`${c.name}(${c.id})`"
                  :value="c.id"
                />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="姓名">
              <ElInput
                v-model="studentFilter.name"
                clearable
                placeholder="模糊搜索"
                style="width: 180px"
              />
            </ElFormItem>
            <ElFormItem label=" ">
              <ElButton type="primary" @click="applyStudentFilter">查询</ElButton>
              <ElButton @click="resetStudentFilter">重置</ElButton>
              <ElButton @click="onManualTransfer">手动调期转班</ElButton>
            </ElFormItem>
          </ElForm>
          <ElTable
            :data="filteredStudents"
            max-height="420"
            @selection-change="(rows: TermStudentItem[]) => (selectedStudents = rows)"
          >
            <ElTableColumn type="selection" width="48" />
            <ElTableColumn prop="customerId" label="客户ID" width="120" />
            <ElTableColumn prop="customerName" label="客户姓名" min-width="120" />
            <ElTableColumn prop="className" label="所属班级" min-width="140">
              <template #default="{ row }">{{ row.className }}({{ row.classId }})</template>
            </ElTableColumn>
            <ElTableColumn
              prop="teacherLabel"
              label="班主任"
              min-width="160"
              show-overflow-tooltip
            />
            <ElTableColumn prop="deptName" label="部门" width="120" />
            <ElTableColumn prop="joinTime" label="入期时间" width="180" />
          </ElTable>
        </ElTabPane>

        <ElTabPane label="期内学员购买数据" name="purchases">
          <div class="stats-row">
            <span>总已购买人数：{{ purchaseStats.buyerCount }}</span>
            <span>总转化率：{{ purchaseStats.rateText }}</span>
          </div>
          <ElTable :data="detail?.purchases || []" max-height="420">
            <ElTableColumn prop="customerId" label="客户ID" width="120" />
            <ElTableColumn prop="customerName" label="客户姓名" min-width="120" />
            <ElTableColumn prop="termName" label="所属期次" min-width="180" show-overflow-tooltip />
            <ElTableColumn label="班级" min-width="140">
              <template #default="{ row }">{{ row.className }}({{ row.classId }})</template>
            </ElTableColumn>
            <ElTableColumn label="购买订单号" min-width="180">
              <template #default="{ row }">
                <ElButton
                  v-for="no in row.orderNos"
                  :key="no"
                  link
                  type="primary"
                  @click="onOrderClick(no)"
                >
                  {{ no }}
                </ElButton>
              </template>
            </ElTableColumn>
            <ElTableColumn label="开通时间" min-width="180">
              <template #default="{ row }">{{ (row.openTimes || []).join(' / ') || '-' }}</template>
            </ElTableColumn>
          </ElTable>
        </ElTabPane>

        <ElTabPane label="接量班级列表" name="classes">
          <ElTable :data="detail?.classes || []" max-height="420">
            <ElTableColumn label="班级名称(Id)" min-width="160">
              <template #default="{ row }">{{ row.name }}({{ row.id }})</template>
            </ElTableColumn>
            <ElTableColumn
              prop="teacherLabel"
              label="班主任"
              min-width="160"
              show-overflow-tooltip
            />
            <ElTableColumn prop="targetCount" label="目标量" width="100" align="right" />
            <ElTableColumn prop="receivedCount" label="已接量" width="100" align="right" />
            <ElTableColumn prop="gapCount" label="差额" width="100" align="right" />
            <ElTableColumn prop="intakeStatus" label="接量状态" width="110" />
          </ElTable>
        </ElTabPane>

        <ElTabPane label="学员调期转班记录" name="transfers">
          <ElTable :data="detail?.transfers || []" max-height="420">
            <ElTableColumn prop="customerId" label="客户ID" width="110" />
            <ElTableColumn prop="customerName" label="客户姓名" width="110" />
            <ElTableColumn
              prop="fromTermName"
              label="原期次"
              min-width="150"
              show-overflow-tooltip
            />
            <ElTableColumn
              prop="toTermName"
              label="调入期次"
              min-width="150"
              show-overflow-tooltip
            />
            <ElTableColumn prop="fromClassName" label="原班级" width="110" />
            <ElTableColumn prop="toClassName" label="调入班级" width="110" />
            <ElTableColumn
              prop="fromTeacherLabel"
              label="原班主任"
              min-width="140"
              show-overflow-tooltip
            />
            <ElTableColumn
              prop="toTeacherLabel"
              label="调入班主任"
              min-width="140"
              show-overflow-tooltip
            />
            <ElTableColumn
              prop="currentTermName"
              label="当前期次"
              min-width="150"
              show-overflow-tooltip
            />
            <ElTableColumn prop="currentClassName" label="当前班级" width="110" />
            <ElTableColumn
              prop="currentTeacherLabel"
              label="当前班主任"
              min-width="140"
              show-overflow-tooltip
            />
            <ElTableColumn prop="joinTime" label="入期时间" width="170" />
            <ElTableColumn prop="transferTime" label="调转时间" width="170" />
            <ElTableColumn prop="transferType" label="类型" width="90" />
            <ElTableColumn prop="reason" label="原因" min-width="140" show-overflow-tooltip />
          </ElTable>
        </ElTabPane>
      </ElTabs>
    </ElCard>

    <TransferDialog
      v-model:visible="transferVisible"
      :student-ids="selectedStudents.map((s) => s.id)"
      @success="loadDetail"
    />
  </div>
</template>

<script setup lang="ts">
  import { ArrowLeft } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { computed, onMounted, reactive, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { fetchPcTermDetail } from '@/api/period-class'
  import type {
    ClassBrief,
    StageLine,
    TermItem,
    TermPurchaseItem,
    TermStudentItem,
    TransferLogItem
  } from '@/types/period-class'
  import StageEditor from '@/views/period-class/components/StageEditor.vue'
  import TransferDialog from '@/views/period-class/components/TransferDialog.vue'

  defineOptions({ name: 'PeriodClassTermDetail' })

  interface TermDetailData extends TermItem {
    classes: ClassBrief[]
    students: TermStudentItem[]
    purchases: TermPurchaseItem[]
    transfers: TransferLogItem[]
  }

  const route = useRoute()
  const router = useRouter()
  const loading = ref(false)
  const activeTab = ref('info')
  const detail = ref<TermDetailData | null>(null)
  const infoStages = ref<StageLine[]>([])
  const transferVisible = ref(false)
  const selectedStudents = ref<TermStudentItem[]>([])
  const studentFilter = reactive({ classId: undefined as number | undefined, name: '' })
  const appliedStudentFilter = reactive({ classId: undefined as number | undefined, name: '' })

  const termId = computed(() => Number(route.params.id))

  const classOptions = computed(() => detail.value?.classes || [])

  const filteredStudents = computed(() => {
    let rows = detail.value?.students || []
    if (appliedStudentFilter.classId) {
      rows = rows.filter((s) => s.classId === appliedStudentFilter.classId)
    }
    if (appliedStudentFilter.name.trim()) {
      const kw = appliedStudentFilter.name.trim()
      rows = rows.filter((s) => s.customerName.includes(kw))
    }
    return rows
  })

  const purchaseStats = computed(() => {
    const students = detail.value?.students || []
    const purchases = detail.value?.purchases || []
    const buyerIds = new Set(purchases.map((p) => p.customerId))
    const buyerCount = buyerIds.size
    const total = students.length
    const rateText = total > 0 ? `${((buyerCount / total) * 100).toFixed(1)}%` : '-'
    return { buyerCount, rateText }
  })

  async function loadDetail() {
    if (!termId.value) return
    loading.value = true
    try {
      const res = await fetchPcTermDetail(termId.value)
      detail.value = res.data as TermDetailData
      infoStages.value = (res.data.stages || []).map((s: StageLine) => ({ ...s }))
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败')
    } finally {
      loading.value = false
    }
  }

  function applyStudentFilter() {
    appliedStudentFilter.classId = studentFilter.classId
    appliedStudentFilter.name = studentFilter.name
  }

  function resetStudentFilter() {
    studentFilter.classId = undefined
    studentFilter.name = ''
    appliedStudentFilter.classId = undefined
    appliedStudentFilter.name = ''
  }

  function onManualTransfer() {
    if (!selectedStudents.value.length) {
      ElMessage.warning('请先勾选学员')
      return
    }
    transferVisible.value = true
  }

  function onOrderClick(orderNo: string) {
    ElMessage.info(`订单号：${orderNo}`)
  }

  function handleBack() {
    router.push('/period-class/term')
  }

  watch(termId, () => loadDetail())

  onMounted(loadDetail)
</script>

<style lang="scss" scoped>
  .pc-detail-page {
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: 16px;
    overflow: hidden;
  }

  .breadcrumb-card,
  .content-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;
  }

  .breadcrumb-card {
    flex-shrink: 0;

    :deep(.el-card__body) {
      padding: 0 20px;
      height: 60px;
      display: flex;
      align-items: center;
    }
  }

  .breadcrumb-content {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    height: 60px;

    .divider {
      color: #dcdfe6;
    }

    .page-info {
      font-size: 14px;
      color: #303133;
      font-weight: 500;
    }
  }

  .content-card {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;

    :deep(.el-card__body) {
      height: 100%;
      overflow: auto;
      padding: 16px 20px 20px;
    }
  }

  .block-title {
    margin: 16px 0 8px;
    font-weight: 500;
  }

  .inline-filter {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 12px;
    align-items: center;
    margin-bottom: 12px;

    :deep(.el-form-item) {
      margin-bottom: 0;
    }
  }

  .stats-row {
    display: flex;
    gap: 24px;
    margin-bottom: 12px;
    color: #303133;
  }
</style>
