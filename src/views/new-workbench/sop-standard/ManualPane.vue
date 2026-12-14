<template>
  <!-- 手动圈选客户，使用已发布策略的素材经句子发送 -->
  <div class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="query" label-width="80px">
        <div class="filter-form-content">
          <ElFormItem label="服务部门">
            <ElSelect v-model="query.deptName" clearable placeholder="全部">
              <ElOption v-for="item in DEPT_OPTIONS" :key="item" :label="item" :value="item" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="服务员工">
            <ElSelect v-model="query.staffName" clearable placeholder="全部">
              <ElOption v-for="item in STAFF_OPTIONS" :key="item" :label="item" :value="item" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="标签">
            <ElSelect v-model="query.tags" multiple collapse-tags clearable placeholder="选择标签">
              <ElOption v-for="item in TAG_OPTIONS" :key="item" :label="item" :value="item" />
              <template #footer>
                <div class="tag-match">
                  <span>关系</span>
                  <ElRadioGroup v-model="query.tagMode" size="small">
                    <ElRadioButton value="or">或</ElRadioButton>
                    <ElRadioButton value="and">且</ElRadioButton>
                  </ElRadioGroup>
                </div>
              </template>
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="期次名称">
            <ElSelect v-model="query.className" clearable placeholder="全部">
              <ElOption v-for="item in CLASS_OPTIONS" :key="item" :label="item" :value="item" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="意向分层">
            <ElSelect v-model="query.intentTier" clearable placeholder="全部">
              <ElOption
                v-for="item in INTENT_TIER_OPTIONS"
                :key="item"
                :label="item"
                :value="item"
              />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="安软件">
            <ElSelect v-model="query.installedSoftware" clearable placeholder="全部">
              <ElOption label="是" value="yes" />
              <ElOption label="否" value="no" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="连续看课≥">
            <ElInputNumber
              v-model="query.minContinuousLessons"
              :min="0"
              :max="20"
              controls-position="right"
            />
          </ElFormItem>
          <ElFormItem label="未成单">
            <ElSwitch v-model="query.notOrdered" />
          </ElFormItem>
          <ElFormItem label=" ">
            <div class="filter-buttons">
              <ElButton type="primary" @click="load">查询</ElButton>
              <ElButton @click="reset">重置</ElButton>
            </div>
          </ElFormItem>
        </div>
      </ElForm>
    </ElCard>
    <ElCard shadow="never" class="table-card">
      <div class="table-toolbar">
        <ElSelect
          v-model="strategyId"
          placeholder="选择已发布策略"
          style="width: 220px"
          @change="useStrategyMaterials"
        >
          <ElOption v-for="item in strategies" :key="item.id" :label="item.name" :value="item.id" />
        </ElSelect>
        <ElButton type="primary" :disabled="selected.length === 0" @click="openSend"
          >一键发送</ElButton
        >
        <span class="picked">已选 {{ selected.length }} 人</span>
      </div>
      <div class="table-container">
        <ElTable
          ref="tableRef"
          v-loading="loading"
          :data="list"
          height="100%"
          @selection-change="onSelect"
        >
          <ElTableColumn type="selection" width="48" />
          <ElTableColumn prop="name" label="客户" width="100" />
          <ElTableColumn prop="deptName" label="服务部门" width="110" />
          <ElTableColumn label="标签" min-width="140">
            <template #default="{ row }">{{
              row.tags.length ? row.tags.join('、') : '无'
            }}</template>
          </ElTableColumn>
          <ElTableColumn prop="className" label="期次名称" min-width="140" />
          <ElTableColumn prop="intentTier" label="分层" width="64" />
          <ElTableColumn label="安软件" width="76">
            <template #default="{ row }">{{ row.installedSoftware ? '是' : '否' }}</template>
          </ElTableColumn>
          <ElTableColumn label="到课" width="64">
            <template #default="{ row }">{{ row.attended ? '是' : '否' }}</template>
          </ElTableColumn>
          <ElTableColumn prop="salesName" label="服务员工" width="100" />
          <ElTableColumn label="好友" width="90">
            <template #default="{ row }">{{ row.friend ? '是' : '否' }}</template>
          </ElTableColumn>
          <ElTableColumn label="句子登录" width="100">
            <template #default="{ row }">{{ row.loggedIn ? '已登录' : '未登录' }}</template>
          </ElTableColumn>
          <template #empty><ElEmpty description="暂无" /></template>
        </ElTable>
      </div>
    </ElCard>
    <ManualSendDialog
      v-model="sendVisible"
      :count="selected.length"
      :seed="seedContents"
      @confirm="send"
    />
  </div>
</template>

