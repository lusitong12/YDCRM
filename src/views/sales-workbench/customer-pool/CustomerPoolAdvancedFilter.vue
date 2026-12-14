<!-- 客户池 · 高级筛选（顶部半屏 · 横向表单） -->
<template>
  <ElDrawer
    v-model="visible"
    title="高级筛选"
    direction="ttb"
    size="50%"
    class="adv-drawer-top"
    destroy-on-close
    @closed="emit('closed')"
  >
    <div class="adv-body">
      <ElForm :model="local" label-width="88px" class="adv-form-horizontal">
        <div class="adv-form-grid">
          <ElFormItem v-if="queryVisible('className')" label="期次名称">
            <ElSelect v-model="local.className" clearable filterable style="width: 200px">
              <ElOption v-for="c in classOptions" :key="c" :label="c" :value="c" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="SOP">
            <ElSelect
              v-model="local.sopName"
              clearable
              style="width: 180px"
              @change="local.intentTag = ''"
            >
              <ElOption v-for="s in sopOptions" :key="s.id" :label="s.name" :value="s.name" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="服务部门">
            <ElSelect
              v-model="local.deptNames"
              multiple
              collapse-tags
              clearable
              filterable
              style="width: 220px"
            >
              <ElOption v-for="d in deptOptions" :key="d.id" :label="d.name" :value="d.name" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label="员工">
            <ElSelect
              v-model="local.employeeNames"
              multiple
              collapse-tags
              clearable
              style="width: 200px"
            >
              <ElOption v-for="e in employeeOptions" :key="e" :label="e" :value="e" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem v-if="queryVisible('intentTag')" label="意向分层">
            <ElSelect v-model="local.intentTag" clearable style="width: 140px">
              <ElOption v-for="t in intentOptions" :key="t" :label="t" :value="t" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem v-if="queryVisible('friendStatus')" label="加微状态">
            <ElSelect v-model="local.friendStatus" clearable style="width: 140px">
              <ElOption label="已加微" value="added" />
              <ElOption label="未加微" value="never" />
              <ElOption label="已删微" value="deleted" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem v-if="queryVisible('newPurchaseLevel')" label="新购等级">
            <ElSelect
              v-model="local.newPurchaseLevel"
              clearable
              style="width: 120px"
              @focus="onNewPurchaseFocus"
            >
              <ElOption label="S" value="新购S" />
              <ElOption label="A" value="新购A" />
              <ElOption label="B" value="新购B" />
              <ElOption label="C" value="新购C" />
              <ElOption label="D" value="新购D" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem v-if="queryVisible('bubbleCount')" label="累计冒泡≥">
            <ElInputNumber
              v-model="local.bubbleCountMin"
              :min="0"
              :controls="false"
              style="width: 120px"
            />
          </ElFormItem>
          <ElFormItem v-if="queryVisible('ordered')" label="下单">
            <ElSelect v-model="local.ordered" clearable style="width: 100px">
              <ElOption label="是" value="true" />
              <ElOption label="否" value="false" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem v-if="queryVisible('openedAccount')" label="开户">
            <ElSelect v-model="local.openedAccount" clearable style="width: 100px">
              <ElOption label="是" value="true" />
              <ElOption label="否" value="false" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem
            v-if="
              queryVisible('customerNickname') ||
              queryVisible('customerName') ||
              queryVisible('mobile')
            "
            label="关键字"
          >
            <ElInput v-model="local.keyword" clearable placeholder="姓名/昵称/手机" style="width: 180px" />
          </ElFormItem>
        </div>
      </ElForm>

      <div class="save-panel">
        <div class="save-panel__title">
          {{ props.editingScenarioId ? '更新我的场景' : '保存为「我的场景」' }}
        </div>
        <div class="save-row">
          <ElInput v-model="scenarioName" maxlength="20" placeholder="场景名称，如：当期高意向" style="width: 240px" />
          <ElButton type="primary" plain @click="emitSaveScenario">
            {{ props.editingScenarioId ? '保存修改' : '保存场景' }}
          </ElButton>
        </div>
        <p class="save-hint">保存后可在「高级筛选」旁的「我的场景」中选用</p>
      </div>
    </div>

    <template #footer>
      <div class="adv-footer">
        <ElButton @click="visible = false">取消</ElButton>
        <ElButton @click="emitReset">重置条件</ElButton>
        <ElButton type="primary" @click="emitApply">应用并查询</ElButton>
      </div>
    </template>
  </ElDrawer>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import { reactive, ref, watch } from 'vue'
  import type { FieldEngineItem } from '@/types/sales-intent'
  import {
    cloneFilterState,
    createEmptyFilterState,
    type CustomerPoolFilterState
  } from './filter-scenarios'

  const props = defineProps<{
    modelValue: boolean
    filters: CustomerPoolFilterState
    fieldConfig: FieldEngineItem[]
    classOptions: string[]
    sopOptions: Array<{ id: number; name: string }>
    deptOptions: Array<{ id: string; name: string }>
    employeeOptions: string[]
    intentOptions: string[]
    /** 编辑已有场景时传入 */
    editingScenarioId?: string
    editingScenarioName?: string
    /** 不展示的高级筛选项（按 apiName） */
    hiddenQueryFields?: string[]
  }>()

  const emit = defineEmits<{
    'update:modelValue': [boolean]
    apply: [CustomerPoolFilterState]
    reset: []
    'save-scenario': [string, CustomerPoolFilterState, string | undefined]
    closed: []
  }>()

  const visible = ref(false)
  const local = reactive<CustomerPoolFilterState>(createEmptyFilterState())
  const scenarioName = ref('')

  watch(
    () => props.modelValue,
    (open) => {
      visible.value = open
      if (open) {
        Object.assign(local, cloneFilterState(props.filters))
        scenarioName.value = props.editingScenarioName || ''
      }
    }
  )

  watch(visible, (v) => emit('update:modelValue', v))

  function queryVisible(apiName: string) {
    if (props.hiddenQueryFields?.includes(apiName)) return false
    const field = props.fieldConfig.find((f) => f.apiName === apiName)
    return field ? field.showInQuery : true
  }

  function onNewPurchaseFocus() {
    if (!local.className) ElMessage.warning('请先选择期次名称')
  }

  function emitApply() {
    emit('apply', cloneFilterState(local))
    visible.value = false
  }

  function emitReset() {
    Object.assign(local, createEmptyFilterState())
    emit('reset')
  }

  function emitSaveScenario() {
    const name = scenarioName.value.trim()
    if (!name) {
      ElMessage.warning('请填写场景名称')
      return
    }
    emit('save-scenario', name, cloneFilterState(local), props.editingScenarioId)
    if (!props.editingScenarioId) scenarioName.value = ''
    ElMessage.success(props.editingScenarioId ? '场景已更新' : '场景已保存')
  }
</script>

<style scoped lang="scss">
  .adv-body {
    display: flex;
    flex-direction: column;
    gap: 16px;
    height: 100%;
    overflow: auto;
  }

  .adv-form-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 12px 20px;
    align-items: flex-start;

    :deep(.el-form-item) {
      margin-bottom: 0;
    }
  }

  .save-panel {
    padding: 12px 14px;
    background: var(--el-fill-color-light);
    border-radius: 8px;

    &__title {
      margin-bottom: 8px;
      font-size: 13px;
      font-weight: 600;
    }
  }

  .save-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  .save-hint {
    margin: 8px 0 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .adv-footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
    width: 100%;
  }
</style>

<style lang="scss">
  .adv-drawer-top.el-drawer.ttb {
    .el-drawer__body {
      padding: 12px 20px 8px;
    }

    .el-drawer__footer {
      padding: 12px 20px 16px;
      border-top: 1px solid var(--el-border-color-lighter);
    }
  }
</style>
