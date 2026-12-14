<template>
  <ElCard shadow="never" class="filter-card">
    <div class="filter-shell">
      <div class="filter-row filter-row--primary">
        <ElSelect v-model="draft.roundTypes" multiple collapse-tags placeholder="轮次类别" class="w-140">
          <ElOption label="三升六" value="三升六" />
          <ElOption label="六升八" value="六升八" />
          <ElOption label="八升十" value="八升十" />
        </ElSelect>
        <ElSelect v-model="draft.classNames" multiple collapse-tags clearable placeholder="班次" class="w-160">
          <ElOption v-for="c in classOptions" :key="c" :label="c" :value="c" />
        </ElSelect>
        <ElDatePicker
          v-model="sellRange"
          type="daterange"
          value-format="YYYY-MM-DD"
          range-separator="至"
          start-placeholder="售卖开始"
          end-placeholder="售卖结束"
          class="w-range"
        />
        <ElSelect v-model="draft.classStatus" class="w-120">
          <ElOption label="全部状态" value="全部" />
          <ElOption label="理念期" value="理念期" />
          <ElOption label="售卖期" value="售卖期" />
          <ElOption label="已完班" value="已完班" />
        </ElSelect>
        <ElSelect v-model="draft.classRoles" multiple collapse-tags clearable placeholder="主班/分流" class="w-130">
          <ElOption label="主班" value="主班" />
          <ElOption label="分流班" value="分流班" />
        </ElSelect>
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
          <ElOption v-for="item in visibleDepts" :key="item.id" :label="item.name" :value="item.id" />
        </ElSelect>
        <ElSelect
          :model-value="model.groupId"
          clearable
          filterable
          placeholder="选择组"
          class="org-picker"
          @update:model-value="onGroup"
        >
          <ElOption v-for="item in visibleGroups" :key="item.id" :label="item.name" :value="item.id" />
        </ElSelect>
        <ElSelect
          :model-value="model.teamId"
          clearable
          filterable
          placeholder="选择小组"
          class="org-picker"
          @update:model-value="onTeam"
        >
          <ElOption v-for="item in visibleTeams" :key="item.id" :label="item.name" :value="item.id" />
        </ElSelect>
        <ElSelect
          :model-value="model.staffId"
          clearable
          filterable
          placeholder="选择员工"
          class="org-picker"
          @update:model-value="onStaff"
        >
          <ElOption v-for="item in visibleStaffs" :key="item.id" :label="item.name" :value="item.id" />
        </ElSelect>
        <ElCheckbox v-model="draft.coreOnly">仅核心指标</ElCheckbox>
        <div class="spacer" />
        <ElButton @click="emit('reset')">重置</ElButton>
        <ElButton type="primary" @click="onSearch">查询</ElButton>
      </div>
      <div class="filter-row filter-row--dimension">
        <ElRadioGroup :model-value="dimension" class="dim-tabs" @update:model-value="onDimension">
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
  import { computed, reactive, watch } from 'vue'
  import type {
    DimensionCenterItem,
    DimensionDeptItem,
    DimensionGroupItem,
    DimensionStaffItem,
    DimensionTeamItem,
    SalesDimension
  } from '@/types/new-purchase-dimension-stats'
  import type { UpgradeBoardFilter } from '@/types/upgrade-dashboard'
  import type { UpgradeClassStatus, UpgradeRoundType } from '@/types/upgrade-wiki-metrics'

  const props = defineProps<{
    model: UpgradeBoardFilter
    dimension: SalesDimension
    centers: DimensionCenterItem[]
    depts: DimensionDeptItem[]
    groups: DimensionGroupItem[]
    teams: DimensionTeamItem[]
    staffs: DimensionStaffItem[]
  }>()
  const emit = defineEmits<{
    'update:model': [UpgradeBoardFilter]
    'update:dimension': [SalesDimension]
    search: []
    reset: []
  }>()

  const classOptions = ['量化六13班', '量化六12/1班', '量化八新5班']

  const draft = reactive({
    roundTypes: [...props.model.roundTypes],
    classNames: [...props.model.classNames],
    classStatus: props.model.classStatus,
    classRoles: [...props.model.classRoles],
    coreOnly: props.model.coreOnly
  })

  const sellRange = computed({
    get: () =>
      props.model.sellRangeStart && props.model.sellRangeEnd
        ? [props.model.sellRangeStart, props.model.sellRangeEnd]
        : null,
    set: (val: [string, string] | null) => {
      emit('update:model', {
        ...props.model,
        sellRangeStart: val?.[0] ?? null,
        sellRangeEnd: val?.[1] ?? null
      })
    }
  })

  const visibleDepts = computed(() => {
    let list = props.depts
    if (props.model.centerId) list = list.filter((item) => item.centerId === props.model.centerId)
    return list
  })

  const visibleGroups = computed(() => {
    let list = props.groups
    if (props.model.centerId) list = list.filter((item) => item.centerId === props.model.centerId)
    if (props.model.deptId) list = list.filter((item) => item.deptId === props.model.deptId)
    return list
  })

  const visibleTeams = computed(() => {
    let list = props.teams
    if (props.model.centerId) list = list.filter((item) => item.centerId === props.model.centerId)
    if (props.model.deptId) list = list.filter((item) => item.deptId === props.model.deptId)
    if (props.model.groupId) list = list.filter((item) => item.groupId === props.model.groupId)
    return list
  })

  const visibleStaffs = computed(() => {
    let list = props.staffs
    if (props.model.centerId) list = list.filter((item) => item.centerId === props.model.centerId)
    if (props.model.deptId) list = list.filter((item) => item.deptId === props.model.deptId)
    if (props.model.groupId) list = list.filter((item) => item.groupId === props.model.groupId)
    if (props.model.teamId) list = list.filter((item) => item.teamId === props.model.teamId)
    return list
  })

  function patch(partial: Partial<UpgradeBoardFilter>) {
    emit('update:model', { ...props.model, ...partial })
  }

  function cascadeOrg(partial: Partial<UpgradeBoardFilter>) {
    const next = { ...props.model, ...partial }
    if (partial.centerId !== undefined && partial.centerId !== props.model.centerId) {
      next.deptId = null
      next.groupId = null
      next.teamId = null
      next.staffId = null
    }
    if (partial.deptId !== undefined && partial.deptId !== props.model.deptId) {
      next.groupId = null
      next.teamId = null
      next.staffId = null
    }
    if (partial.groupId !== undefined && partial.groupId !== props.model.groupId) {
      next.teamId = null
      next.staffId = null
    }
    if (partial.teamId !== undefined && partial.teamId !== props.model.teamId) {
      next.staffId = null
    }
    emit('update:model', next)
  }

  function onCenter(value: string | null) {
    cascadeOrg({ centerId: value })
  }

  function onDept(value: string | null) {
    cascadeOrg({ deptId: value })
  }

  function onGroup(value: string | null) {
    cascadeOrg({ groupId: value })
  }

  function onTeam(value: string | null) {
    cascadeOrg({ teamId: value })
  }

  function onStaff(value: string | null) {
    patch({ staffId: value })
  }

  function onDimension(value: string | number | boolean | undefined) {
    emit('update:dimension', String(value) as SalesDimension)
  }

  function onSearch() {
    patch({
      roundTypes: draft.roundTypes as UpgradeRoundType[],
      classNames: [...draft.classNames],
      classStatus: draft.classStatus as UpgradeClassStatus | '全部',
      classRoles: [...draft.classRoles],
      coreOnly: draft.coreOnly
    })
    emit('search')
  }

  watch(
    () => props.model,
    (m) => {
      draft.roundTypes = [...m.roundTypes]
      draft.classNames = [...m.classNames]
      draft.classStatus = m.classStatus
      draft.classRoles = [...m.classRoles]
      draft.coreOnly = m.coreOnly
    },
    { deep: true }
  )
</script>

<style scoped lang="scss">
  .filter-card {
    border: none !important;
    border-radius: 12px;
  }

  .filter-shell {
    padding: 12px 20px;
  }

  .filter-row {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    align-items: center;
  }

  .filter-row--dimension {
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px solid var(--el-border-color-lighter);
  }

  .spacer {
    flex: 1;
  }

  .w-120 {
    width: 120px;
  }

  .w-130 {
    width: 130px;
  }

  .w-140 {
    width: 140px;
  }

  .w-160 {
    width: 160px;
  }

  .w-range {
    max-width: 280px;
  }

  .org-picker {
    width: 132px;
  }

  .dim-tabs {
    flex-wrap: wrap;
  }
</style>