<template>
  <ElDialog
    v-model="visible"
    title="检测到模板适用范围重叠"
    width="720px"
    append-to-body
    class="sop-overlap-dialog"
  >
    <p class="overlap-intro">
      以下模板与本模板的<strong> 5 项范围条件完全一致</strong>，会对同一批客户重复执行。
      系统只提示、不阻断，确认后可继续保存。
    </p>

    <div v-for="row in rows" :key="row.otherId" class="overlap-card">
      <div class="overlap-card__head">
        <span class="overlap-card__name">{{ row.otherName }}</span>
        <ElTag type="warning" size="small">高重叠</ElTag>
      </div>
      <table class="overlap-table">
        <thead>
          <tr>
            <th>比对项</th>
            <th>本模板</th>
            <th>该模板</th>
            <th class="overlap-table__result">结果</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="f in row.fields.filter((x) => x.group === 'scope')" :key="f.key">
            <td>{{ f.label }}</td>
            <td>{{ valueOf(row.otherId, f.key, 'self') }}</td>
            <td>{{ valueOf(row.otherId, f.key, 'other') }}</td>
            <td class="overlap-table__result">
              <ElTag :type="f.same ? 'danger' : 'success'" size="small">
                {{ f.same ? '一致' : '不同' }}
              </ElTag>
            </td>
          </tr>
        </tbody>
      </table>
      <p class="overlap-card__note">
        客户类条件（员工性别、圈选客户条件）与触发条件只影响提示档位，不参与高重叠判定。
      </p>
    </div>

    <template #footer>
      <ElButton @click="onCancel">返回修改</ElButton>
      <ElButton type="primary" @click="onConfirm">仍然保存</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { IntelliSopTemplate } from '@/types/intelligent-sop'
  import { describeTermScope, type SopOverlapResult } from '@/utils/intelligent-sop-template-overlap'

  defineOptions({ name: 'SopOverlapConfirmDialog' })

  const props = defineProps<{
    modelValue: boolean
    self: IntelliSopTemplate | null
    others: IntelliSopTemplate[]
    results: SopOverlapResult[]
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: boolean]
    confirm: []
    cancel: []
  }>()

  const visible = computed({
    get: () => props.modelValue,
    set: (v: boolean) => emit('update:modelValue', v)
  })

  const rows = computed(() => props.results.filter((r) => r.level === 'high'))

  function deptText(tpl?: IntelliSopTemplate | null) {
    if (!tpl) return '—'
    return tpl.scope.deptNames || tpl.scope.employeeLabels || '—'
  }

  function valueOf(_otherId: string, key: string, side: 'self' | 'other') {
    const tpl = side === 'self' ? props.self : props.others.find((o) => o.id === _otherId)
    if (!tpl) return '—'
    switch (key) {
      case 'courseType':
        return tpl.scope.courseType || '—'
      case 'termTypes':
        return (tpl.scope.termTypes || []).join('、') || '—'
      case 'termScope':
        return describeTermScope(tpl.scope)
      case 'isCompletedTerm':
        return tpl.scope.termCompletedState === 'completed' || tpl.scope.isCompletedTerm === 'yes'
          ? '已完期'
          : '未完期'
      case 'deptIds':
        return deptText(tpl)
      default:
        return '—'
    }
  }

  function onConfirm() {
    visible.value = false
    emit('confirm')
  }

  function onCancel() {
    visible.value = false
    emit('cancel')
  }
</script>

<style scoped lang="scss">
  .overlap-intro {
    margin: 0 0 12px;
    font-size: 13px;
    line-height: 1.7;
    color: var(--el-text-color-regular);
  }

  .overlap-card {
    padding: 12px 14px;
    margin-bottom: 12px;
    background: var(--el-fill-color-lighter);
    border-radius: 6px;

    &__head {
      display: flex;
      gap: 8px;
      align-items: center;
      margin-bottom: 8px;
    }

    &__name {
      font-size: 13px;
      font-weight: 600;
      color: var(--el-text-color-primary);
    }

    &__note {
      margin: 8px 0 0;
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }
  }

  .overlap-table {
    width: 100%;
    font-size: 12px;
    border-collapse: collapse;

    th,
    td {
      padding: 6px 8px;
      text-align: left;
      border-bottom: 1px solid var(--el-border-color-lighter);
    }

    th {
      font-weight: 500;
      color: var(--el-text-color-secondary);
    }

    &__result {
      width: 72px;
      text-align: center;
    }
  }
</style>
