<template>
  <div class="stage-editor">
    <div class="toolbar">
      <template v-if="!readonly">
        <ElButton type="primary" @click="addRow">新增阶段</ElButton>
        <ElButton :disabled="!checked.length" @click="removeChecked">删除阶段</ElButton>
      </template>
      <span class="total">总周期：{{ totalDays }} 天</span>
    </div>

    <ElTable
      :data="model"
      row-key="uid"
      @selection-change="(rows: StageLine[]) => (checked = rows)"
    >
      <ElTableColumn v-if="!readonly" type="selection" width="48" />
      <ElTableColumn v-if="!readonly" label="排序" width="100" align="center">
        <template #default="{ $index }">
          <ElButton link :disabled="$index === 0" @click="move($index, -1)">上移</ElButton>
          <ElButton
            link
            :disabled="$index >= model.length - 1"
            @click="move($index, 1)"
          >
            下移
          </ElButton>
        </template>
      </ElTableColumn>
      <ElTableColumn type="index" label="序号" width="64" align="center" />
      <ElTableColumn label="阶段" min-width="180">
        <template #default="{ row }">
          <ElSelect
            v-if="!readonly"
            v-model="row.stageId"
            filterable
            placeholder="请选择"
            style="width: 100%"
            @change="(id: number) => onStageChange(row, id)"
          >
            <ElOption v-for="s in stageOptions" :key="s.id" :label="s.name" :value="s.id" />
          </ElSelect>
          <span v-else>{{ row.stageName }}</span>
        </template>
      </ElTableColumn>
      <ElTableColumn label="周期（天）" width="140">
        <template #default="{ row }">
          <ElInputNumber
            v-if="!readonly"
            v-model="row.days"
            :min="1"
            :max="999"
            controls-position="right"
            style="width: 110px"
          />
          <span v-else>{{ row.days }}</span>
        </template>
      </ElTableColumn>
      <ElTableColumn v-if="showTime" label="开始时间" min-width="170">
        <template #default="{ row }">{{ row.startTime || '-' }}</template>
      </ElTableColumn>
      <ElTableColumn v-if="showTime" label="结束时间" min-width="170">
        <template #default="{ row }">{{ row.endTime || '-' }}</template>
      </ElTableColumn>
      <ElTableColumn v-if="!readonly" label="操作" width="80" fixed="right">
        <template #default="{ $index }">
          <ElButton
            v-if="model.length > 1 && $index < model.length - 1"
            link
            type="danger"
            @click="removeAt($index)"
          >
            删除
          </ElButton>
        </template>
      </ElTableColumn>
    </ElTable>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import type { CourseStageItem, StageLine } from '@/types/period-class'

  const props = withDefaults(
    defineProps<{
      modelValue: StageLine[]
      stageOptions: CourseStageItem[]
      readonly?: boolean
      showTime?: boolean
    }>(),
    { readonly: false, showTime: false }
  )

  const emit = defineEmits<{ 'update:modelValue': [StageLine[]] }>()

  const model = computed({
    get: () => props.modelValue,
    set: (v) => emit('update:modelValue', v)
  })

  const checked = ref<StageLine[]>([])
  const totalDays = computed(() => model.value.reduce((s, r) => s + (Number(r.days) || 0), 0))

  function genUid() {
    return `s_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
  }

  function addRow() {
    if (model.value.length >= 20) return
    model.value = [...model.value, { uid: genUid(), stageId: null, stageName: '', days: 1 }]
  }

  function removeAt(index: number) {
    const next = [...model.value]
    next.splice(index, 1)
    model.value = next
  }

  function removeChecked() {
    const ids = new Set(checked.value.map((r) => r.uid))
    const next = model.value.filter((r) => !ids.has(r.uid))
    if (next.length) model.value = next
    checked.value = []
  }

  function move(index: number, delta: number) {
    const target = index + delta
    if (target < 0 || target >= model.value.length) return
    const next = [...model.value]
    const [item] = next.splice(index, 1)
    next.splice(target, 0, item)
    model.value = next
  }

  function onStageChange(row: StageLine, id: number) {
    const st = props.stageOptions.find((s) => s.id === id)
    row.stageName = st?.name || ''
  }
</script>

<style scoped lang="scss">
  .toolbar {
    display: flex;
    align-items: center;
    margin-bottom: 12px;
  }

  .toolbar .el-button + .el-button {
    margin-left: 12px;
  }

  .total {
    margin-left: 16px;
    color: var(--el-text-color-regular);
  }
</style>
