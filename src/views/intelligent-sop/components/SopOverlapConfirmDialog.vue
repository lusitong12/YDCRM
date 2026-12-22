<template>
  <ElDialog
    v-model="visible"
    title="用户范围重合提醒"
    width="720px"
    append-to-body
    class="sop-overlap-dialog"
  >
    <p class="overlap-intro">
      和<strong>{{ overlapNames }}</strong>用户范围重合，满足条件都会执行，是否保存？
      系统只提示、不阻断、不限流，确认后照常保存。
    </p>

    <div v-for="row in rows" :key="row.otherId" class="overlap-card">
      <div class="overlap-card__head">
        <span class="overlap-card__name">{{ row.otherName }}</span>
        <ElTag :type="row.level === 'high' ? 'danger' : 'warning'" size="small">
          {{ row.level === 'high' ? '高重叠' : '用户范围重合' }}
        </ElTag>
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
        满足各自条件的客户会分别生成并发送，不做跨模板限流；本提示不影响保存与执行。
      </p>
    </div>

    <template #footer>
      <ElButton @click="onCancel">返回修改</ElButton>
      <ElButton type="primary" @click="onConfirm">确认保存</ElButton>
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

  const rows = computed(() => props.results)
  const overlapNames = computed(() => rows.value.map((r) => `「${r.otherName}」`).join('、'))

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
