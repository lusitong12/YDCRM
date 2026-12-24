<template>
  <div class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :inline="true" class="filter-form">
        <ElFormItem label="私聊SOP名称">
          <ElInput v-model="filters.name" clearable placeholder="模糊搜索" style="width: 160px" />
        </ElFormItem>
        <ElFormItem label="课程类型">
          <ElSelect
            v-model="filters.courseType"
            clearable
            placeholder="全部"
            style="width: 130px"
            :teleported="true"
          >
            <ElOption v-for="c in courseTypeOptions" :key="c" :label="c" :value="c" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="适用部门">
          <ElSelect
            v-model="filters.deptId"
            clearable
            placeholder="全部"
            style="width: 160px"
            :teleported="true"
          >
            <ElOption v-for="d in deptFilterOptions" :key="d.id" :label="d.label" :value="d.id" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="状态">
          <ElSelect v-model="filters.status" clearable placeholder="全部" style="width: 100px">
            <ElOption label="启用" value="enabled" />
            <ElOption label="禁用" value="disabled" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem>
          <ElButton @click="resetFilters">重置</ElButton>
          <ElButton type="primary" @click="load">查询</ElButton>
        </ElFormItem>
      </ElForm>
    </ElCard>
    <ElCard shadow="never" class="table-card">
      <div class="table-toolbar">
        <ElButton type="primary" @click="goEdit('new')">新建私聊SOP</ElButton>
        <ElButton :disabled="!selectedRows.length" @click="batchSetStatus('enabled')">
          批量启用
        </ElButton>
        <ElButton
          :disabled="!selectedRows.length"
          type="warning"
          plain
          @click="batchSetStatus('disabled')"
        >
          批量禁用
        </ElButton>
      </div>
      <ElTable
        v-loading="loading"
        :data="pagedList"
        height="100%"
        @selection-change="onSelectionChange"
      >
        <ElTableColumn type="selection" width="44" />
        <ElTableColumn label="私聊SOP名称" min-width="160">
          <template #default="{ row }">
            <ElButton link type="primary" class="name-link" @click="goView(row.id)">
              {{ row.name }}
            </ElButton>
          </template>
        </ElTableColumn>
        <ElTableColumn label="课程类型" width="88">
          <template #default="{ row }">{{ row.scope?.courseType || '—' }}</template>
        </ElTableColumn>
        <ElTableColumn label="期型" width="72">
          <template #default="{ row }">{{ row.scope?.termType || '—' }}</template>
        </ElTableColumn>
        <ElTableColumn label="适用期次范围" min-width="140" show-overflow-tooltip>
          <template #default="{ row }">{{ row.scope?.termScopeLabel || '—' }}</template>
        </ElTableColumn>
        <ElTableColumn label="期次状态" width="100" align="center">
          <template #default="{ row }">
            {{ row.scope?.termCompletedState === 'completed' || row.scope?.isCompletedTerm === 'yes' ? '已完期' : '未完期' }}
          </template>
        </ElTableColumn>
        <ElTableColumn label="适用部门" min-width="160" show-overflow-tooltip>
          <template #default="{ row }">{{ row.scope?.deptNames || row.scope?.employeeLabels || '—' }}</template>
        </ElTableColumn>
        <ElTableColumn prop="dayCount" label="天数" width="72" align="center" />
        <ElTableColumn prop="taskCount" label="子任务数" width="88" align="center" />
        <ElTableColumn label="客户条件筛选" min-width="140">
          <template #default="{ row }">
            <SopTextEllipsis :text="row.audienceSummary" :max-chars="10" />
          </template>
        </ElTableColumn>
        <ElTableColumn label="用户重叠" width="104" align="center">
          <template #default="{ row }">
            <ElTooltip
              v-if="crossCount(row)"
              placement="top"
              :content="crossTip(row)"
              popper-class="sop-cross-tip"
            >
              <ElTag type="warning" size="small">{{ crossCount(row) }} 个模板</ElTag>
            </ElTooltip>
            <span v-else class="muted">—</span>
          </template>
        </ElTableColumn>
        <ElTableColumn label="状态" width="80">
          <template #default="{ row }">
            <ElTag :type="row.status === 'enabled' ? 'success' : 'info'" size="small">
              {{ statusLabel(row.status) }}
            </ElTag>
          </template>
        </ElTableColumn>
        <ElTableColumn label="更新人" width="88" show-overflow-tooltip>
          <template #default="{ row }">{{ row.updater || row.creator || '—' }}</template>
        </ElTableColumn>
        <ElTableColumn prop="updatedAt" label="更新时间" width="110" />
        <ElTableColumn label="操作" width="300" fixed="right">
          <template #default="{ row }">
            <ElButton link type="primary" @click="goView(row.id)">查看</ElButton>
            <ElButton link type="primary" @click="goEdit(row.id)">编排子任务</ElButton>
            <ElButton link type="primary" @click="goCopy(row.id)">复制</ElButton>
            <ElButton link type="danger" @click="onDelete(row)">删除</ElButton>
          </template>
        </ElTableColumn>
      </ElTable>
      <div class="pagination-container">
        <ElPagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="onSizeChange"
        />
      </div>
    </ElCard>

    <SopOverlapConfirmDialog
      v-model="overlapDialogOpen"
      :self="null"
      :others="overlapOthers"
      :results="overlapResults"
      :self-pool="overlapSelfPool"
      title="用户重叠提醒"
      action-text="启用"
      confirm-text="确认启用"
      cancel-text="返回修改"
      @confirm="confirmBatchEnable"
    />
  </div>
