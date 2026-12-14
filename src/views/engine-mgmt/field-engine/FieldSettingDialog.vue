<template>
  <!-- 字段设置弹窗：母版 / 页面实例共用（覆盖 PRD 19 项） -->
  <ElDialog
    :model-value="visible"
    :title="title"
    width="1280px"
    top="3vh"
    destroy-on-close
    class="field-setting-dialog"
    @update:model-value="emitVisible"
  >
    <div v-if="!readonly" class="setting-toolbar">
      <ElButton type="primary" :icon="Plus" @click="addField">新增字段</ElButton>
      <span class="tip">切换 UI 类型将带出默认列宽、值省略与行高；可筛选字段请点「筛选设置」</span>
    </div>
    <div class="setting-table-wrap">
      <ElTable :data="localFields" border height="540" row-key="id">
        <ElTableColumn label="排序" width="88" align="center" fixed>
          <template #default="{ row, $index }">
            <template v-if="readonly">{{ row.sort }}</template>
            <div v-else class="sort-cell">
              <ElButton link type="primary" :disabled="$index === 0" @click="moveRow($index, -1)">
                上
              </ElButton>
              <ElButton
                link
                type="primary"
                :disabled="$index === localFields.length - 1"
                @click="moveRow($index, 1)"
              >
                下
              </ElButton>
            </div>
          </template>
        </ElTableColumn>
        <ElTableColumn label="字段名称" min-width="110" fixed>
          <template #default="{ row }">
            <ElInput v-if="!readonly" v-model="row.fieldName" maxlength="50" />
            <span v-else>{{ row.fieldName }}</span>
          </template>
        </ElTableColumn>
        <ElTableColumn label="字段标识" min-width="110">
          <template #default="{ row }">
            <ElInput v-if="!readonly" v-model="row.fieldKey" maxlength="50" />
            <span v-else>{{ row.fieldKey }}</span>
          </template>
        </ElTableColumn>
        <ElTableColumn label="列表显示" width="88" align="center">
          <template #default="{ row }">
            <ElSwitch v-model="row.showInList" :disabled="readonly" />
          </template>
        </ElTableColumn>
        <ElTableColumn label="隐藏" width="72" align="center">
          <template #default="{ row }">
            <ElSwitch v-model="row.hidden" :disabled="readonly" />
          </template>
        </ElTableColumn>
        <ElTableColumn label="锁定" width="100">
          <template #default="{ row }">
            <ElSelect v-if="!readonly" v-model="row.lock" style="width: 100%">
              <ElOption label="无" value="none" />
              <ElOption label="左侧" value="left" />
              <ElOption label="右侧" value="right" />
            </ElSelect>
            <span v-else>{{ lockLabel(row.lock) }}</span>
          </template>
        </ElTableColumn>
        <ElTableColumn label="对齐" width="90">
          <template #default="{ row }">
            <ElSelect v-if="!readonly" v-model="row.align" style="width: 100%">
              <ElOption label="左" value="left" />
              <ElOption label="右" value="right" />
            </ElSelect>
            <span v-else>{{ row.align === 'right' ? '右' : '左' }}</span>
          </template>
        </ElTableColumn>
        <ElTableColumn label="UI类型" width="130">
          <template #default="{ row }">
            <ElSelect
              v-if="!readonly"
              :model-value="row.uiType"
              style="width: 100%"
              @change="(v) => onUiTypeChange(row, String(v))"
            >
              <ElOption
                v-for="opt in FIELD_UI_TYPE_OPTIONS"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </ElSelect>
            <span v-else>{{ uiTypeLabel(row.uiType) }}</span>
          </template>
        </ElTableColumn>
        <ElTableColumn label="列宽" width="100">
          <template #default="{ row }">
            <ElInputNumber
              v-if="!readonly"
              v-model="row.columnWidth"
              :min="40"
              :max="800"
              controls-position="right"
              style="width: 88px"
            />
            <span v-else>{{ row.columnWidth }}</span>
          </template>
        </ElTableColumn>
        <ElTableColumn label="值省略" width="80" align="center">
          <template #default="{ row }">
            <ElSwitch
              v-model="row.valueEllipsis"
              :disabled="readonly"
              @change="() => onEllipsisChange(row)"
            />
          </template>
        </ElTableColumn>
        <ElTableColumn label="值行高" width="100">
          <template #default="{ row }">
            <ElInputNumber
              v-if="!readonly"
              v-model="row.valueRowHeight"
              :min="1"
              :max="10"
              :disabled="!row.valueEllipsis"
              controls-position="right"
              style="width: 88px"
            />
            <span v-else>{{ row.valueRowHeight }}</span>
          </template>
        </ElTableColumn>
        <ElTableColumn label="值提示" width="80" align="center">
          <template #default="{ row }">
            <ElSwitch v-model="row.valueTooltip" :disabled="readonly || !row.valueEllipsis" />
          </template>
        </ElTableColumn>
        <ElTableColumn label="字段提示" min-width="120">
          <template #default="{ row }">
            <ElInput v-if="!readonly" v-model="row.fieldTip" maxlength="200" />
            <span v-else>{{ row.fieldTip || '—' }}</span>
          </template>
        </ElTableColumn>
        <ElTableColumn label="可筛选" width="80" align="center">
          <template #default="{ row }">
            <ElSwitch
              v-model="row.filterable"
              :disabled="readonly"
              @change="() => onFilterableChange(row)"
            />
          </template>
        </ElTableColumn>
        <ElTableColumn label="筛选" width="100" fixed="right">
          <template #default="{ row }">
            <ElButton link type="primary" :disabled="!row.filterable" @click="openFilter(row)">
              {{ readonly ? '查看' : '设置' }}
            </ElButton>
          </template>
        </ElTableColumn>
        <ElTableColumn v-if="!readonly" label="操作" width="72" fixed="right">
          <template #default="{ $index }">
            <ElButton link type="danger" @click="removeRow($index)">删除</ElButton>
          </template>
        </ElTableColumn>
      </ElTable>
    </div>
    <template #footer>
      <ElButton @click="emitVisible(false)">{{ readonly ? '关闭' : '取消' }}</ElButton>
      <ElButton v-if="!readonly" type="primary" :loading="saving" @click="handleSave"
        >保存</ElButton
      >
    </template>

    <FilterSettingDialog
      v-model:visible="filterVisible"
      :field="filterTarget"
      :readonly="readonly"
      @confirm="onFilterConfirm"
    />
  </ElDialog>