<script setup lang="ts">
  import { onMounted, reactive, ref, watch } from 'vue'
  import { useRoute } from 'vue-router'
  import type { TableInstance } from 'element-plus'
  import { ElMessage } from 'element-plus'
  import { fetchCircleCustomers, fetchPublishedStrategies, manualSend } from '@/api/sop-standard'
  import {
    CLASS_OPTIONS,
    DEPT_OPTIONS,
    INTENT_TIER_OPTIONS,
    SOP_REMINDER_PRESETS,
    STAFF_OPTIONS,
    TAG_OPTIONS,
    materialKindText,
    type CircleCustomer,
    type MaterialKind,
    type SopMaterial,
    type SopStrategy
  } from '@/types/sop-standard'
  import type { SopTemplateTaskContent } from '@/types/intelligent-sop'
  import ManualSendDialog from './ManualSendDialog.vue'

  const tableRef = ref<TableInstance>()
  const loading = ref(false)
  const list = ref<CircleCustomer[]>([])
  const strategies = ref<SopStrategy[]>([])
  const selected = ref<CircleCustomer[]>([])
  const strategyId = ref('')
  const sendVisible = ref(false)
  const seedContents = ref<SopTemplateTaskContent[]>([])
  const route = useRoute()
  const query = reactive({
    deptName: '',
    staffName: '',
    tag: '',
    tags: [] as string[],
    tagMode: 'or' as 'or' | 'and',
    className: '',
    intentTier: '',
    installedSoftware: '' as '' | 'yes' | 'no',
    notOrdered: false,
    minContinuousLessons: 0,
    maxCipherDays: 0,
    attended: '' as '' | 'yes' | 'no',
    reminderKey: ''
  })

  async function load() {
    loading.value = true
    try {
      const res = await fetchCircleCustomers(query)
      list.value = res.data
      selected.value = []
    } finally {
      loading.value = false
    }
  }

  function reset() {
    query.deptName = ''
    query.staffName = ''
    query.tag = ''
    query.tags = []
    query.tagMode = 'or'
    query.className = ''
    query.intentTier = ''
    query.installedSoftware = ''
    query.notOrdered = false
    query.minContinuousLessons = 0
    query.maxCipherDays = 0
    query.attended = ''
    query.reminderKey = ''
    load()
  }

  function applyReminder(key: string) {
    const preset = SOP_REMINDER_PRESETS.find((item) => item.key === key)
    if (!preset) return
    reset()
    Object.assign(query, preset.query)
    load()
  }

  watch(
    () => route.query.reminder,
    (key) => {
      if (typeof key === 'string' && key) applyReminder(key)
    },
    { immediate: true }
  )

  function onSelect(rows: CircleCustomer[]) {
    selected.value = rows
  }

  function toTaskContent(item: SopMaterial): SopTemplateTaskContent {
    return {
      id: item.id,
      kind: item.kind,
      materialId: item.source === 'library' ? item.id : undefined,
      materialName: item.name,
      preview: item.content
    }
  }

  function toSopMaterial(item: SopTemplateTaskContent): SopMaterial {
    const kind: MaterialKind = item.kind === 'voice' ? 'file' : item.kind
    return {
      id: item.id,
      name: item.materialName,
      kind,
      source: item.materialId ? 'library' : 'upload',
      content: item.preview
    }
  }

  function useStrategyMaterials() {
    const strategy = strategies.value.find((item) => item.id === strategyId.value)
    seedContents.value = strategy ? strategy.materials.map(toTaskContent) : []
  }

  function openSend() {
    if (!strategyId.value) {
      ElMessage.warning('请选择策略')
      return
    }
    useStrategyMaterials()
    sendVisible.value = true
  }

  async function send(items: SopTemplateTaskContent[]) {
    const materials = items.map(toSopMaterial)
    try {
      const res = await manualSend(
        strategyId.value,
        selected.value.map((item) => item.id),
        materials
      )
      const data = res.data
      ElMessage.success(
        `已发送 ${materialKindText(materials)}。圈选 ${data.circled}，已发 ${data.sent}，没发 ${data.missed}，失败 ${data.failed}`
      )
      sendVisible.value = false
      tableRef.value?.clearSelection()
      selected.value = []
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '发送失败')
    }
  }

  onMounted(async () => {
    const res = await fetchPublishedStrategies()
    strategies.value = res.data
    strategyId.value = res.data[0]?.id || ''
    useStrategyMaterials()
    load()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .picked {
    line-height: 32px;
    color: var(--el-text-color-secondary);
  }

  .tag-match {
    display: flex;
    gap: 8px;
    align-items: center;
    justify-content: space-between;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
</style>
