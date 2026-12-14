<template>
  <!-- 引擎配置-阶段配置 -->
  <div class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="80px">
        <ElFormItem label="阶段名称">
          <ElInput v-model="filterForm.name" clearable style="width: 180px" />
        </ElFormItem>
        <ElFormItem label="SOP">
          <ElSelect v-model="filterForm.sopId" clearable style="width: 200px">
            <ElOption v-for="s in sopOptions" :key="s.id" :label="s.name" :value="s.id" />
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
        <ElButton type="primary" :icon="Plus" @click="openDialog()">新增</ElButton>
      </div>
      <div class="table-container">
        <ElTable v-loading="loading" :data="tableData" height="100%">
          <ElTableColumn prop="name" label="阶段名称" width="120" />
          <ElTableColumn prop="sopName" label="SOP" min-width="140" />
          <ElTableColumn prop="courseType" label="课程类型" min-width="140" />
          <ElTableColumn prop="startRule" label="开始时间规则" min-width="200" show-overflow-tooltip />
          <ElTableColumn prop="endRule" label="结束时间规则" min-width="200" show-overflow-tooltip />
          <ElTableColumn prop="createTime" label="创建时间" width="170" />
          <ElTableColumn label="操作" fixed="right" width="150">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openDialog(row)">编辑</ElButton>
              <ElButton link type="danger" @click="handleDelete(row)">删除</ElButton>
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

    <ElDialog v-model="visible" :title="form.id ? '编辑阶段' : '新增阶段'" width="720px" destroy-on-close>
      <ElForm ref="formRef" :model="form" :rules="rules" label-width="100px">
        <ElFormItem label="阶段名称" prop="name">
          <ElInput v-model="form.name" maxlength="15" show-word-limit />
        </ElFormItem>
        <ElFormItem label="课程类型" prop="courseType">
          <ElSelect v-model="form.courseType" style="width: 100%" @change="onCourseTypeChange">
            <ElOption v-for="c in SOP_COURSE_TYPES" :key="c" :label="c" :value="c" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="SOP" prop="sopId">
          <ElSelect
            v-model="form.sopId"
            style="width: 100%"
            :disabled="!form.courseType"
            placeholder="请先选择课程类型"
          >
            <ElOption v-for="s in dialogSopOptions" :key="s.id" :label="s.name" :value="s.id" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="开始时间" prop="startConfig">
          <TimeRuleEditor v-model="form.startConfig" :anchors="anchorOptions" />
        </ElFormItem>
        <ElFormItem label="结束时间" prop="endConfig">
          <TimeRuleEditor v-model="form.endConfig" :anchors="anchorOptions" />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="visible = false">取消</ElButton>
        <ElButton type="primary" :loading="saving" @click="handleSave">保存</ElButton>
      </template>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  import { Plus, Search } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
  import { computed, onMounted, reactive, ref } from 'vue'
  import {
    deleteStage,
    fetchSopOptions,
    fetchStageList,
    saveStage
  } from '@/api/sales-intent'
  import {
    NEW_PURCHASE_ANCHORS,
    SOP_COURSE_TYPES,
    UPGRADE_ANCHORS,
    type StageItem,
    type StageTimeRule
  } from '@/types/sales-intent'
  import TimeRuleEditor from './TimeRuleEditor.vue'

  defineOptions({ name: 'EngineConfigStage' })

  const loading = ref(false)
  const saving = ref(false)
  const visible = ref(false)
  const tableData = ref<StageItem[]>([])
  const sopOptions = ref<Array<{ id: number; name: string; courseType?: string }>>([])
  const dialogSopOptions = ref<Array<{ id: number; name: string }>>([])
  const formRef = ref<FormInstance>()
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({ name: '', sopId: undefined as number | undefined })

  function defaultRule(anchor: string): StageTimeRule {
    return { anchor, mode: 'now' }
  }

  function normalizeCourseType(name: string) {
    const hit = SOP_COURSE_TYPES.find((c) => name.includes(c))
    return hit || name
  }

  const form = reactive({
    id: 0,
    name: '',
    sopId: undefined as number | undefined,
    courseType: '',
    startConfig: defaultRule(UPGRADE_ANCHORS[0]) as StageTimeRule,
    endConfig: defaultRule(UPGRADE_ANCHORS[1]) as StageTimeRule
  })

  const anchorOptions = computed(() =>
    form.courseType.includes('训练营') || form.courseType.includes('新购')
      ? NEW_PURCHASE_ANCHORS
      : UPGRADE_ANCHORS
  )

  const rules: FormRules = {
    name: [{ required: true, message: '请填写阶段名称', trigger: 'blur' }],
    sopId: [{ required: true, message: '请选择SOP', trigger: 'change' }],
    courseType: [{ required: true, message: '请选择课程类型', trigger: 'change' }],
    startConfig: [
      {
        validator: (_r, v: StageTimeRule, cb) => {
          if (!v?.anchor) cb(new Error('请配置开始时间'))
          else cb()
        },
        trigger: 'change'
      }
    ],
    endConfig: [
      {
        validator: (_r, v: StageTimeRule, cb) => {
          if (!v?.anchor) cb(new Error('请配置结束时间'))
          else cb()
        },
        trigger: 'change'
      }
    ]
  }

  async function loadDialogSops(courseType: string) {
    if (!courseType) {
      dialogSopOptions.value = []
      return
    }
    const res = await fetchSopOptions({ courseType, enabledOnly: true })
    dialogSopOptions.value = res.data
  }

  async function onCourseTypeChange() {
    form.sopId = undefined
    const anchors = anchorOptions.value
    form.startConfig = defaultRule(anchors[0])
    form.endConfig = defaultRule(anchors[Math.min(1, anchors.length - 1)])
    await loadDialogSops(form.courseType)
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchStageList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        name: filterForm.name || undefined,
        sopId: filterForm.sopId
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
    filterForm.name = ''
    filterForm.sopId = undefined
    handleSearch()
  }

  async function openDialog(row?: StageItem) {
    form.id = row?.id || 0
    form.name = row?.name || ''
    form.courseType = row ? normalizeCourseType(row.courseType) : ''
    form.sopId = row?.sopId
    await loadDialogSops(form.courseType)
    form.startConfig = row?.startConfig
      ? { ...row.startConfig }
      : defaultRule(anchorOptions.value[0] || UPGRADE_ANCHORS[0])
    form.endConfig = row?.endConfig
      ? { ...row.endConfig }
      : defaultRule(anchorOptions.value[1] || UPGRADE_ANCHORS[1])
    visible.value = true
  }

  async function handleSave() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid || !form.sopId) return
    if (form.id) {
      try {
        await ElMessageBox.confirm(
          '编辑保存后，该阶段下的所有【意向分层】标签，均会变更，请谨慎操作',
          '二次确认',
          { type: 'warning' }
        )
      } catch {
        return
      }
    }
    saving.value = true
    try {
      await saveStage({
        id: form.id || undefined,
        name: form.name.trim(),
        sopId: form.sopId,
        courseType: form.courseType,
        startConfig: { ...form.startConfig },
        endConfig: { ...form.endConfig }
      })
      ElMessage.success('保存成功')
      visible.value = false
      loadList()
    } catch (error: any) {
      ElMessage.error(error.message || '保存失败')
    } finally {
      saving.value = false
    }
  }

  async function handleDelete(row: StageItem) {
    try {
      await ElMessageBox.confirm(`确定删除阶段「${row.name}」？`, '删除确认', { type: 'warning' })
      await deleteStage(row.id)
      ElMessage.success('删除成功')
      loadList()
    } catch (error: any) {
      if (error === 'cancel' || error === 'close') return
      ElMessage.error(error.message || '删除失败')
    }
  }

  onMounted(async () => {
    try {
      const sopRes = await fetchSopOptions()
      sopOptions.value = sopRes.data
    } catch (error: any) {
      ElMessage.error(error.message || '字典加载失败')
    }
    loadList()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';
</style>