</template>

<script setup lang="ts">
  defineOptions({ name: 'IntelligentSopDefinitionPane' })

  import { computed, onMounted, reactive, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import {
    batchUpdateIntelliSopTemplateStatus,
    deleteIntelliSopTemplate,
    fetchIntelliSopTemplates
  } from '@/api/intelligent-sop'
  import { INTELLI_SOP_DEPT_TREE } from '@/constants/intelligent-sop-dept-tree'
  import { deptAncestorIds } from '@/constants/intelligent-sop-mock-viewer'
  import { SOP_TEMPLATE_COURSE_TYPES } from '@/constants/intelligent-sop-template-scope'
  import type { IntelliSopTemplate, SopDefStatus } from '@/types/intelligent-sop'
  import { SOP_DEF_STATUS_LABEL } from '@/types/intelligent-sop'
  import type { RuleDeptNode } from '@/types/mini-program-ops'
  import { useClientPagination } from './composables/use-client-pagination'
  import SopTextEllipsis from './components/SopTextEllipsis.vue'
  import SopOverlapConfirmDialog from './components/SopOverlapConfirmDialog.vue'
  import {
    compareTemplateOverlap,
    type SopOverlapResult
  } from '@/utils/intelligent-sop-template-overlap'

  const router = useRouter()
  const loading = ref(false)
  const list = ref<IntelliSopTemplate[]>([])
  const selectedRows = ref<IntelliSopTemplate[]>([])
  const filters = reactive({
    name: '',
    courseType: '',
    deptId: '',
    status: '' as '' | SopDefStatus
  })

  /** 启用前范围重叠提示（复用统一组件） */
  const overlapDialogOpen = ref(false)
  const overlapOthers = ref<IntelliSopTemplate[]>([])
  const overlapResults = ref<SopOverlapResult[]>([])
  const overlapSelfPool = ref<IntelliSopTemplate[]>([])
  const pendingEnableIds = ref<string[]>([])

  const courseTypeOptions = [...SOP_TEMPLATE_COURSE_TYPES]

  const deptFilterOptions = computed(() => {
    const rows: { id: string; label: string }[] = []
    const walk = (nodes: RuleDeptNode[]) => {
      nodes.forEach((n) => {
        rows.push({ id: String(n.id), label: n.label })
        if (n.children?.length) walk(n.children)
      })
    }
    walk(INTELLI_SOP_DEPT_TREE)
    return rows
  })

  const filtered = computed(() =>
    list.value.filter((row) => {
      const kw = filters.name.trim()
      if (kw && !row.name.includes(kw)) return false
      if (filters.courseType && row.scope?.courseType !== filters.courseType) return false
      if (filters.status && row.status !== filters.status) return false
      if (filters.deptId) {
        const staffDepts = (row.scope?.employees || []).map((e) => e.deptId)
        const hit = staffDepts.some((deptId) => deptAncestorIds(deptId).includes(filters.deptId))
        if (!hit) return false
      }
      return true
    })
  )

  const { page, pageSize, total, pagedList, onSizeChange } = useClientPagination(filtered)

  function statusLabel(status: IntelliSopTemplate['status']) {
    return SOP_DEF_STATUS_LABEL[status]
  }

  /** 用户重叠标记：只统计启用中的模板，避免禁用模板产生噪音 */
  const overlapMap = computed(() => {
    const map = new Map<string, { count: number; names: string[] }>()
    const enabled = list.value.filter((t) => t.status === 'enabled')
    for (const tpl of enabled) {
      const results = compareTemplateOverlap(tpl, enabled)
      if (!results.length) continue
      map.set(tpl.id, {
        count: results.length,
        names: results.map((r) => r.otherName)
      })
    }
    return map
  })

  function crossCount(row: IntelliSopTemplate) {
    return overlapMap.value.get(row.id)?.count || 0
  }

  function crossTip(row: IntelliSopTemplate) {
    const names = overlapMap.value.get(row.id)?.names || []
    return `与 ${names.map((n) => `「${n}」`).join('、')} 用户重叠，可能重复触达同一批客户`
  }

  /** 权限后续配置；原型阶段全部操作均展示 */
  function goView(id: string) {
    router.push({ path: `/intelligent-sop/sop/edit/${id}`, query: { mode: 'view' } })
  }

  function goEdit(id: string) {
    router.push(`/intelligent-sop/sop/edit/${id}`)
  }

  function goCopy(id: string) {
    router.push({ path: '/intelligent-sop/sop/edit/new', query: { copyFrom: id } })
  }

  function resetFilters() {
    filters.name = ''
    filters.courseType = ''
    filters.deptId = ''
    filters.status = ''
  }

  function onSelectionChange(rows: IntelliSopTemplate[]) {
    selectedRows.value = rows
  }

  async function batchSetStatus(status: SopDefStatus) {
    const ids = selectedRows.value.map((r) => r.id)
    if (!ids.length) return
    const action = status === 'enabled' ? '启用' : '禁用'
    try {
      await ElMessageBox.confirm(`确定批量${action}所选 ${ids.length} 个模板？`, `批量${action}`, {
        type: 'warning'
      })
    } catch {
      return /* cancel */
    }
    // 启用前按 2.6 做范围重叠校验：只提示、不阻断
    if (status === 'enabled') {
      const picked = collectEnabledOverlap(ids)
      if (picked.results.length) {
        overlapOthers.value = picked.others
        overlapResults.value = picked.results
        overlapSelfPool.value = picked.selfPool
        pendingEnableIds.value = ids
        overlapDialogOpen.value = true
        return
      }
    }
    await applyBatchStatus(ids, status)
  }

  /** 收集「本次待启用模板」与「其余模板」的重合项，用于启用前提示 */
  function collectEnabledOverlap(ids: string[]) {
    const selfPool = list.value.filter((t) => ids.includes(t.id))
    // 与全部其他模板（含本次一起启用的）比对，避免同一批同时启用时互相重合漏检
    const all = list.value
    const rows: (SopOverlapResult & { selfRef?: string })[] = []
    for (const tpl of selfPool) {
      for (const r of compareTemplateOverlap(tpl, all)) {
        rows.push({ ...r, selfRef: tpl.id })
      }
    }
    return { selfPool, others: all, results: rows }
  }

  async function confirmBatchEnable() {
    const ids = pendingEnableIds.value
    if (!ids.length) return
    pendingEnableIds.value = []
    await applyBatchStatus(ids, 'enabled')
  }

  async function applyBatchStatus(ids: string[], status: SopDefStatus) {
    const action = status === 'enabled' ? '启用' : '禁用'
    try {
      await batchUpdateIntelliSopTemplateStatus(ids, status)
      selectedRows.value.forEach((row) => {
        if (ids.includes(row.id)) row.status = status
      })
      ElMessage.success(`已批量${action}`)
    } catch (e) {
      ElMessage.error((e as Error)?.message || `批量${action}失败`)
    }
  }

  /**
   * 删除模板：先校权限（原型阶段开放），再按三种情形分别提示。
   * 1）启用状态不可删除；2）已生成任务的不可删除；
   * 3）仅禁用且无引用时二次确认，取消关闭、确定删除并提示「删除成功」。
   */
  async function onDelete(row: IntelliSopTemplate) {
    if (row.status === 'enabled') {
      ElMessage.warning('启用状态不可删除')
      return
    }
    if (row.hasGeneratedTasks) {
      ElMessage.warning('已生成任务的不可删除')
      return
    }
    try {
      await ElMessageBox.confirm('确定要删除 SOP 吗？删除后无法恢复', '删除确认', {
        type: 'warning',
        confirmButtonText: '确定',
        cancelButtonText: '取消'
      })
    } catch {
      return /* 取消关闭 */
    }
    try {
      await deleteIntelliSopTemplate(row.id)
      list.value = list.value.filter((t) => t.id !== row.id)
      selectedRows.value = selectedRows.value.filter((t) => t.id !== row.id)
      ElMessage.success('删除成功')
    } catch (e) {
      ElMessage.error((e as Error)?.message || '删除失败')
    }
  }

  async function load() {
    loading.value = true
    try {
      const res = await fetchIntelliSopTemplates()
      list.value = res.data
    } finally {
      loading.value = false
    }
  }

  onMounted(load)
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .filter-card {
    margin-bottom: 12px;
  }

  .table-toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 12px;
  }

  .name-link {
    max-width: 100%;
    height: auto;
    padding: 0;
    overflow: hidden;
    font-weight: 500;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
