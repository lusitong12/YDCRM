<template>
  <ElDialog
    :model-value="visible"
    :title="dialogTitle"
    width="720px"
    destroy-on-close
    @update:model-value="emit('update:visible', $event)"
    @closed="emit('closed')"
  >
    <ElScrollbar max-height="65vh">
      <ElForm
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="110px"
        :disabled="mode === 'view'"
      >
        <ElFormItem label="策略名称" prop="name">
          <ElInput
            v-model="form.name"
            maxlength="50"
            show-word-limit
            placeholder="请输入策略名称"
          />
        </ElFormItem>

        <ElFormItem label="适用客户" prop="audienceTagIds">
          <div class="audience-block">
            <ElSwitch
              v-model="form.allAudience"
              active-text="全部客户"
              inactive-text="按意向标签"
              @change="onAudienceModeChange"
            />
            <ElSelect
              v-if="!form.allAudience"
              v-model="form.audienceTagIds"
              multiple
              filterable
              collapse-tags
              collapse-tags-tooltip
              placeholder="请选择意向标签"
              style="width: 100%; margin-top: 8px"
            >
              <ElOption v-for="t in intentOptions" :key="t.id" :label="t.name" :value="t.id" />
            </ElSelect>
          </div>
        </ElFormItem>

        <ElFormItem label="同步频率" prop="syncFrequency">
          <ElRadioGroup v-model="form.syncFrequency">
            <ElRadio v-for="(label, value) in SYNC_FREQUENCY_LABEL" :key="value" :value="value">
              {{ label }}
            </ElRadio>
          </ElRadioGroup>
        </ElFormItem>

        <ElFormItem label="适用部门" prop="deptIds">
          <ElSelect
            v-model="form.deptIds"
            multiple
            filterable
            collapse-tags
            collapse-tags-tooltip
            style="width: 100%"
            placeholder="请选择部门"
          >
            <ElOption v-for="d in deptOptions" :key="d.id" :label="d.name" :value="d.id" />
          </ElSelect>
        </ElFormItem>

        <ElFormItem label="企微路径" prop="paths">
          <ElCheckboxGroup v-model="form.paths">
            <ElCheckbox v-for="(label, value) in WECOM_PATH_LABEL" :key="value" :value="value">
              {{ label }}
            </ElCheckbox>
          </ElCheckboxGroup>
        </ElFormItem>

        <template v-if="form.paths.includes('remark')">
          <ElDivider content-position="left">备注配置</ElDivider>
          <ElFormItem label="同步字段" prop="remarkFields">
            <ElCheckboxGroup v-model="form.remarkFields">
              <ElCheckbox v-for="(label, value) in REMARK_FIELD_LABEL" :key="value" :value="value">
                {{ label }}
              </ElCheckbox>
            </ElCheckboxGroup>
          </ElFormItem>
          <ElFormItem label="更新规范" prop="remarkUpdateRule">
            <ElRadioGroup v-model="form.remarkUpdateRule">
              <ElRadio v-for="(label, value) in UPDATE_RULE_LABEL" :key="value" :value="value">
                {{ label }}
              </ElRadio>
            </ElRadioGroup>
          </ElFormItem>
        </template>

        <template v-if="form.paths.includes('description')">
          <ElDivider content-position="left">
            描述配置
            <ElTooltip content="员工有标签可见权限即可同步" placement="top">
              <ElIcon class="tip-icon"><QuestionFilled /></ElIcon>
            </ElTooltip>
          </ElDivider>
          <ElFormItem label="同步字段" prop="descFields">
            <ElCheckboxGroup v-model="form.descFields">
              <ElCheckbox v-for="(label, value) in DESC_FIELD_LABEL" :key="value" :value="value">
                {{ label }}
              </ElCheckbox>
            </ElCheckboxGroup>
          </ElFormItem>
          <ElFormItem label="更新规范" prop="descUpdateRule">
            <ElRadioGroup v-model="form.descUpdateRule">
              <ElRadio v-for="(label, value) in UPDATE_RULE_LABEL" :key="value" :value="value">
                {{ label }}
              </ElRadio>
            </ElRadioGroup>
          </ElFormItem>
        </template>

        <template v-if="form.paths.includes('tag')">
          <ElDivider content-position="left">标签配置</ElDivider>
          <ElFormItem label="同步标签" prop="tags">
            <div class="tag-block">
              <div v-if="form.tags.length" class="selected-tags">
                <div v-for="(tag, idx) in form.tags" :key="tag.id" class="tag-row">
                  <ElTag :type="tag.type === 'intent' ? 'warning' : 'info'" size="small">
                    {{ tag.type === 'intent' ? '意向' : '其他' }} · {{ tag.name }}
                  </ElTag>
                  <template v-if="mode !== 'view'">
                    <ElButton link type="primary" :disabled="idx === 0" @click="moveTag(idx, -1)">
                      上移
                    </ElButton>
                    <ElButton
                      link
                      type="primary"
                      :disabled="idx === form.tags.length - 1"
                      @click="moveTag(idx, 1)"
                    >
                      下移
                    </ElButton>
                    <ElButton link type="danger" @click="removeTag(idx)">移除</ElButton>
                  </template>
                </div>
              </div>
              <div v-else class="empty-tip">暂未选择标签</div>
              <ElButton v-if="mode !== 'view'" type="primary" link @click="tagDialogVisible = true">
                选择意向/其他标签
              </ElButton>
            </div>
          </ElFormItem>
        </template>

        <ElDivider content-position="left">策略有效期</ElDivider>
        <ElFormItem label="有效期" prop="validityType">
          <ElRadioGroup v-model="form.validityType">
            <ElRadio value="permanent">永久</ElRadio>
            <ElRadio value="custom">自定义</ElRadio>
          </ElRadioGroup>
        </ElFormItem>
        <ElFormItem v-if="form.validityType === 'custom'" label="起止时间" prop="dateRange">
          <ElDatePicker
            v-model="form.dateRange"
            type="datetimerange"
            value-format="YYYY-MM-DD HH:mm:ss"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            style="width: 100%"
          />
        </ElFormItem>
      </ElForm>
    </ElScrollbar>
    <template #footer>
      <ElButton @click="emit('update:visible', false)">{{
        mode === 'view' ? '关闭' : '取消'
      }}</ElButton>
      <ElButton v-if="mode !== 'view'" type="primary" :loading="saving" @click="handleSave">
        保存
      </ElButton>
    </template>

    <TagSelectDialog
      v-model:visible="tagDialogVisible"
      :selected="form.tags"
      @confirm="onTagsConfirm"
    />
  </ElDialog>
