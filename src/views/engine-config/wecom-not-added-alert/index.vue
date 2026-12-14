<template>
  <!-- 引擎配置-未加微预警 -->
  <div class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="100px">
        <ElFormItem label="预警名称">
          <ElInput v-model="filterForm.name" clearable placeholder="模糊搜索" style="width: 180px" />
        </ElFormItem>
        <ElFormItem label="状态">
          <ElSelect v-model="filterForm.status" clearable placeholder="全部" style="width: 120px">
            <ElOption label="启用" value="enabled" />
            <ElOption label="禁用" value="disabled" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="提醒对象">
          <ElSelect
            v-model="filterForm.staffRoles"
            multiple
            collapse-tags
            clearable
            style="width: 200px"
          >
            <ElOption label="业务（销售）" value="sales" />
            <ElOption label="客服" value="cs" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="提醒渠道">
          <ElSelect
            v-model="filterForm.notifyChannels"
            multiple
            collapse-tags
            clearable
            style="width: 200px"
          >
            <ElOption label="CRM 待办" value="crm" />
            <ElOption label="企微应用消息" value="wecom" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="适用部门">
          <ElSelect
            v-model="filterForm.deptIds"
            multiple
            collapse-tags
            clearable
            style="width: 220px"
            @change="onFilterDeptChange"
          >
            <ElOption
              v-for="d in deptOptions"
              :key="d.id"
              :label="d.name"
              :value="d.id"
              :disabled="isFilterDeptDisabled(d.id)"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="提醒时间">
          <ElSelect
            v-model="filterForm.reminderDayTypes"
            multiple
            collapse-tags
            clearable
            style="width: 200px"
          >
            <ElOption label="每天（含节假日）" value="everyday" />
            <ElOption label="工作日" value="workday" />
            <ElOption label="节假日" value="holiday" />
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
        <ElButton type="primary" :icon="Plus" @click="openDialog('create')">新增</ElButton>
        <ElButton @click="handleBatchEnable">启用</ElButton>
        <ElButton @click="handleBatchDisable">禁用</ElButton>
        <ElButton type="danger" @click="handleBatchDelete">删除</ElButton>
      </div>
      <div class="table-container">
        <ElTable
          v-loading="loading"
          :data="tableData"
          height="100%"
          @selection-change="(rows: WecomNotAddedAlertItem[]) => (selection = rows)"
        >
          <ElTableColumn type="selection" width="48" />
          <ElTableColumn prop="name" label="预警名称" min-width="160" show-overflow-tooltip />
          <ElTableColumn label="加微状态" width="120">
            <template #default="{ row }">
              {{ formatAddWechatStatuses(row.addWechatStatuses) }}
            </template>
          </ElTableColumn>
          <ElTableColumn label="提醒对象" width="130">
            <template #default="{ row }">
              {{ formatStaffRoles(row.staffRoles) }}
            </template>
          </ElTableColumn>
          <ElTableColumn label="提醒渠道" min-width="140">
            <template #default="{ row }">
              {{ formatNotifyChannels(row.notifyChannels) }}
            </template>
          </ElTableColumn>
          <ElTableColumn label="首次/频率(分)" width="130">
            <template #default="{ row }">
              {{ row.employeeRemindMinutes }} / {{ row.employeeIntervalMinutes }}
            </template>
          </ElTableColumn>
          <ElTableColumn label="提醒领导" width="100">
            <template #default="{ row }">
              <ElTag :type="row.leaderRemindEnabled === 'enabled' ? 'success' : 'info'" size="small">
                {{ row.leaderRemindEnabled === 'enabled' ? '启用' : '禁用' }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn label="提醒时间" width="140">
            <template #default="{ row }">
              {{ REMINDER_DAY_LABEL[row.reminderDayType as keyof typeof REMINDER_DAY_LABEL] }}
            </template>
          </ElTableColumn>
          <ElTableColumn prop="startTime" label="开始" width="90" />
          <ElTableColumn prop="endTime" label="结束" width="90" />
          <ElTableColumn prop="status" label="状态" width="90">
            <template #default="{ row }">
              <ElTag :type="row.status === 'enabled' ? 'success' : 'info'" size="small">
                {{ row.status === 'enabled' ? '启用' : '禁用' }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="deptNames" label="适用部门" min-width="160" show-overflow-tooltip>
            <template #default="{ row }">{{ row.deptNames.join('、') }}</template>
          </ElTableColumn>
          <ElTableColumn prop="remark" label="备注" min-width="120" show-overflow-tooltip />
          <ElTableColumn prop="updateBy" label="最后修改人" width="110" />
          <ElTableColumn prop="updateTime" label="最后修改时间" width="170" />
          <ElTableColumn label="操作" fixed="right" width="180">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openDialog('copy', row)">复制</ElButton>
              <ElButton
                link
                type="primary"
                :disabled="row.status === 'enabled'"
                @click="openDialog('edit', row)"
              >
                编辑
              </ElButton>
              <ElButton link type="primary" @click="openDialog('view', row)">查看</ElButton>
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

    <AlertFormDialog
      v-model:visible="dialogVisible"
      :mode="dialogMode"
      :record="currentRow"
      :dept-options="deptOptions"
      @saved="loadList"
    />
  </div>
</template>

<script setup lang="ts">
  import { Plus, Search } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { onMounted, reactive, ref } from 'vue'
  import {
    batchDeleteWecomNotAddedAlert,
    batchDisableWecomNotAddedAlert,
    batchEnableWecomNotAddedAlert,
    fetchWecomNotAddedAlertList
  } from '@/api/wecom-not-added-alert'
  import { fetchBizDeptOptions } from '@/api/sales-intent'
  import {
    ADD_WECHAT_STATUS_LABEL,
    NOTIFY_CHANNEL_LABEL,
    REMINDER_DAY_LABEL,
    STAFF_ROLE_LABEL,
    type NotifyChannel,
    type StaffRole,
    type WecomNotAddedAddStatus,
    type WecomNotAddedAlertItem
  } from '@/types/wecom-not-added-alert'
  import AlertFormDialog from './AlertFormDialog.vue'

  defineOptions({ name: 'EngineConfigWecomNotAddedAlert' })

  const loading = ref(false)
  const dialogVisible = ref(false)
  const dialogMode = ref<'create' | 'edit' | 'copy' | 'view'>('create')
  const currentRow = ref<WecomNotAddedAlertItem | null>(null)
  const tableData = ref<WecomNotAddedAlertItem[]>([])
  const selection = ref<WecomNotAddedAlertItem[]>([])
  const deptOptions = ref<Array<{ id: string; name: string }>>([])
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({
    name: '',
    status: '',
    deptIds: [] as string[],
    staffRoles: [] as string[],
    notifyChannels: [] as string[],
    reminderDayTypes: [] as string[]
  })

  function formatStaffRoles(roles: StaffRole[]) {
    return roles.map((r) => STAFF_ROLE_LABEL[r]).join('、')
  }

  function formatNotifyChannels(channels: NotifyChannel[]) {
    return channels.map((c) => NOTIFY_CHANNEL_LABEL[c]).join('、')
  }

  function formatAddWechatStatuses(statuses: WecomNotAddedAddStatus[] | undefined) {
    if (!statuses?.length) return ADD_WECHAT_STATUS_LABEL.never
    return statuses.map((s) => ADD_WECHAT_STATUS_LABEL[s]).join('、')
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchWecomNotAddedAlertList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        name: filterForm.name || undefined,
        status: filterForm.status || undefined,
        deptIds: filterForm.deptIds.length ? filterForm.deptIds : undefined,
        staffRoles: filterForm.staffRoles.length ? filterForm.staffRoles : undefined,
        notifyChannels: filterForm.notifyChannels.length ? filterForm.notifyChannels : undefined,
        reminderDayTypes: filterForm.reminderDayTypes.length ? filterForm.reminderDayTypes : undefined
      })
      tableData.value = res.data.list
      pagination.total = res.data.total
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : '加载失败'
      ElMessage.error(msg)
    } finally {
      loading.value = false
    }
  }

  function isChildDept(parentName: string, childName: string) {
    return childName.startsWith(`${parentName}-`)
  }

  function isFilterDeptDisabled(deptId: string) {
    const current = deptOptions.value.find((d) => d.id === deptId)
    if (!current) return false
    return filterForm.deptIds.some((id) => {
      if (id === deptId) return false
      const parent = deptOptions.value.find((d) => d.id === id)
      return parent ? isChildDept(parent.name, current.name) : false
    })
  }

  function onFilterDeptChange(ids: string[]) {
    const selected = deptOptions.value.filter((d) => ids.includes(d.id))
    const cleaned = selected.filter(
      (d) => !selected.some((p) => p.id !== d.id && isChildDept(p.name, d.name))
    )
    filterForm.deptIds = cleaned.map((d) => d.id)
  }

  function handleSearch() {
    pagination.page = 1
    loadList()
  }

  function handleReset() {
    filterForm.name = ''
    filterForm.status = ''
    filterForm.deptIds = []
    filterForm.staffRoles = []
    filterForm.notifyChannels = []
    filterForm.reminderDayTypes = []
    handleSearch()
  }

  function openDialog(mode: 'create' | 'edit' | 'copy' | 'view', row?: WecomNotAddedAlertItem) {
    dialogMode.value = mode
    currentRow.value = row || null
    dialogVisible.value = true
  }

  async function handleBatchEnable() {
    if (!selection.value.length) {
      ElMessage.warning('请选择要启用的规则')
      return
    }
    try {
      await ElMessageBox.confirm('确定启用所选未加微预警规则？', '启用确认', { type: 'warning' })
      await batchEnableWecomNotAddedAlert(selection.value.map((i) => i.id))
      ElMessage.success('启用成功')
      loadList()
    } catch (error: unknown) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error instanceof Error ? error.message : '启用失败')
    }
  }

  async function handleBatchDisable() {
    if (!selection.value.length) {
      ElMessage.warning('请选择要禁用的规则')
      return
    }
    try {
      await ElMessageBox.confirm(
        '确定禁用所选规则？禁用后未加微提醒队列将清空。',
        '禁用确认',
        { type: 'warning' }
      )
      await batchDisableWecomNotAddedAlert(selection.value.map((i) => i.id))
      ElMessage.success('禁用成功')
      loadList()
    } catch (error: unknown) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error instanceof Error ? error.message : '禁用失败')
    }
  }

  async function handleBatchDelete() {
    if (!selection.value.length) {
      ElMessage.warning('请选择要删除的规则')
      return
    }
    try {
      await ElMessageBox.confirm('确定删除所选未加微预警规则？', '删除确认', { type: 'warning' })
      await batchDeleteWecomNotAddedAlert(selection.value.map((i) => i.id))
      ElMessage.success('删除成功')
      loadList()
    } catch (error: unknown) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error instanceof Error ? error.message : '删除失败')
    }
  }

  onMounted(async () => {
    try {
      const res = await fetchBizDeptOptions()
      deptOptions.value = res.data
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '部门加载失败')
    }
    loadList()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';
</style>
