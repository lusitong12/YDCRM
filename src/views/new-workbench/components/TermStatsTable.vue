<template>
  <ElTable
    v-loading="loading"
    :data="data"
    :max-height="520"
    class="term-stats-table"
  >
    <ElTableColumn prop="code" label="期次编码" width="100" fixed />
    <ElTableColumn label="期次名称" min-width="130" fixed>
      <template #default="{ row }">
        <ElButton v-if="nameClickable" link type="primary" @click="emit('name-click', row)">
          {{ row.name }}
        </ElButton>
        <span v-else>{{ row.name }}</span>
      </template>
    </ElTableColumn>
    <ElTableColumn v-if="showCourseType" prop="courseType" label="课程类型" width="110" />
    <ElTableColumn :label="headcountLabel" width="100" align="center">
      <template #default="{ row }">
        <ElButton link type="primary" @click="emit('metric-click', row, 'headcount')">
          {{ row.headcount }}
        </ElButton>
      </template>
    </ElTableColumn>
    <ElTableColumn label="S+级" width="72" align="center" class-name="level-col">
      <template #default="{ row }">
        <ElButton link type="primary" @click="emit('metric-click', row, 'levelSp')">
          {{ row.levelSp }}
        </ElButton>
      </template>
    </ElTableColumn>
    <ElTableColumn label="S级" width="72" align="center" class-name="level-col">
      <template #default="{ row }">
        <ElButton link type="primary" @click="emit('metric-click', row, 'levelS')">
          {{ row.levelS }}
        </ElButton>
      </template>
    </ElTableColumn>
    <ElTableColumn label="A级" width="72" align="center" class-name="level-col">
      <template #default="{ row }">
        <ElButton link type="primary" @click="emit('metric-click', row, 'levelA')">
          {{ row.levelA }}
        </ElButton>
      </template>
    </ElTableColumn>
    <ElTableColumn label="B级" width="72" align="center" class-name="level-col">
      <template #default="{ row }">
        <ElButton link type="primary" @click="emit('metric-click', row, 'levelB')">
          {{ row.levelB }}
        </ElButton>
      </template>
    </ElTableColumn>
    <ElTableColumn label="C级" width="72" align="center" class-name="level-col">
      <template #default="{ row }">
        <ElButton link type="primary" @click="emit('metric-click', row, 'levelC')">
          {{ row.levelC }}
        </ElButton>
      </template>
    </ElTableColumn>
    <ElTableColumn label="D级" width="72" align="center" class-name="level-col">
      <template #default="{ row }">
        <ElButton link type="primary" @click="emit('metric-click', row, 'levelD')">
          {{ row.levelD }}
        </ElButton>
      </template>
    </ElTableColumn>
    <ElTableColumn label="F级" width="72" align="center" class-name="level-col">
      <template #default="{ row }">
        <ElButton link type="primary" @click="emit('metric-click', row, 'levelF')">
          {{ row.levelF }}
        </ElButton>
      </template>
    </ElTableColumn>
    <ElTableColumn label="成交" width="72" align="center" class-name="level-col">
      <template #default="{ row }">
        <ElButton link type="primary" @click="emit('metric-click', row, 'dealCount')">
          {{ row.dealCount }}
        </ElButton>
      </template>
    </ElTableColumn>
    <ElTableColumn label="开发率" width="90" align="center">
      <template #default="{ row }">{{ formatDevelopRate(row.developRate) }}</template>
    </ElTableColumn>
    <ElTableColumn prop="classDayText" label="上课天数" width="110" />
    <ElTableColumn prop="salesStage" label="销售阶段" width="120" />
    <ElTableColumn prop="openCloseDate" label="开班/结班日期" width="150" />
    <ElTableColumn prop="todayClassTime" label="今日上课时间" width="170" />
    <ElTableColumn v-if="ownerMode === 'sales'" prop="salesName" label="负责销售" width="100" />
    <ElTableColumn :label="ownerLabel" min-width="160" show-overflow-tooltip>
      <template #default="{ row }">
        {{
          ownerMode === 'sales'
            ? row.deptPath
            : ownerMode === 'staff'
              ? row.salesName
              : row.deptPath
        }}
      </template>
    </ElTableColumn>
    <ElTableColumn v-if="showCourseDetailBtn" label="操作" fixed="right" width="100">
      <template #default="{ row }">
        <ElButton link type="primary" @click="emit('course-detail', row)">课程详情</ElButton>
      </template>
    </ElTableColumn>
  </ElTable>
</template>

<script setup lang="ts">
  import type { TermStatsRow } from '@/types/term-stats'

  defineOptions({ name: 'TermStatsTable' })

  withDefaults(
    defineProps<{
      data: TermStatsRow[]
      loading?: boolean
      showCourseType?: boolean
      nameClickable?: boolean
      showCourseDetailBtn?: boolean
      ownerMode?: 'sales' | 'dept' | 'group' | 'team' | 'staff'
      ownerLabel?: string
      headcountLabel?: string
    }>(),
    {
      loading: false,
      showCourseType: false,
      nameClickable: true,
      showCourseDetailBtn: false,
      ownerMode: 'sales',
      ownerLabel: '所属部门',
      headcountLabel: '负责人数'
    }
  )

  const emit = defineEmits<{
    'name-click': [row: TermStatsRow]
    'metric-click': [row: TermStatsRow, field: string]
    'course-detail': [row: TermStatsRow]
  }>()

  function formatDevelopRate(v: number) {
    return `${(v * 100).toFixed(0)}%`
  }
</script>

<style scoped lang="scss">
  .term-stats-table {
    :deep(.level-col) {
      background: #fff1f0;
    }

    :deep(th.level-col) {
      background: #ffe4e1 !important;
    }
  }
</style>