</template>

<script setup lang="ts">
  import { QuestionFilled } from '@element-plus/icons-vue'
  import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
  import { computed, onMounted, reactive, ref, watch } from 'vue'
  import {
    fetchWecomSyncStrategyDetail,
    fetchWecomSyncTagDict,
    saveWecomSyncStrategy
  } from '@/api/wecom-sync-engine'
  import {
    DESC_FIELD_LABEL,
    REMARK_FIELD_LABEL,
    SYNC_FREQUENCY_LABEL,
    UPDATE_RULE_LABEL,
    WECOM_PATH_LABEL,
    type DescField,
    type RemarkField,
    type SyncFrequency,
    type SyncTagItem,
    type TagDictItem,
    type UpdateRule,
    type ValidityType,
    type WecomPath
  } from '@/types/wecom-sync-engine'
  import TagSelectDialog from './TagSelectDialog.vue'

  const props = defineProps<{
    visible: boolean
    mode: 'create' | 'edit' | 'view'
    recordId?: number | null
    deptOptions: Array<{ id: string; name: string }>
  }>()

  const emit = defineEmits<{
    'update:visible': [value: boolean]
    closed: []
    saved: []
  }>()

  const formRef = ref<FormInstance>()
  const saving = ref(false)
  const tagDialogVisible = ref(false)
  const intentOptions = ref<TagDictItem[]>([])
  const form = reactive({
    id: 0,
    name: '',
    allAudience: true,
    audienceTagIds: [] as string[],
    syncFrequency: 'realtime' as SyncFrequency,
    deptIds: [] as string[],
    paths: [] as WecomPath[],
    remarkFields: [] as RemarkField[],
    remarkUpdateRule: 'overwrite' as UpdateRule,
    descFields: [] as DescField[],
    descUpdateRule: 'overwrite' as UpdateRule,
    tags: [] as SyncTagItem[],
    validityType: 'permanent' as ValidityType,
    dateRange: [] as string[]
  })

  const dialogTitle = computed(() => {
    if (props.mode === 'create') return '新增同步策略'
    if (props.mode === 'edit') return '编辑同步策略'
    return '查看同步策略'
  })

  const rules: FormRules = {
    name: [{ required: true, message: '请输入策略名称', trigger: 'blur' }],
    audienceTagIds: [
      {
        validator: (_r, _v, cb) => {
          if (!form.allAudience && !form.audienceTagIds.length) {
            cb(new Error('请选择适用客户意向标签'))
            return
          }
          cb()
        },
        trigger: 'change'
      }
    ],
    syncFrequency: [{ required: true, message: '请选择同步频率', trigger: 'change' }],
    deptIds: [
      { required: true, type: 'array', min: 1, message: '请选择适用部门', trigger: 'change' }
    ],
    paths: [
      { required: true, type: 'array', min: 1, message: '请选择企微路径', trigger: 'change' }
    ],
    remarkFields: [
      {
        validator: (_r, _v, cb) => {
          if (form.paths.includes('remark') && !form.remarkFields.length) {
            cb(new Error('请配置备注同步字段'))
            return
          }
          cb()
        },
        trigger: 'change'
      }
    ],
    descFields: [
      {
        validator: (_r, _v, cb) => {
          if (form.paths.includes('description') && !form.descFields.length) {
            cb(new Error('请配置描述同步字段'))
            return
          }
          cb()
        },
        trigger: 'change'
      }
    ],
    tags: [
      {
        validator: (_r, _v, cb) => {
          if (form.paths.includes('tag') && !form.tags.length) {
            cb(new Error('请选择同步标签'))
            return
          }
          cb()
        },
        trigger: 'change'
      }
    ],
    dateRange: [
      {
        validator: (_r, _v, cb) => {
          if (form.validityType !== 'custom') {
            cb()
            return
          }
          if (!form.dateRange?.length || form.dateRange.length < 2) {
            cb(new Error('请选择策略有效期起止时间'))
            return
          }
          cb()
        },
        trigger: 'change'
      }
    ]
  }

  function onAudienceModeChange() {
    if (form.allAudience) form.audienceTagIds = []
  }

  function resetForm() {
    form.id = 0
    form.name = ''
    form.allAudience = true
    form.audienceTagIds = []
    form.syncFrequency = 'realtime'
    form.deptIds = []
    form.paths = []
    form.remarkFields = []
    form.remarkUpdateRule = 'overwrite'
    form.descFields = []
    form.descUpdateRule = 'overwrite'
    form.tags = []
    form.validityType = 'permanent'
    form.dateRange = []
  }

  async function loadDetail(id: number) {
    const res = await fetchWecomSyncStrategyDetail(id)
    const data = res.data
    form.id = data.id
    form.name = data.name
    form.allAudience = !data.audienceTagIds?.length
    form.audienceTagIds = [...(data.audienceTagIds || [])]
    form.syncFrequency = data.syncFrequency
    form.deptIds = [...data.deptIds]
    form.paths = [...data.paths]
    form.remarkFields = [...data.remarkFields]
    form.remarkUpdateRule = data.remarkUpdateRule
    form.descFields = [...data.descFields]
    form.descUpdateRule = data.descUpdateRule
    form.tags = data.tags.map((t) => ({ ...t }))
    form.validityType = data.validityType
    form.dateRange =
      data.validityType === 'custom' && data.validFrom && data.validTo
        ? [data.validFrom, data.validTo]
        : []
  }

  function moveTag(index: number, delta: number) {
    const target = index + delta
    if (target < 0 || target >= form.tags.length) return
    const list = [...form.tags]
    const [item] = list.splice(index, 1)
    list.splice(target, 0, item)
    form.tags = list
  }

  function removeTag(index: number) {
    form.tags = form.tags.filter((_, i) => i !== index)
  }

  function onTagsConfirm(tags: SyncTagItem[]) {
    form.tags = tags.map((t) => ({ ...t }))
  }

  async function handleSave() {
    if (!formRef.value) return
    try {
      await formRef.value.validate()
    } catch {
      return
    }
    saving.value = true
    try {
      await saveWecomSyncStrategy({
        id: form.id || undefined,
        name: form.name.trim(),
        audienceTagIds: form.allAudience ? [] : [...form.audienceTagIds],
        syncFrequency: form.syncFrequency,
        deptIds: form.deptIds,
        paths: form.paths,
        remarkFields: form.remarkFields,
        remarkUpdateRule: form.remarkUpdateRule,
        descFields: form.descFields,
        descUpdateRule: form.descUpdateRule,
        tags: form.tags,
        validityType: form.validityType,
        validFrom: form.validityType === 'custom' ? form.dateRange[0] : null,
        validTo: form.validityType === 'custom' ? form.dateRange[1] : null
      })
      ElMessage.success('保存成功')
      emit('update:visible', false)
      emit('saved')
    } catch (error: any) {
      ElMessage.error(error.message || '保存失败')
    } finally {
      saving.value = false
    }
  }

  watch(
    () => props.visible,
    async (val) => {
      if (!val) {
        resetForm()
        return
      }
      resetForm()
      if ((props.mode === 'edit' || props.mode === 'view') && props.recordId) {
        try {
          await loadDetail(props.recordId)
        } catch (error: any) {
          ElMessage.error(error.message || '加载详情失败')
        }
      }
    }
  )

  onMounted(async () => {
    try {
      const res = await fetchWecomSyncTagDict('intent')
      intentOptions.value = res.data || []
    } catch {
      intentOptions.value = []
    }
  })
</script>

<style lang="scss" scoped>
  .tip-icon {
    margin-left: 4px;
    vertical-align: middle;
    color: var(--el-text-color-secondary);
    cursor: help;
  }
  .audience-block,
  .tag-block {
    width: 100%;
  }
  .selected-tags {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin-bottom: 8px;
  }
  .tag-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .empty-tip {
    color: var(--el-text-color-secondary);
    font-size: 13px;
    margin-bottom: 8px;
  }
</style>
