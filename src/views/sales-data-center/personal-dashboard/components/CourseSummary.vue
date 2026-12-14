<template>
  <ElCard shadow="never" class="section-card">
    <div class="section-title">课程过程摘要</div>
    <ElTable :data="rows" empty-text="暂无进行中期次">
      <ElTableColumn prop="termName" label="期次名称" min-width="160" show-overflow-tooltip />
      <ElTableColumn prop="headcount" label="负责人数" width="90" align="center" />
      <ElTableColumn prop="previewRate" label="预习完成率" width="100" align="center" />
      <ElTableColumn prop="attendRate" label="到课率" width="90" align="center" />
      <ElTableColumn prop="homeworkRate" label="作业提交率" width="100" align="center" />
      <ElTableColumn prop="openAccountRate" label="开户率" width="90" align="center" />
      <ElTableColumn label="操作" width="100" fixed="right">
        <template #default="{ row }">
          <ElButton link type="primary" @click="emit('open-course', row.termId)">课程详情</ElButton>
        </template>
      </ElTableColumn>
    </ElTable>
  </ElCard>
</template>

<script setup lang="ts">
  import type { CourseSummaryRow } from '@/types/sales-dashboard'

  defineProps<{ rows: CourseSummaryRow[] }>()
  const emit = defineEmits<{ 'open-course': [termId: number] }>()
  defineOptions({ name: 'PersonalCourseSummary' })
</script>

<style scoped lang="scss">
  .section-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 16px 20px;
    }
  }

  .section-title {
    margin-bottom: 12px;
    font-size: 15px;
    font-weight: 600;
  }
</style>
