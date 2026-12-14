<template>
  <ElDialog
    :model-value="visible"
    :title="form.id ? '编辑意向分层' : '新增意向分层'"
    width="1060px"
    top="4vh"
    destroy-on-close
    class="intent-layer-dialog"
    @update:model-value="emit('update:visible', $event)"
  >
    <ElForm ref="formRef" :model="form" :rules="rules" label-width="100px" class="intent-form">
      <div class="basic-row">
        <ElFormItem label="意向标签" prop="tagName" class="basic-item">
          <ElSelect v-model="form.tagName" filterable style="width: 100%">
            <ElOption v-for="t in tagOptions" :key="t" :label="t" :value="t" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="所属SOP" prop="sopId" class="basic-item">
          <ElSelect v-model="form.sopId" style="width: 100%" @change="onSopChange">
            <ElOption v-for="s in sopOptions" :key="s.id" :label="s.name" :value="s.id" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="所属阶段" prop="stageId" class="basic-item">
          <ElSelect v-model="form.stageId" clearable style="width: 100%">
            <ElOption v-for="s in dialogStages" :key="s.id" :label="s.name" :value="s.id" />
          </ElSelect>
        </ElFormItem>
      </div>

      <ElFormItem label="标签颜色" prop="color">
        <div class="color-swatches">
          <button
            v-for="c in INTENT_COLOR_SWATCHES"
            :key="c"
            type="button"
            class="swatch"
            :class="{ active: form.color === c }"
            :style="{ background: c }"
            @click="form.color = c"
          />
        </div>
      </ElFormItem>

      <ElFormItem label="意向标签备注">
        <ElInput
          v-model="form.remark"
          type="textarea"
          :rows="2"
          maxlength="200"
          show-word-limit
          placeholder="选填"
        />
      </ElFormItem>

      <div class="section-title">用户条件</div>
      <div class="builder">
        <aside class="metric-lib">
          <div v-for="cat in METRIC_CATALOG" :key="cat.name" class="metric-cat">
            <div class="metric-cat__title">{{ cat.name }}</div>
            <button
              v-for="m in cat.items"
              :key="m.key"
              type="button"
              class="metric-item"
              @click="addMetric(m.key)"
            >
              <span>{{ m.label }}</span>
              <ElIcon><Plus /></ElIcon>
            </button>
          </div>
        </aside>

        <div class="rule-panel">
          <template v-if="groups.length">
            <div v-for="(group, gIndex) in groups" :key="group.id" class="group-wrap">
              <div v-if="gIndex > 0" class="logic-between">
                <span class="logic-tag and">且</span>
              </div>
              <div class="group-box" :class="{ active: activeGroupId === group.id }">
                <div class="group-head">
                  <span>条件组{{ gIndex + 1 }}</span>
                  <ElButton link type="danger" @click="removeGroup(gIndex)">删除</ElButton>
                </div>
                <div v-if="!group.rules.length" class="group-empty">从左侧点击指标添加到本组</div>
                <div
                  v-for="(rule, rIndex) in group.rules"
                  :key="rule.id"
                  class="rule-wrap"
                  @click="activeGroupId = group.id"
                >
                  <div v-if="rIndex > 0" class="logic-within">
                    <span class="logic-tag or">或</span>
                  </div>
                  <div class="rule-wrap__inner">
                    <IntentRuleEditor v-model:rule="group.rules[rIndex]" :ai-actions="aiActions" />
                    <ElButton
                      class="rule-remove"
                      link
                      type="danger"
                      @click.stop="removeRule(gIndex, rIndex)"
                    >
                      移除
                    </ElButton>
                  </div>
                </div>
              </div>
            </div>
          </template>
          <ElEmpty v-else description="请从左侧添加条件，或先新建条件组" :image-size="72" />
          <ElButton class="add-group-btn" @click="addGroup">+ 条件组</ElButton>
        </div>
      </div>
    </ElForm>

    <template #footer>
      <div class="dialog-footer">
        <ElButton @click="emit('update:visible', false)">取消</ElButton>
        <ElButton type="primary" :loading="saving" @click="handleSave">保存</ElButton>
      </div>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { Plus } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
  import { computed, reactive, ref, watch } from 'vue'
  import { fetchAiBehaviorList } from '@/api/ai-behavior'
  import { saveIntentLayer } from '@/api/sales-intent'
  import { emptyIntentCondition, type IntentConditionGroup, type IntentLayerItem } from '@/types/sales-intent'
  import {
    INTENT_COLOR_SWATCHES,
    METRIC_CATALOG,
    conditionsFromGroups,
    createEmptyGroup,
    createEmptyRule,
    groupsFromConditions,
    validateRuleAssociations
  } from './intent-layer-metrics'
  import IntentRuleEditor from './IntentRuleEditor.vue'

  const props = defineProps<{
    visible: boolean
    record?: IntentLayerItem | null
    sopOptions: Array<{ id: number; name: string }>
    stageOptions: Array<{ id: number; name: string; sopId: number }>
    tagOptions: string[]
  }>()

  const emit = defineEmits<{
    'update:visible': [value: boolean]
    saved: []
  }>()

  const formRef = ref<FormInstance>()
  const saving = ref(false)
  const activeGroupId = ref('')
  const aiActions = ref<string[]>([])
  const groups = ref<IntentConditionGroup[]>([])

  const form = reactive({
    id: 0,
    tagName: '',
    sopId: undefined as number | undefined,
    stageId: undefined as number | undefined,
    color: INTENT_COLOR_SWATCHES[0],
    remark: ''
  })

  const rules: FormRules = {
    tagName: [{ required: true, message: '请选择意向标签', trigger: 'change' }],
    sopId: [{ required: true, message: '请选择SOP', trigger: 'change' }],
    color: [{ required: true, message: '请选择颜色', trigger: 'change' }]
  }

  const dialogStages = computed(() =>
    props.stageOptions.filter((s) => !form.sopId || s.sopId === form.sopId)
  )

  function onSopChange() {
    form.stageId = undefined
  }

  function addGroup() {
    const g = createEmptyGroup()
    groups.value.push(g)
    activeGroupId.value = g.id
  }

  function removeGroup(index: number) {
    const removed = groups.value.splice(index, 1)[0]
    if (activeGroupId.value === removed?.id) {
      activeGroupId.value = groups.value[0]?.id || ''
    }
  }

  function ensureActiveGroup() {
    if (!groups.value.length) addGroup()
    if (!activeGroupId.value || !groups.value.some((g) => g.id === activeGroupId.value)) {
      activeGroupId.value = groups.value[groups.value.length - 1].id
    }
    return groups.value.find((g) => g.id === activeGroupId.value)!
  }

  function addMetric(metricKey: string) {
    ensureActiveGroup().rules.push(createEmptyRule(metricKey))
  }

  function removeRule(gIndex: number, rIndex: number) {
    groups.value[gIndex].rules.splice(rIndex, 1)
  }

  async function resetForm(row?: IntentLayerItem | null) {
    form.id = row?.id || 0
    form.tagName = row?.tagName || ''
    form.sopId = row?.sopId
    form.stageId = row?.stageId
    form.color = row?.color || INTENT_COLOR_SWATCHES[0]
    form.remark = row?.remark || ''
    if (row?.conditionGroups?.length) {
      groups.value = row.conditionGroups.map((g) => ({
        id: g.id,
        rules: g.rules.map((r) => ({ ...r }))
      }))
    } else {
      groups.value = groupsFromConditions(row?.conditions || emptyIntentCondition())
    }
    activeGroupId.value = groups.value[0]?.id || ''
    try {
      const res = await fetchAiBehaviorList({ page: 1, pageSize: 200 })
      aiActions.value = (res.data.list || [])
        .filter((i) => i.status === 'enabled')
        .map((i) => i.action)
    } catch {
      aiActions.value = []
    }
  }

  watch(
    () => [props.visible, props.record] as const,
    ([visible]) => {
      if (visible) resetForm(props.record)
    }
  )

  async function handleSave() {
    const valid = await formRef.value?.validate().catch(() => false)
    if (!valid || !form.sopId) return
    if (!groups.value.some((g) => g.rules.length)) {
      ElMessage.warning('请至少配置一条用户条件')
      return
    }
    for (const group of groups.value) {
      for (const rule of group.rules) {
        const err = validateRuleAssociations(rule)
        if (err) {
          ElMessage.warning(err)
          return
        }
      }
    }
    if (form.id) {
      try {
        await ElMessageBox.confirm('保存后，已产生的标签数据会更新，请谨慎操作！', '二次确认', {
          type: 'warning'
        })
      } catch {
        return
      }
    }
    saving.value = true
    try {
      await saveIntentLayer({
        id: form.id || undefined,
        tagName: form.tagName,
        sopId: form.sopId,
        stageId: form.stageId,
        color: form.color,
        remark: form.remark,
        conditionGroups: groups.value.map((g) => ({
          id: g.id,
          rules: g.rules.map((r) => ({ ...r }))
        })),
        conditions: conditionsFromGroups(groups.value)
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
</script>

<style lang="scss" scoped>
  @use './IntentLayerFormDialog.scss';
</style>
