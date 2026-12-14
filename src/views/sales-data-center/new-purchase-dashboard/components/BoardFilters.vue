<template>
  <ElCard shadow="never" class="filter-card">
    <div class="filter-shell">
      <div class="filter-row filter-row--primary">
        <div class="filter-left">
          <ElTooltip :content="STAT_QUERY_SCOPE_TIP[model.queryScope]" placement="top">
            <ElSelect
              :model-value="model.queryScope"
              class="stat-scope-select"
              @update:model-value="onStatScope"
            >
              <ElOption
                v-for="item in STAT_SCOPE_OPTIONS"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </ElSelect>
          </ElTooltip>

          <div class="month-field">
            <ElDatePicker
              :model-value="model.statMonth"
              type="month"
              value-format="YYYY-MM"
              placeholder="选择月份"
              clearable
              class="month-picker"
              :disabled-date="disabledStatMonth"
              @update:model-value="onMonth"
            />
            <span v-if="monthCycleHint" class="month-cycle-hint">{{ monthCycleHint }}</span>
          </div>

          <ElSelect
            :model-value="model.centerId"
            clearable
            filterable
            placeholder="选择中心"
            class="org-picker"
            @update:model-value="onCenter"
          >
            <ElOption v-for="item in centers" :key="item.id" :label="item.name" :value="item.id" />
          </ElSelect>

          <ElSelect
            :model-value="model.deptId"
            clearable
            filterable
            placeholder="选择部门"
            class="org-picker"
            @update:model-value="onDept"
          >
            <ElOption
              v-for="item in visibleDepts"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </ElSelect>

          <ElSelect
            :model-value="model.groupId"
            clearable
            filterable
            placeholder="选择组"
            class="org-picker"
            @update:model-value="onGroup"
          >
            <ElOption
              v-for="item in visibleGroups"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </ElSelect>

          <ElSelect
            :model-value="model.teamId"
            clearable
            filterable
            placeholder="选择小组"
            class="org-picker"
            @update:model-value="onTeam"
          >
            <ElOption
              v-for="item in visibleTeams"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </ElSelect>

          <ElSelect
            :model-value="model.staffId"
            clearable
            filterable
            placeholder="选择员工"
            class="org-picker"
            @update:model-value="onStaff"
          >
            <ElOption
              v-for="item in visibleStaffs"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </ElSelect>

          <template v-if="isByTerm">
            <ElSelect
              :model-value="model.termId"
              clearable
              filterable
              placeholder="选择期次"
              class="term-picker"
              @update:model-value="onTerm"
            >
              <ElOption v-for="item in visibleTerms" :key="item.id" :label="item.name" :value="item.id" />
            </ElSelect>
            <ElSelect
              :model-value="model.termStatus"
              clearable
              placeholder="课程状态"
              class="status-picker"
              @update:model-value="onTermStatus"
            >
              <ElOption
                v-for="item in COURSE_STATUS_OPTIONS"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </ElSelect>
          </template>

          <div class="filter-checks">
            <ElTooltip :content="CHANNEL_DIMENSION_TIP" placement="top">
              <ElCheckbox
                :model-value="model.showChannelDimension"
                :disabled="!channelEnabled"
                @update:model-value="onChannelSplit"
              >
                区分渠道
              </ElCheckbox>
            </ElTooltip>
          </div>
        </div>
        <div class="filter-actions">
          <ElButton @click="emit('reset')">重置</ElButton>
          <ElButton type="primary" :icon="Search" @click="emit('search')">查询</ElButton>
        </div>
      </div>

      <div class="filter-row filter-row--dimension">
        <ElRadioGroup
          :model-value="dimension"
          class="dim-tabs"
          @update:model-value="onDimension"
        >
          <ElRadioButton value="center">中心</ElRadioButton>
          <ElRadioButton value="dept">部门</ElRadioButton>
          <ElRadioButton value="group">组</ElRadioButton>
          <ElRadioButton value="team">小组</ElRadioButton>
          <ElRadioButton value="staff">员工</ElRadioButton>
        </ElRadioGroup>
      </div>
    </div>
  </ElCard>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import type { CheckboxValueType } from 'element-plus'
  import { computed } from 'vue'
  import { TERM_COURSE_STATUS_LABEL } from '@/constants/term-course-status'
  import {
    STAT_QUERY_SCOPE_LABEL,
    STAT_QUERY_SCOPE_TIP
  } from '@/constants/new-purchase-dimension-stats'
  import { formatStatMonthCycleLabel, isStatMonthBeforeMin } from '@/constants/new-purchase-stat-month'
  import { CHANNEL_DIMENSION_TIP } from '@/constants/new-purchase-metric-tips'
  import type {
    DimensionCenterItem,
    DimensionDeptItem,
    DimensionDictItem,
    DimensionGroupItem,
    DimensionStaffItem,
    DimensionTeamItem,
    DimensionTermItem,
    PageStatFilter,
    SalesDimension,
    StatCaliber,
    StatQueryScope,
    TermCourseStatus
  } from '@/types/new-purchase-dimension-stats'

  const props = defineProps<{
    model: PageStatFilter
    terms: DimensionTermItem[]
    channels: DimensionDictItem[]
    centers: DimensionCenterItem[]
    depts: DimensionDeptItem[]
    groups: DimensionGroupItem[]
    teams: DimensionTeamItem[]
    staffs: DimensionStaffItem[]
    dimension: SalesDimension
    channelEnabled?: boolean
  }>()

  const emit = defineEmits<{
    patch: [value: Partial<PageStatFilter>]
    'update:dimension': [value: SalesDimension]
    search: []
    reset: []
  }>()

  const STAT_SCOPE_OPTIONS = (
    Object.entries(STAT_QUERY_SCOPE_LABEL) as [StatQueryScope, string][]
  ).map(([value, label]) => ({ value, label }))

  const COURSE_STATUS_OPTIONS = (
    Object.entries(TERM_COURSE_STATUS_LABEL) as [TermCourseStatus, string][]
  ).map(([value, label]) => ({ value, label }))

  const isByTerm = computed(() => props.model.queryScope === 'by_term')

  const monthCycleHint = computed(() =>
    props.model.statMonth ? formatStatMonthCycleLabel(props.model.statMonth) : ''
  )

  function disabledStatMonth(date: Date) {
    const ym = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    return isStatMonthBeforeMin(ym)
  }

  const visibleTerms = computed(() => {
    let list = props.terms
    if (props.model.statMonth) {
      list = list.filter((item) => item.anchorMonth === props.model.statMonth)
    }
    if (props.model.termStatus) {
      list = list.filter((item) => item.courseStatus === props.model.termStatus)
    }
    return list
  })

  const visibleDepts = computed(() => {
    let list = props.depts
    if (props.model.centerId) {
      list = list.filter((item) => item.centerId === props.model.centerId)
    }
    return list
  })

  const visibleGroups = computed(() => {
    let list = props.groups
    if (props.model.centerId) {
      list = list.filter((item) => item.centerId === props.model.centerId)
    }
    if (props.model.deptId) {
      list = list.filter((item) => item.deptId === props.model.deptId)
    }
    return list
  })

  const visibleTeams = computed(() => {
    let list = props.teams
    if (props.model.centerId) {
      list = list.filter((item) => item.centerId === props.model.centerId)
    }
    if (props.model.deptId) {
      list = list.filter((item) => item.deptId === props.model.deptId)
    }
    if (props.model.groupId) {
      list = list.filter((item) => item.groupId === props.model.groupId)
    }
    return list
  })

  const visibleStaffs = computed(() => {
    let list = props.staffs
    if (props.model.centerId) {
      list = list.filter((item) => item.centerId === props.model.centerId)
    }
    if (props.model.deptId) {
      list = list.filter((item) => item.deptId === props.model.deptId)
    }
    if (props.model.groupId) {
      list = list.filter((item) => item.groupId === props.model.groupId)
    }
    if (props.model.teamId) {
      list = list.filter((item) => item.teamId === props.model.teamId)
    }
    return list
  })

  function monthToRange(ym: string): { startDate: string; endDate: string } {
    const [y, m] = ym.split('-').map(Number)
    const lastDay = new Date(y, m, 0).getDate()
    const mm = String(m).padStart(2, '0')
    return {
      startDate: `${y}-${mm}-01`,
      endDate: `${y}-${mm}-${String(lastDay).padStart(2, '0')}`
    }
  }

  function syncTermDerived(partial: Partial<PageStatFilter> = {}): Partial<PageStatFilter> {
    const nextScope = partial.queryScope ?? props.model.queryScope
    const byTerm = nextScope === 'by_term'
    const statCaliber: StatCaliber = byTerm ? 'term_complete' : 'overall'
    return {
      ...partial,
      distinguishTerm: byTerm,
      statCaliber,
      termStatus: byTerm ? (partial.termStatus ?? props.model.termStatus) : null
    }
  }

  function onStatScope(value: StatQueryScope) {
    if (value === 'by_date_range') {
      emit('patch', syncTermDerived({
        queryScope: value,
        termId: null,
        termStatus: null
      }))
      return
    }
    const list = visibleTerms.value
    const termId =
      list.find((item) => item.id === props.model.termId)?.id ?? list[0]?.id ?? null
    emit('patch', syncTermDerived({ queryScope: value, termId }))
  }

  function onTerm(value: string | null) {
    emit('patch', syncTermDerived({ termId: value }))
  }

  function onTermStatus(value: TermCourseStatus | null) {
    const list = props.terms.filter((item) => {
      if (props.model.statMonth && item.anchorMonth !== props.model.statMonth) return false
      if (value && item.courseStatus !== value) return false
      return true
    })
    const termStillValid =
      Boolean(props.model.termId) && list.some((t) => t.id === props.model.termId)
    emit('patch', syncTermDerived({
      termStatus: value,
      termId: termStillValid ? props.model.termId : list[0]?.id ?? null
    }))
  }

  function onMonth(value: string | null) {
    if (value && isStatMonthBeforeMin(value)) {
      return
    }
    if (!value) {
      emit('patch', syncTermDerived({
        statMonth: null,
        startDate: null,
        endDate: null,
        termId: isByTerm.value ? visibleTerms.value[0]?.id ?? null : null
      }))
      return
    }
    const { startDate, endDate } = monthToRange(value)
    const termsInMonth = props.terms.filter((item) => item.anchorMonth === value)
    const termId =
      isByTerm.value && props.model.termId && termsInMonth.some((t) => t.id === props.model.termId)
        ? props.model.termId
        : termsInMonth[0]?.id ?? null
    emit('patch', syncTermDerived({
      statMonth: value,
      startDate,
      endDate,
      termId: isByTerm.value ? termId : props.model.termId
    }))
  }

  function onChannelSplit(value: CheckboxValueType) {
    emit('patch', { showChannelDimension: value === true })
  }

  function onCenter(value: string | null) {
    const keepDept =
      Boolean(props.model.deptId) &&
      props.depts.some(
        (d) => d.id === props.model.deptId && (!value || d.centerId === value)
      )
    emit('patch', {
      centerId: value,
      deptId: keepDept ? props.model.deptId : null,
      groupId: null,
      teamId: null,
      staffId: null
    })
  }

  function onDept(value: string | null) {
    const picked = value ? props.depts.find((d) => d.id === value) : null
    const staffStillValid =
      Boolean(props.model.staffId) &&
      props.staffs.some((s) => s.id === props.model.staffId && (!value || s.deptId === value))
    emit('patch', {
      deptId: value,
      centerId: picked?.centerId ?? props.model.centerId,
      groupId: null,
      teamId: null,
      staffId: staffStillValid ? props.model.staffId : null
    })
  }

  function onGroup(value: string | null) {
    const picked = value ? props.groups.find((g) => g.id === value) : null
    emit('patch', {
      groupId: value,
      centerId: picked?.centerId ?? props.model.centerId,
      deptId: picked?.deptId ?? props.model.deptId,
      teamId: null,
      staffId: null
    })
  }

  function onTeam(value: string | null) {
    const picked = value ? props.teams.find((t) => t.id === value) : null
    emit('patch', {
      teamId: value,
      centerId: picked?.centerId ?? props.model.centerId,
      deptId: picked?.deptId ?? props.model.deptId,
      groupId: picked?.groupId ?? props.model.groupId,
      staffId: null
    })
  }

  function onStaff(value: string | null) {
    const picked = value ? props.staffs.find((s) => s.id === value) : null
    emit('patch', {
      staffId: value,
      centerId: picked?.centerId ?? props.model.centerId,
      deptId: picked?.deptId ?? props.model.deptId,
      groupId: picked?.groupId ?? null,
      teamId: picked?.teamId ?? null
    })
    if (value) {
      emit('update:dimension', 'staff')
    }
  }

  function onDimension(value: string | number | boolean | undefined) {
    emit('update:dimension', value as SalesDimension)
  }
