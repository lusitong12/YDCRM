<template>
  <div class="business-stats-page urge-session-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="100px">
        <ElFormItem label="统计维度">
          <ElSelect v-model="filterForm.dimension" style="width: 220px" @change="handleDimensionChange">
            <ElOption label="按服务销售人员维度统计" value="sales" />
            <ElOption label="按课次维度统计" value="lesson" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="期次名称">
          <ElSelect
            v-model="filterForm.periodName"
            placeholder="请选择"
            filterable
            clearable
            style="width: 220px"
            @change="handlePeriodChange"
          >
            <ElOption v-for="item in periodNameOptions" :key="item" :label="item" :value="item" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="上课日期">
          <ElDatePicker
            v-model="filterForm.classDate"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择日期"
            style="width: 160px"
          />
        </ElFormItem>
        <ElFormItem label="课程名称">
          <ElSelect
            v-model="filterForm.courseName"
            placeholder="请先选择期次"
            clearable
            style="width: 160px"
            :disabled="!filterForm.periodName"
          >
            <ElOption v-for="item in courseOptions" :key="item" :label="item" :value="item" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem v-if="filterForm.dimension === 'sales'" label="服务部门">
          <ElSelect v-model="filterForm.serviceDept" placeholder="全部" clearable style="width: 240px">
            <ElOption v-for="item in deptOptions" :key="item" :label="item" :value="item" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem v-if="filterForm.dimension === 'sales'" label="销售姓名">
          <ElInput v-model="filterForm.salesName" placeholder="模糊搜索" clearable style="width: 140px" />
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
      <div class="table-toolbar">
        <div class="toolbar-actions">
          <ElButton @click="handleExport">导出</ElButton>
        </div>
        <div class="update-tip">
          <div>数据每 10 分钟更新一次</div>
          <div v-if="lastUpdateTime">最近一次更新时间：{{ lastUpdateTime }}</div>
        </div>
      </div>
      <div class="table-container">
        <ElTable v-loading="loading" :data="tableData" height="100%" border stripe>
          <ElTableColumn prop="periodName" label="期次名称" min-width="180" show-overflow-tooltip />
          <ElTableColumn prop="classDate" label="上课日期" width="110" />
          <ElTableColumn prop="lessonStartTime" label="课次开始时间" width="110" />
          <ElTableColumn prop="courseName" label="课程名称" width="100" />
          <ElTableColumn
            v-if="filterForm.dimension === 'sales'"
            prop="serviceDept"
            label="服务部门"
            min-width="220"
            show-overflow-tooltip
          />
          <ElTableColumn
            v-if="filterForm.dimension === 'sales'"
            prop="serviceSales"
            label="服务销售人员"
            width="120"
          />
          <ElTableColumn prop="totalResources" label="总资源数" width="100" align="right" />
          <ElTableColumn prop="totalClicked" label="总点击人数" width="110" align="right" />
          <ElTableColumn prop="totalReserved" label="总预约人数" width="110" align="right" />
          <ElTableColumn prop="notReserved" label="未预约人数" width="110" align="right" />
          <ElTableColumn prop="totalAttended" label="总到课人数" width="110" align="right" />
          <ElTableColumn prop="liveAttended" label="直播到课人数" width="120" align="right" />
          <ElTableColumn prop="replayAttended" label="回放到课人数" width="120" align="right" />
          <ElTableColumn prop="notAttended" label="未到课人数" width="110" align="right" />
          <ElTableColumn label="公众号消息推送" align="center">
            <ElTableColumn prop="mpClickCount" label="点击人数" width="100" align="right" />
          </ElTableColumn>
          <ElTableColumn label="AI外呼（看课邀约）" align="center">
            <ElTableColumn prop="aiCallCount" label="拨打人数" width="100" align="right" />
            <ElTableColumn prop="aiAnswerCount" label="接听人数" width="100" align="right" />
            <ElTableColumn prop="aiReserveCount" label="预约人数" width="100" align="right" />
          </ElTableColumn>
          <ElTableColumn label="手动跟进" align="center">
            <ElTableColumn prop="manualFollowCount" label="跟进人数" width="100" align="right" />
            <ElTableColumn prop="manualReserveCount" label="预约人数" width="100" align="right" />
          </ElTableColumn>
          <ElTableColumn label="APP课程入口" align="center">
            <ElTableColumn prop="appClickCount" label="点击人数" width="100" align="right" />
          </ElTableColumn>
          <ElTableColumn label="PC课程入口" align="center">
            <ElTableColumn prop="pcClickCount" label="点击人数" width="100" align="right" />
          </ElTableColumn>
          <ElTableColumn label="小程序课程入口" align="center">
            <ElTableColumn prop="miniClickCount" label="点击人数" width="100" align="right" />
          </ElTableColumn>
        </ElTable>
      </div>
      <div class="pagination-container">
        <ElPagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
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
  import { computed, onMounted, reactive, ref } from 'vue'
  import { fetchUrgeSessionList } from '@/api/business-stats'
  import type { UrgeSessionItem } from '@/types/business-stats'
  import { courseNameMap, deptOptions, periodNameOptions } from '@/mock/business-stats'

  defineOptions({ name: 'BusinessStatsUrgeSession' })

  const loading = ref(false)
  const tableData = ref<UrgeSessionItem[]>([])
  const lastUpdateTime = ref('')
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })

  const filterForm = reactive({
    dimension: 'sales' as 'lesson' | 'sales',
    periodName: '',
    classDate: '2026-07-20',
    courseName: '',
    serviceDept: '',
    salesName: ''
  })

  const courseOptions = computed(() => {
    if (!filterForm.periodName) return []
    return courseNameMap[filterForm.periodName] || []
  })

  function handlePeriodChange() {
    filterForm.courseName = ''
  }

  function handleDimensionChange() {
    filterForm.serviceDept = ''
    filterForm.salesName = ''
    loadList()
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchUrgeSessionList({
        ...filterForm,
        page: pagination.page,
        pageSize: pagination.pageSize
      })
      tableData.value = res.data.list
      pagination.total = res.data.total
      lastUpdateTime.value = res.data.lastUpdateTime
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
    filterForm.dimension = 'sales'
    filterForm.periodName = ''
    filterForm.classDate = '2026-07-20'
    filterForm.courseName = ''
    filterForm.serviceDept = ''
    filterForm.salesName = ''
    pagination.page = 1
    loadList()
  }

  function handleExport() {
    if (pagination.total > 10000) {
      ElMessage.warning('一次最多可导出1万条数据')
      return
    }
    ElMessage.success('导出任务已提交（原型演示）')
  }

  onMounted(loadList)
</script>

<style lang="scss" scoped>
  @use '../styles/page.scss';
</style>
