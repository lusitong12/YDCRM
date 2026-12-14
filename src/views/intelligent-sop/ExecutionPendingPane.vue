<template>
  <div class="crm-list-page exec-pending">
    <ElAlert
      type="success"
      :closable="false"
      show-icon
      title="当日装配层：到达生成时刻后由「模板槽位+当日变量」装配草稿；经理在此审核，不接触执行配置模板。"
    />
    <ElCard shadow="never" class="table-card">
      <div class="table-container">
        <ElTable v-loading="loading" :data="list" height="100%">
          <ElTableColumn prop="groupName" label="组" width="100" />
          <ElTableColumn prop="strategyTag" label="今日策略" min-width="130" show-overflow-tooltip />
          <ElTableColumn prop="sopName" label="执行配置模板" min-width="120" show-overflow-tooltip />
          <ElTableColumn prop="orchestrationName" label="模板实例" width="120" show-overflow-tooltip />
          <ElTableColumn prop="preGenAt" label="生成" width="120" show-overflow-tooltip />
          <ElTableColumn prop="remindAt" label="提醒" width="110" />
          <ElTableColumn prop="planTime" label="计划发送" width="150" />
          <ElTableColumn prop="audienceSummary" label="客群" min-width="140" show-overflow-tooltip />
          <ElTableColumn label="状态" width="88">
            <template #default="{ row }">
              <ElTag :type="statusType(row.status)">{{ reviewLabel(row.status) }}</ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn label="操作" width="120" fixed="right">
            <template #default="{ row }">
              <ElButton v-if="row.status === 'pending'" link type="primary" @click="openReview(row)">审核发送</ElButton>
              <ElButton v-else link type="primary" @click="openReview(row)">查看</ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
    </ElCard>
    <DraftReviewDialog
      v-model="visible"
      :task="current"
      :edit-copy="editCopy"
      @regen="regen"
      @approve="approve"
      @send="send"
      @skip="skipToday"
    />
  </div>
</template>

<script setup lang="ts">
  import { onMounted, ref } from 'vue'
  import { ElMessage } from 'element-plus'
  import {
    approveIntelliSopExecution,
    fetchIntelliSopExecutions,
    regenerateIntelliSopCopy,
    sendIntelliSopExecution
  } from '@/api/intelligent-sop'
  import type { IntelliSopExecutionTask, ReviewStatus } from '@/types/intelligent-sop'
  import { REVIEW_STATUS_LABEL } from '@/types/intelligent-sop'
  import DraftReviewDialog from './components/DraftReviewDialog.vue'

  const loading = ref(false)
  const list = ref<IntelliSopExecutionTask[]>([])
  const visible = ref(false)
  const current = ref<IntelliSopExecutionTask | null>(null)
  const editCopy = ref('')

  function reviewLabel(status: ReviewStatus) {
    return REVIEW_STATUS_LABEL[status]
  }

  function statusType(status: ReviewStatus) {
    if (status === 'sent') return 'success'
    if (status === 'pending') return 'warning'
    if (status === 'preparing') return 'info'
    return 'info'
  }

  async function load() {
    loading.value = true
    try {
      const res = await fetchIntelliSopExecutions()
      list.value = res.data
    } finally {
      loading.value = false
    }
  }

  function openReview(row: IntelliSopExecutionTask) {
    current.value = row
    editCopy.value = row.copyDraft
    visible.value = true
  }

  async function skipToday() {
    if (!current.value) return
    current.value.status = 'skipped'
    ElMessage.info('已标记今日不发（原型）')
    visible.value = false
    load()
  }

  async function regen(instruction: string) {
    if (!current.value) return
    try {
      const res = await regenerateIntelliSopCopy(instruction, current.value.textMaterialId)
      editCopy.value = res.data
      current.value.revisionNote = `已按指令替换可变槽位：${instruction || '默认'}（合规骨架未动）`
      if (current.value.assembledSlots?.length) {
        const slot = current.value.assembledSlots.find((s) => !s.locked && s.slotKey === 'strategy')
        if (slot) {
          slot.changed = true
          slot.preview = '（片段已替换）' + slot.preview.slice(0, 24)
        }
      }
      ElMessage.success('已修订槽位片段')
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '修订失败')
    }
  }

  async function approve() {
    if (!current.value) return
    try {
      await approveIntelliSopExecution(current.value.id, editCopy.value)
      ElMessage.success('已通过')
      visible.value = false
      load()
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '操作失败')
    }
  }

  async function send() {
    if (!current.value) return
    try {
      await sendIntelliSopExecution(current.value.id, editCopy.value)
      ElMessage.success('已发送')
      visible.value = false
      load()
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '发送失败')
    }
  }

  onMounted(load)
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .exec-pending {
    height: 100%;
  }
</style>