</script>

<style scoped lang="scss">
  .filter-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;
    flex-shrink: 0;

    :deep(.el-card__body) {
      padding: 0;
    }
  }

  .filter-shell {
    padding: 16px 20px 12px;
    background: var(--el-bg-color);
    border-radius: 12px;
  }

  .filter-row--primary {
    display: flex;
    flex-wrap: wrap;
    gap: 12px 16px;
    align-items: center;
    justify-content: space-between;
  }

  .filter-left {
    display: flex;
    flex: 1;
    flex-wrap: wrap;
    gap: 16px;
    align-items: center;
    min-width: 0;
  }

  .stat-scope-select {
    width: 140px;
  }

  .month-field {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  .month-picker,
  .term-picker,
  .org-picker {
    width: 200px;
  }

  .month-cycle-hint {
    max-width: 420px;
    font-size: 11px;
    line-height: 1.4;
    color: var(--el-text-color-secondary);
  }

  .status-picker {
    width: 132px;
  }

  .filter-checks {
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    align-items: center;
  }

  .filter-actions {
    display: flex;
    flex-shrink: 0;
    gap: 12px;
    align-items: center;
  }

  .filter-row--dimension {
    padding-top: 12px;
    margin-top: 12px;
    border-top: 1px solid var(--el-border-color-lighter);
  }

  .dim-tabs {
    :deep(.el-radio-button__inner) {
      min-width: 72px;
      padding: 8px 16px;
      background: transparent;
      border: none;
      border-radius: 0;
      box-shadow: none;
    }

    :deep(.el-radio-button__original-radio:checked + .el-radio-button__inner) {
      color: var(--el-color-primary);
      background: transparent;
      border-bottom: 2px solid var(--el-color-primary);
      box-shadow: none;
    }

    :deep(.el-radio-button:first-child .el-radio-button__inner),
    :deep(.el-radio-button:last-child .el-radio-button__inner) {
      border-radius: 0;
    }
  }
</style>
