<template>
  <!-- 引擎配置-推码统计 -->
  <div class="crm-list-page">
    <WecomPushSubTabs active="stats" />
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="120px">
        <ElFormItem label="任务类型">
          <ElSelect v-model="filterForm.ruleType" clearable placeholder="全部" style="width: 180px">
            <ElOption
              v-for="(label, value) in RULE_TYPE_LABEL"
              :key="value"
              :label="label"
              :value="value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="策略名称">
          <ElInput
            v-model="filterForm.strategyName"
            clearable
            placeholder="模糊搜索"
            style="width: 180px"
          />
        </ElFormItem>
        <ElFormItem label="触发时间">
          <ElDatePicker
            v-model="filterForm.triggerRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            range-separator="至"
            start-placeholder="开始"
            end-placeholder="结束"
            style="width: 260px"
          />
        </ElFormItem>
        <ElFormItem label="客户分配规则">
          <ElInput
            v-model="filterForm.assignRuleName"
            clearable
            placeholder="模糊搜索"
            style="width: 180px"
          />
        </ElFormItem>
        <ElFormItem label=" ">
          <div class="filter-buttons">
            <ElButton type="primary" :icon="Search" @click="handleSearch">查询</ElButton>
            <ElButton @click="handleReset">重置</ElButton>
            <ElButton :icon="Download" @click="handleExport">导出</ElButton>
          </div>
        </ElFormItem>
      </ElForm>
    </ElCard>

    <ElCard shadow="never" class="table-card">
      <div class="table-container">
        <ElTable v-loading="loading" :data="tableData" height="100%" border>
          <ElTableColumn prop="triggerTime" label="触发时间" width="170" fixed />
          <ElTableColumn label="规则类型" width="150" show-overflow-tooltip>
            <template #default="{ row }">{{ RULE_TYPE_LABEL[row.ruleType as RuleType] }}</template>
          </ElTableColumn>
          <ElTableColumn
            prop="strategyName"
            label="策略名称"
            min-width="160"
            show-overflow-tooltip
          />
          <ElTableColumn
            prop="assignRuleName"
            label="客户分配规则名称"
            min-width="160"
            show-overflow-tooltip
          />
          <ElTableColumn prop="pushTotal" label="推送总数" width="100" align="right" />
          <ElTableColumn prop="taskTotal" label="生成任务数" width="110" align="right" />
          <ElTableColumn prop="sentTotal" label="发送条数" width="100" align="right" />
          <ElTableColumn label="进度%" width="100" align="right">
            <template #default="{ row }">{{ pct(row.sentTotal, row.taskTotal) }}</template>
          </ElTableColumn>
          <ElTableColumn label="成功数" width="90" align="right">
            <template #default="{ row }">{{ row.successCount }}</template>
          </ElTableColumn>
          <ElTableColumn label="成功率" width="100" align="right">
            <template #default="{ row }">{{ pct(row.successCount, row.sentTotal) }}</template>
          </ElTableColumn>
          <ElTableColumn label="失败数" width="90" align="right">
            <template #default="{ row }">{{ row.failCount }}</template>
          </ElTableColumn>
          <ElTableColumn label="失败率" width="100" align="right">
            <template #default="{ row }">{{ pct(row.failCount, row.sentTotal) }}</template>
          </ElTableColumn>
          <ElTableColumn label="非好友" width="90" align="right">
            <template #default="{ row }">
              <ElButton
                v-if="row.notFriendCount > 0"
                link
                type="primary"
                @click="openFailDialog(row, 'not_friend')"
              >
                {{ row.notFriendCount }}
              </ElButton>
              <span v-else>0</span>
            </template>
          </ElTableColumn>
          <ElTableColumn label="未登录" width="90" align="right">
            <template #default="{ row }">
              <ElButton
                v-if="row.notLoginCount > 0"
                link
                type="primary"
                @click="openFailDialog(row, 'not_login')"
              >
                {{ row.notLoginCount }}
              </ElButton>
              <span v-else>0</span>
            </template>
          </ElTableColumn>
          <ElTableColumn label="接收人错误" width="110" align="right">
            <template #default="{ row }">
              <ElButton
                v-if="row.receiverErrorCount > 0"
                link
                type="primary"
                @click="openFailDialog(row, 'receiver_id_error')"
              >
                {{ row.receiverErrorCount }}
              </ElButton>
              <span v-else>0</span>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="otherFailCount" label="其他失败" width="100" align="right" />
          <ElTableColumn label="操作" fixed="right" width="90">
            <template #default="{ row }">
              <ElButton link type="primary" @click="goDetail(row)">明细</ElButton>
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

    <ElDialog
      v-model="failDialogVisible"
      :title="failDialogTitle"
      width="860px"
      destroy-on-close
    >
      <ElTable v-loading="failLoading" :data="failRows" max-height="420" border>
        <ElTableColumn prop="taskNo" label="任务序号" width="90" />
        <ElTableColumn prop="customerNo" label="产品线客户号" min-width="120" />
        <ElTableColumn prop="receiverCrmId" label="接收人CRMID" min-width="120" />
        <ElTableColumn prop="senderWecomId" label="原员工企微账号ID" min-width="140" />
        <ElTableColumn prop="receiverWecomId" label="接收人企微账号ID" min-width="140" />
        <ElTableColumn label="失败原因" min-width="200" show-overflow-tooltip>
          <template #default="{ row }">
            {{
              row.failReason
                ? FAIL_REASON_LABEL[row.failReason as keyof typeof FAIL_REASON_LABEL] ||
                  row.failReason
                : '-'
            }}
          </template>
        </ElTableColumn>
      </ElTable>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  import { Download, Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { onMounted, reactive, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { fetchPushBatchList, fetchPushFailDetail } from '@/api/wecom-push'
  import {
    FAIL_REASON_LABEL,
    RULE_TYPE_LABEL,
    type PushBatchStat,
    type PushTaskDetail,
    type RuleType
  } from '@/types/wecom-push'
  import WecomPushSubTabs from '../wecom-push-strategy/WecomPushSubTabs.vue'

  defineOptions({ name: 'EngineConfigWecomPushStats' })

  type FailReasonKey = 'not_friend' | 'not_login' | 'receiver_id_error'

  const router = useRouter()
  const loading = ref(false)
  const failLoading = ref(false)
  const failDialogVisible = ref(false)
  const failDialogTitle = ref('失败明细')
  const tableData = ref<PushBatchStat[]>([])
  const failRows = ref<PushTaskDetail[]>([])
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({
    ruleType: '',
    strategyName: '',
    assignRuleName: '',
    triggerRange: [] as string[]
  })

  function pct(num: number, den: number) {
    if (!den) return '0.00%'
    return `${((num / den) * 100).toFixed(2)}%`
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchPushBatchList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        ruleType: filterForm.ruleType || undefined,
        strategyName: filterForm.strategyName || undefined,
        assignRuleName: filterForm.assignRuleName || undefined,
        startTime: filterForm.triggerRange?.[0],
        endTime: filterForm.triggerRange?.[1]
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
    filterForm.ruleType = ''
    filterForm.strategyName = ''
    filterForm.assignRuleName = ''
    filterForm.triggerRange = []
    handleSearch()
  }

  function handleExport() {
    if (pagination.total > 10000) {
      ElMessage.warning('一次最多可导出1万条数据')
      return
    }
    ElMessage.success('导出成功（示意）')
  }

  function goDetail(row: PushBatchStat) {
    router.push(`/engine-config/wecom-push-stats/detail/${row.id}`)
  }

  async function openFailDialog(row: PushBatchStat, reason: FailReasonKey) {
    const titleMap: Record<FailReasonKey, string> = {
      not_friend: '非好友',
      not_login: '未登录',
      receiver_id_error: '接收人错误'
    }
    failDialogTitle.value = `${titleMap[reason]}明细（批次 #${row.id}）`
    failDialogVisible.value = true
    failLoading.value = true
    failRows.value = []
    try {
      const res = await fetchPushFailDetail(row.id, reason)
      failRows.value = res.data
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败明细失败')
    } finally {
      failLoading.value = false
    }
  }

  onMounted(() => {
    loadList()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';
</style>