</template>

<script setup lang="ts">
  import { Plus } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { ref, watch } from 'vue'
  import { createFieldId } from '@/api/field-engine'
  import type { FieldSetting, FieldUiType } from '@/types/field-engine'
  import { FIELD_UI_TYPE_OPTIONS, getUiTypeDefaults } from '@/types/field-engine'
  import FilterSettingDialog from './FilterSettingDialog.vue'

  const props = withDefaults(
    defineProps<{
      visible: boolean
      title?: string
      fields: FieldSetting[]
      readonly?: boolean
      saving?: boolean
    }>(),
    {
      title: '字段设置',
      readonly: false,
      saving: false
    }
  )

  const emit = defineEmits<{
    'update:visible': [boolean]
    save: [FieldSetting[]]
  }>()

  const localFields = ref<FieldSetting[]>([])
  const filterVisible = ref(false)
  const filterTarget = ref<FieldSetting | null>(null)

  watch(
    () => [props.visible, props.fields] as const,
    ([vis]) => {
      if (vis) {
        localFields.value = props.fields.map((f) => ({ ...f })).sort((a, b) => a.sort - b.sort)
      }
    },
    { immediate: true }
  )

  function emitVisible(val: boolean) {
    emit('update:visible', val)
  }

  function lockLabel(lock: FieldSetting['lock']) {
    if (lock === 'left') return '左侧'
    if (lock === 'right') return '右侧'
    return '无'
  }

  function uiTypeLabel(uiType: FieldUiType) {
    return FIELD_UI_TYPE_OPTIONS.find((o) => o.value === uiType)?.label || uiType
  }

  function onUiTypeChange(row: FieldSetting, uiTypeRaw: string) {
    const uiType = uiTypeRaw as FieldUiType
    row.uiType = uiType
    const defaults = getUiTypeDefaults(uiType)
    row.columnWidth = defaults.columnWidth
    row.valueEllipsis = defaults.valueEllipsis
    row.valueRowHeight = defaults.valueRowHeight
    row.valueTooltip = defaults.valueEllipsis
  }

  function onEllipsisChange(row: FieldSetting) {
    if (row.valueEllipsis) {
      row.valueRowHeight = Math.max(row.valueRowHeight || 1, 2)
      row.valueTooltip = true
    } else {
      row.valueRowHeight = 1
      row.valueTooltip = false
    }
  }

  function onFilterableChange(row: FieldSetting) {
    if (!row.filterable) {
      row.filterType = 'none'
      row.filterKey = ''
      row.filterValueApi = false
      row.filterOptions = ''
      row.filterAdvanced = ''
    } else if (row.filterType === 'none') {
      row.filterType = 'input'
      row.filterKey = row.fieldKey || ''
    }
  }

  function openFilter(row: FieldSetting) {
    filterTarget.value = row
    filterVisible.value = true
  }

  function onFilterConfirm(
    payload: Pick<
      FieldSetting,
      'filterType' | 'filterKey' | 'filterValueApi' | 'filterOptions' | 'filterAdvanced'
    >
  ) {
    if (!filterTarget.value) return
    Object.assign(filterTarget.value, payload)
  }

  function reSort() {
    localFields.value = localFields.value.map((f, i) => ({ ...f, sort: i + 1 }))
  }

  function moveRow(index: number, delta: number) {
    const target = index + delta
    if (target < 0 || target >= localFields.value.length) return
    const list = [...localFields.value]
    const [item] = list.splice(index, 1)
    list.splice(target, 0, item)
    localFields.value = list
    reSort()
  }

  async function addField() {
    try {
      const res = await createFieldId()
      const defaults = getUiTypeDefaults('short')
      localFields.value.push({
        id: res.data,
        fieldName: '',
        fieldKey: '',
        sort: localFields.value.length + 1,
        showInList: true,
        hidden: false,
        lock: 'none',
        align: 'left',
        uiType: 'short',
        columnWidth: defaults.columnWidth,
        valueEllipsis: defaults.valueEllipsis,
        valueRowHeight: defaults.valueRowHeight,
        valueTooltip: false,
        fieldTip: '',
        filterable: false,
        filterType: 'none',
        filterKey: '',
        filterValueApi: false,
        filterOptions: '',
        filterAdvanced: ''
      })
    } catch (error: any) {
      ElMessage.error(error.message || '新增字段失败')
    }
  }

  function removeRow(index: number) {
    localFields.value.splice(index, 1)
    reSort()
  }

  function handleSave() {
    for (const f of localFields.value) {
      if (!f.fieldName.trim()) {
        ElMessage.warning('请填写字段名称')
        return
      }
      if (!f.fieldKey.trim()) {
        ElMessage.warning('请填写字段标识')
        return
      }
      if (f.filterable && (!f.filterKey.trim() || f.filterType === 'none')) {
        ElMessage.warning(`「${f.fieldName}」已开启可筛选，请完善筛选设置`)
        return
      }
    }
    const nameSet = new Set<string>()
    const keySet = new Set<string>()
    for (const f of localFields.value) {
      if (nameSet.has(f.fieldName.trim())) {
        ElMessage.warning(`字段名称重复：${f.fieldName}`)
        return
      }
      if (keySet.has(f.fieldKey.trim())) {
        ElMessage.warning(`字段标识重复：${f.fieldKey}`)
        return
      }
      nameSet.add(f.fieldName.trim())
      keySet.add(f.fieldKey.trim())
    }
    reSort()
    emit(
      'save',
      localFields.value.map((f) => ({
        ...f,
        fieldName: f.fieldName.trim(),
        fieldKey: f.fieldKey.trim()
      }))
    )
  }
</script>

<style lang="scss" scoped>
  .setting-toolbar {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;

    .tip {
      color: var(--el-text-color-secondary);
      font-size: 13px;
    }
  }

  .setting-table-wrap {
    width: 100%;
  }

  .sort-cell {
    display: flex;
    justify-content: center;
    gap: 2px;
  }
</style>
