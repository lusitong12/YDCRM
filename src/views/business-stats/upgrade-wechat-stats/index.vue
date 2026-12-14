<template>
  <!-- 业务统计-升级再分配加微数据统计 -->
  <div class="crm-list-page upgrade-wechat-stats-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="110px">
        <ElFormItem label="统计维度">
          <ElSelect v-model="filterForm.dimension" style="width: 160px">
            <ElOption label="按员工" value="employee" />
            <ElOption label="按一级部门" value="level1" />
            <ElOption label="按二级部门" value="level2" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="期次名称">
          <ElSelect v-model="filterForm.className" clearable filterable style="width: 220px">
            <ElOption v-for="c in classOptions" :key="c" :label="c" :value="c" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="分配时间">
          <ElDatePicker
            v-model="filterForm.assignRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            range-separator="至"
            start-placeholder="开始"
            end-placeholder="结束"
            :disabled-date="disableBeyondTwoMonths"
            style="width: 260px"
          />
        </ElFormItem>
        <ElFormItem label="加微截止时间">
          <ElDatePicker
            v-model="filterForm.wechatDeadline"
            type="date"
            value-format="YYYY-MM-DD"
            :disabled-date="disableBeyondTwoMonths"
            style="width: 160px"
          />
        </ElFormItem>
        <ElFormItem label="服务部门">
          <ElSelect v-model="filterForm.deptId" clearable style="width: 220px">
            <ElOption v-for="d in deptOptions" :key="d.id" :label="d.name" :value="d.id" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="员工姓名">
          <ElInput v-model="filterForm.employeeName" clearable placeholder="模糊搜索" style="width: 140px" />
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
      <div class="table-toolbar">
        <span class="update-tip">最近数据更新时间：{{ lastUpdateTime || '-' }}（T+1 跑批）</span>
      </div>
      <div class="table-container">
        <ElTable v-loading="loading" :data="tableData" height="100%" border>
          <ElTableColumn prop="deptName" label="部门" min-width="200" fixed show-overflow-tooltip />
          <ElTableColumn
            v-if="filterForm.dimension === 'employee'"
            prop="employeeName"
            label="员工"
            width="100"
            fixed
          />
          <ElTableColumn prop="resourceCount" label="资源数" width="90" align="right" />
          <ElTableColumn prop="wecomFriendCount" label="企微好友数" width="100" align="right" />
          <ElTableColumn prop="beforeFriendCount" label="分配前好友" width="110" align="right" />
          <ElTableColumn prop="needAddCount" label="需加微数" width="100" align="right" />
          <ElTableColumn prop="afterNewFriendCount" label="分配后新增好友" width="130" align="right" />
          <ElTableColumn prop="afterSuccessAddCount" label="成功加微数" width="110" align="right" />
          <ElTableColumn prop="afterSuccessRate" label="成功加微率" width="110" align="right" />
          <ElTableColumn prop="deleteCount" label="删微数" width="90" align="right" />
          <ElTableColumn prop="deleteRate" label="删微率" width="90" align="right" />
          <ElTableColumn prop="pushReachCount" label="推码触达" width="100" align="right" />
          <ElTableColumn prop="pushSuccessCount" label="推码成功" width="100" align="right" />
          <ElTableColumn prop="pushSuccessRate" label="推码成功率" width="110" align="right" />
          <ElTableColumn prop="push1hRate" label="1h加微率" width="100" align="right" />
          <ElTableColumn prop="push2hRate" label="2h加微率" width="100" align="right" />
          <ElTableColumn prop="pushSameDayRate" label="当日加微率" width="110" align="right" />
          <ElTableColumn prop="push24hRate" label="24h加微率" width="100" align="right" />
          <ElTableColumn prop="manualSuccessCount" label="人工成功数" width="110" align="right" />
          <ElTableColumn prop="manualSuccessRate" label="人工成功率" width="110" align="right" />
          <ElTableColumn prop="neverAddCount" label="从未加微数" width="110" align="right" />
          <ElTableColumn prop="neverAddRate" label="从未加微率" width="110" align="right" />
        </ElTable>
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { Download, Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { onMounted, reactive, ref } from 'vue'
  import {
    fetchBizDeptOptions,
    fetchUpgradeClassOptions,
    fetchUpgradeWechatStats
  } from '@/api/sales-intent'
  import type { UpgradeWechatStatRow } from '@/types/sales-intent'

  defineOptions({ name: 'BusinessStatsUpgradeWechat' })

  const loading = ref(false)
  const tableData = ref<UpgradeWechatStatRow[]>([])
  const classOptions = ref<string[]>([])
  const deptOptions = ref<Array<{ id: string; name: string }>>([])
  const lastUpdateTime = ref('')
  const filterForm = reactive({
    dimension: 'employee',
    className: '',
    assignRange: [] as string[],
    wechatDeadline: '',
    deptId: '',
    employeeName: ''
  })

  function disableBeyondTwoMonths(date: Date) {
    const now = new Date()
    const min = new Date(now)
    min.setMonth(min.getMonth() - 2)
    min.setHours(0, 0, 0, 0)
    const max = new Date(now)
    max.setHours(23, 59, 59, 999)
    return date.getTime() < min.getTime() || date.getTime() > max.getTime()
  }

  function validateDates() {
    const [start, end] = filterForm.assignRange || []
    if (start && end && end < start) {
      ElMessage.warning('分配结束日不能早于开始日')
      return false
    }
    if (filterForm.wechatDeadline && end && filterForm.wechatDeadline < end) {
      ElMessage.warning('加微截止时间不能早于分配结束日')
      return false
    }
    return true
  }

  async function loadList() {
    if (!validateDates()) return
    loading.value = true
    try {
      const res = await fetchUpgradeWechatStats({
        dimension: filterForm.dimension,
        className: filterForm.className || undefined,
        employeeName: filterForm.employeeName || undefined,
        deptId: filterForm.deptId || undefined,
        assignStart: filterForm.assignRange?.[0],
        assignEnd: filterForm.assignRange?.[1],
        wechatDeadline: filterForm.wechatDeadline || undefined
      })
      tableData.value = res.data.list
      lastUpdateTime.value = res.data.lastUpdateTime || ''
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败')
    } finally {
      loading.value = false
    }
  }

  function handleSearch() {
    loadList()
  }

  function handleReset() {
    filterForm.dimension = 'employee'
    filterForm.className = ''
    filterForm.assignRange = []
    filterForm.wechatDeadline = ''
    filterForm.deptId = ''
    filterForm.employeeName = ''
    loadList()
  }

  function handleExport() {
    if (tableData.value.length > 10000) {
      ElMessage.warning('一次最多可导出1万条数据')
      return
    }
    ElMessage.success('导出任务已提交（原型演示）')
  }

  onMounted(async () => {
    const [classRes, deptRes] = await Promise.all([fetchUpgradeClassOptions(), fetchBizDeptOptions()])
    classOptions.value = classRes.data
    deptOptions.value = deptRes.data
    loadList()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .update-tip {
    color: var(--el-text-color-secondary);
    font-size: 13px;
  }
</style>
