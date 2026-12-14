<template>
  <!-- 教学运营 · 作业规则策略配置 -->
  <div class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="query" class="filter-form-content" label-width="100px">
        <ElFormItem label="策略名称">
          <ElInput v-model="query.name" clearable placeholder="模糊搜索" />
        </ElFormItem>
        <ElFormItem label="课程类型">
          <ElSelect
            v-model="query.courseType"
            clearable
            placeholder="全部"
            @change="onCourseTypeChange"
          >
            <ElOption v-for="item in courseTypeOptions" :key="item" :label="item" :value="item" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="适用期型">
          <ElSelect v-model="query.termType" clearable placeholder="全部">
            <ElOption v-for="item in termTypeOptions" :key="item" :label="item" :value="item" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="状态">
          <ElSelect v-model="query.status" clearable placeholder="全部">
            <ElOption label="已启用" value="enabled" />
            <ElOption label="已停用" value="disabled" />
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
      <div class="table-toolbar">
        <ElButton type="primary" :icon="Plus" @click="goCreate">新增策略</ElButton>
        <ElButton :disabled="!selectedIds.length" @click="onBatchToggle('enabled')">
          批量启用
        </ElButton>
        <ElButton :disabled="!selectedIds.length" @click="onBatchToggle('disabled')">
          批量停用
        </ElButton>
        <ElButton type="danger" plain :disabled="!selectedIds.length" @click="onBatchDelete">
          批量删除
        </ElButton>
        <ElButton @click="loadList">刷新</ElButton>
      </div>
      <div class="table-container">
        <ElTable
          v-loading="loading"
          :data="list"
          height="100%"
          style="width: 100%"
          empty-text="暂无作业策略，点击「新增策略」开始配置"
          @selection-change="onSelectionChange"
        >
          <ElTableColumn type="selection" width="48" />
          <ElTableColumn prop="name" label="策略名称" min-width="220" show-overflow-tooltip />
          <ElTableColumn prop="courseType" label="课程类型" min-width="100" show-overflow-tooltip />
          <ElTableColumn prop="termType" label="适用期型" min-width="100" show-overflow-tooltip />
          <ElTableColumn label="适用部门" min-width="160" show-overflow-tooltip>
            <template #default="{ row }">{{ formatRuleDepts(row) }}</template>
          </ElTableColumn>
          <ElTableColumn label="生效期次范围" min-width="180" show-overflow-tooltip>
            <template #default="{ row }">{{ formatRuleTermScope(row) }}</template>
          </ElTableColumn>
          <ElTableColumn label="课节" min-width="80">
            <template #default="{ row }">{{ formatRuleLessonNo(row.lesson) }}</template>
          </ElTableColumn>
          <ElTableColumn label="作业类型" min-width="160">
            <template #default="{ row }">
              {{
                formatSurveyKindLabel(
                  row.lesson.kind as HomeworkKind,
                  row.lesson.surveyChannel
                )
              }}
            </template>
          </ElTableColumn>
          <ElTableColumn label="发布时机" min-width="200" show-overflow-tooltip>
            <template #default="{ row }">{{ formatRuleTiming(row.lesson) }}</template>
          </ElTableColumn>
          <ElTableColumn label="截止时间" min-width="100">
            <template #default="{ row }">{{ formatRuleDeadline(row.lesson) }}</template>
          </ElTableColumn>
          <ElTableColumn label="状态" min-width="90">
            <template #default="{ row }">
              <ElTag size="small" :type="row.status === 'enabled' ? 'success' : 'info'">
                {{ RULE_STATUS_LABEL[row.status as RuleStatus] }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="updateTime" label="更新时间" min-width="170" />
          <ElTableColumn label="操作" min-width="180" fixed="right">
            <template #default="{ row }">
              <ElButton link type="primary" @click="goEdit(row.id)">编辑</ElButton>
              <ElButton link type="primary" @click="onCopy(row)">复制</ElButton>
              <ElButton link type="primary" @click="goView(row.id)">查看</ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
      <div class="pagination-container">
        <ElPagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          :total="total"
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
  import { Plus, Search } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { onActivated, onMounted, reactive, ref, computed } from 'vue'
  import { useRouter } from 'vue-router'
  import {
    batchDeleteHomeworkRule,
    batchToggleHomeworkRule,
    copyHomeworkRule,
    fetchHomeworkRuleList,
    fetchHomeworkRuleOptions
  } from '@/api/mini-program-ops'
  import {
    HOMEWORK_KIND_LABEL,
    RULE_STATUS_LABEL,
    formatRuleDeadline,
    formatRuleDepts,
    formatRuleLessonNo,
    formatRuleTermScope,
    formatRuleTiming,
    formatSurveyKindLabel,
    type HomeworkKind,
    type HomeworkRule,
    type RuleStatus
  } from '@/types/mini-program-ops'

  defineOptions({ name: 'TeachingOpsHomeworkRule' })

  const router = useRouter()
  const loading = ref(false)
  const list = ref<HomeworkRule[]>([])
  const total = ref(0)
  const selectedIds = ref<number[]>([])
  const courseTypeOptions = ref<string[]>([])
  const termTypesByCourse = ref<Record<string, string[]>>({})

  const query = reactive({
    page: 1,
    pageSize: 10,
    name: '',
    courseType: '',
    termType: '',
    status: '' as RuleStatus | ''
  })

  /** 适用期型筛选项：随课程类型联动，未选课程类型时展示全部期型 */
  const termTypeOptions = computed(() => {
    if (query.courseType) return termTypesByCourse.value[query.courseType] || []
    const all = Object.values(termTypesByCourse.value).flat()
    return Array.from(new Set(all))
  })

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchHomeworkRuleList({ ...query })
      list.value = res.data.list
      total.value = res.data.total
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '加载规则列表失败')
    } finally {
      loading.value = false
    }
  }

  async function loadOptions() {
    try {
      const res = await fetchHomeworkRuleOptions()
      courseTypeOptions.value = res.data.courseTypes
      termTypesByCourse.value = res.data.termTypesByCourse
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '加载规则选项失败')
    }
  }

  /** 切换课程类型：已选适用期型若不属于该课程类型则清空 */
  function onCourseTypeChange() {
    const allowed = termTypeOptions.value
    if (query.termType && !allowed.includes(query.termType)) query.termType = ''
  }

  function handleSearch() {
    query.page = 1
    loadList()
  }

  function handleReset() {
    query.page = 1
    query.name = ''
    query.courseType = ''
    query.termType = ''
    query.status = ''
    loadList()
  }

  function goCreate() {
    router.push('/teaching-ops/homework-rule/form')
  }

  function goEdit(id: number) {
    router.push({ path: '/teaching-ops/homework-rule/form', query: { id: String(id) } })
  }

  function goView(id: number) {
    router.push({
      path: '/teaching-ops/homework-rule/form',
      query: { id: String(id), mode: 'view' }
    })
  }

  function onSelectionChange(rows: HomeworkRule[]) {
    selectedIds.value = rows.map((row) => row.id)
  }

  async function onBatchToggle(status: RuleStatus) {
    if (!selectedIds.value.length) {
      ElMessage.warning('请先选择策略')
      return
    }
    const action = status === 'enabled' ? '启用' : '停用'
    try {
      await ElMessageBox.confirm(
        `确认批量${action}已选 ${selectedIds.value.length} 条策略？`,
        `批量${action}`,
        { type: 'warning' }
      )
      await batchToggleHomeworkRule(selectedIds.value, status)
      ElMessage.success(`已批量${action}`)
      selectedIds.value = []
      loadList()
    } catch (error: unknown) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error instanceof Error ? error.message : '操作失败')
    }
  }

  async function onBatchDelete() {
    if (!selectedIds.value.length) {
      ElMessage.warning('请先选择策略')
      return
    }
    try {
      await ElMessageBox.confirm(
        `删除后不再自动下发，已生成作业保留。确认删除 ${selectedIds.value.length} 条策略？`,
        '批量删除',
        { type: 'warning', confirmButtonText: '确认删除' }
      )
      await batchDeleteHomeworkRule(selectedIds.value)
      ElMessage.success('已批量删除')
      selectedIds.value = []
      loadList()
    } catch (error: unknown) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error instanceof Error ? error.message : '删除失败')
    }
  }

  /** 复制策略：生成已停用副本，直接进入编辑页调整课节与时机 */
  async function onCopy(row: HomeworkRule) {
    try {
      await ElMessageBox.confirm(
        '复制后生成一条「已停用」的新策略，可修改课节与发布时机后再启用。是否继续？',
        '复制策略',
        { type: 'info', confirmButtonText: '确认复制' }
      )
    } catch (error) {
      if (error === 'cancel' || error === 'close') return
      return
    }
    try {
      const res = await copyHomeworkRule(row.id)
      ElMessage.success('已复制策略，请修改后启用')
      router.push({ path: '/teaching-ops/homework-rule/form', query: { id: String(res.data.id) } })
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '复制失败')
    }
  }

  /** KeepAlive 首挂载时 onActivated 也会触发，用标志位避免与 onMounted 重复拉取 */
  let firstActivate = true

  onMounted(async () => {
    await loadOptions()
    loadList()
  })

  // 兜底 + 刷新：首访由 onMounted 拉取，此后每次从表单页返回由 onActivated 重新拉取
  onActivated(() => {
    if (firstActivate) {
      firstActivate = false
      return
    }
    loadList()
  })
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page';
</style>
