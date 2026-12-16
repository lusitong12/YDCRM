<template>
  <div class="wecom-sop-notify page-content">
    <header class="page-head">
      <div>
        <h2 class="title">企微侧 · SOP 提醒（示意）</h2>
        <p class="desc">
          两类企微卡片：① 素材库更新提示（不会自动同步模板，需在 SOP 中手动替换）；② 消息触达内容审核。CRM
          右下角可演示全局弹窗。
        </p>
      </div>
      <div class="head-actions">
        <ElButton type="primary" plain @click="onDemoCrmPopup">演示 CRM 弹窗</ElButton>
        <ElButton @click="onReset">重置演示数据</ElButton>
      </div>
    </header>

    <ElTabs v-model="sceneTab">
      <ElTabPane label="素材变更" name="material">
        <ElTabs v-model="materialInnerTab">
          <ElTabPane label="提醒卡片" name="cards">
            <div v-loading="loadingMaterialCards" class="card-grid">
              <article v-for="card in materialCards" :key="card.id" class="phone-card">
                <div class="phone-bar">企微 · 提醒人端</div>
                <div class="msg-card">
                  <div class="msg-meta">
                    <span class="app-name">CRM SOP素材提醒</span>
                    <span class="msg-time">{{ timeHm(card.pushTime) }}</span>
                  </div>
                  <h3 class="msg-title">素材变更提醒</h3>
                  <p class="msg-body">{{ formatSopMaterialCardBody(card) }}</p>
                  <p class="msg-push">推送时间：{{ card.pushTime }}</p>
                  <p class="msg-to">接收人：{{ card.remindTo }}</p>
                  <ElButton
                    class="msg-action"
                    type="primary"
                    :disabled="card.status === 'viewed'"
                    @click="onViewMaterial(card)"
                  >
                    {{ SOP_MATERIAL_CARD_STATUS_LABEL[card.status] }}
                  </ElButton>
                </div>
              </article>
            </div>
          </ElTabPane>
          <ElTabPane label="推送记录" name="records">
            <ElTable v-loading="loadingMaterialRecords" :data="materialRecords" stripe border>
              <ElTableColumn prop="pushTime" label="推送时间" width="180" />
              <ElTableColumn prop="sopName" label="SOP名称" min-width="160" show-overflow-tooltip />
              <ElTableColumn prop="remindTo" label="提醒人" width="120" />
              <ElTableColumn
                prop="taskNames"
                label="受影响任务"
                min-width="200"
                show-overflow-tooltip
              />
              <ElTableColumn
                prop="materialTitles"
                label="变更素材"
                min-width="180"
                show-overflow-tooltip
              />
              <ElTableColumn label="状态" width="100" align="center">
                <template #default="{ row }">
                  {{ SOP_MATERIAL_RECORD_STATUS_LABEL[row.status as 'sent' | 'viewed'] }}
                </template>
              </ElTableColumn>
            </ElTable>
          </ElTabPane>
        </ElTabs>
      </ElTabPane>

      <ElTabPane label="内容审核" name="audit">
        <ElTabs v-model="auditInnerTab">
          <ElTabPane label="提醒卡片" name="cards">
            <div v-loading="loadingAuditCards" class="card-grid">
              <article v-for="card in auditCards" :key="card.id" class="phone-card">
                <div class="phone-bar">企微 · 审核人端</div>
                <div class="msg-card">
                  <div class="msg-meta">
                    <span class="app-name">CRM SOP内容审核</span>
                    <span class="msg-time">{{ timeHm(card.pushTime) }}</span>
                  </div>
                  <h3 class="msg-title">消息触达内容审核</h3>
                  <p class="msg-body">{{ formatSopContentAuditCardBody(card) }}</p>
                  <p class="msg-push">推送时间：{{ card.pushTime }}</p>
                  <p class="msg-to">接收人：{{ card.auditorName }}</p>
                  <ElButton
                    class="msg-action"
                    type="primary"
                    :disabled="card.status === 'done'"
                    @click="onAudit(card)"
                  >
                    {{ SOP_CONTENT_AUDIT_CARD_STATUS_LABEL[card.status] }}
                  </ElButton>
                </div>
              </article>
            </div>
          </ElTabPane>
          <ElTabPane label="推送记录" name="records">
            <ElTable v-loading="loadingAuditRecords" :data="auditRecords" stripe border>
              <ElTableColumn prop="pushTime" label="推送时间" width="180" />
              <ElTableColumn prop="sopName" label="SOP名称" min-width="160" show-overflow-tooltip />
              <ElTableColumn prop="taskName" label="任务名" min-width="140" show-overflow-tooltip />
              <ElTableColumn prop="auditorName" label="审核人" width="120" />
              <ElTableColumn label="状态" width="100" align="center">
                <template #default="{ row }">
                  {{ SOP_CONTENT_AUDIT_RECORD_STATUS_LABEL[row.status as 'sent' | 'done'] }}
                </template>
              </ElTableColumn>
            </ElTable>
          </ElTabPane>
        </ElTabs>
      </ElTabPane>
    </ElTabs>
  </div>
</template>

<script setup lang="ts">
  import { onMounted, ref } from 'vue'
  import { ElMessage } from 'element-plus'
  import {
    fetchSopContentAuditCards,
    fetchSopContentAuditRecords,
    fetchSopMaterialNotifyCards,
    fetchSopMaterialNotifyRecords,
    handleSopContentAudit,
    resetSopMaterialNotifyDemo,
    viewSopMaterialNotify
  } from '@/api/wecom-sop-material'
  import { useCrmRuntimeNotifyStore } from '@/store/modules/crm-runtime-notify'
  import type {
    WecomSopContentAuditCard,
    WecomSopContentAuditRecord,
    WecomSopMaterialNotifyCard,
    WecomSopMaterialNotifyRecord
  } from '@/types/wecom-sop-material'
  import {
    formatSopContentAuditCardBody,
    formatSopMaterialCardBody,
    SOP_CONTENT_AUDIT_CARD_STATUS_LABEL,
    SOP_CONTENT_AUDIT_RECORD_STATUS_LABEL,
    SOP_MATERIAL_CARD_STATUS_LABEL,
    SOP_MATERIAL_RECORD_STATUS_LABEL
  } from '@/types/wecom-sop-material'

  defineOptions({ name: 'SopTaskSuperviseWecomNotify' })

  const notifyStore = useCrmRuntimeNotifyStore()

  const sceneTab = ref('material')
  const materialInnerTab = ref('cards')
  const auditInnerTab = ref('cards')

  const materialCards = ref<WecomSopMaterialNotifyCard[]>([])
  const materialRecords = ref<WecomSopMaterialNotifyRecord[]>([])
  const auditCards = ref<WecomSopContentAuditCard[]>([])
  const auditRecords = ref<WecomSopContentAuditRecord[]>([])

  const loadingMaterialCards = ref(false)
  const loadingMaterialRecords = ref(false)
  const loadingAuditCards = ref(false)
  const loadingAuditRecords = ref(false)

  function timeHm(pushTime: string) {
    const m = pushTime.match(/(\d{2}:\d{2})/)
    return m ? m[1] : pushTime
  }

  async function loadMaterialCards() {
    loadingMaterialCards.value = true
    try {
      const res = await fetchSopMaterialNotifyCards()
      materialCards.value = res.data || []
    } finally {
      loadingMaterialCards.value = false
    }
  }

  async function loadMaterialRecords() {
    loadingMaterialRecords.value = true
    try {
      const res = await fetchSopMaterialNotifyRecords()
      materialRecords.value = res.data || []
    } finally {
      loadingMaterialRecords.value = false
    }
  }

  async function loadAuditCards() {
    loadingAuditCards.value = true
    try {
      const res = await fetchSopContentAuditCards()
      auditCards.value = res.data || []
    } finally {
      loadingAuditCards.value = false
    }
  }

  async function loadAuditRecords() {
    loadingAuditRecords.value = true
    try {
      const res = await fetchSopContentAuditRecords()
      auditRecords.value = res.data || []
    } finally {
      loadingAuditRecords.value = false
    }
  }

  async function reloadAll() {
    await Promise.all([
      loadMaterialCards(),
      loadMaterialRecords(),
      loadAuditCards(),
      loadAuditRecords()
    ])
  }

  async function onViewMaterial(card: WecomSopMaterialNotifyCard) {
    await viewSopMaterialNotify(card.id)
    ElMessage.success(`已标记查看：${card.sopName}（示意）`)
    await Promise.all([loadMaterialCards(), loadMaterialRecords()])
  }

  async function onAudit(card: WecomSopContentAuditCard) {
    await handleSopContentAudit(card.id)
    ElMessage.success(`已处理审核：${card.taskName}（示意）`)
    notifyStore.push({
      kind: 'content_audit',
      body: `SOP「${card.sopName}」任务「${card.taskName}」内容审核已处理（示意）。`,
      metaLines: [`执行人：${card.executorName}`, `计划发送：${card.planSendAt}`],
      detailPath: '/intelligent-sop/review-send'
    })
    await Promise.all([loadAuditCards(), loadAuditRecords()])
  }

  async function onReset() {
    await resetSopMaterialNotifyDemo()
    notifyStore.dismissAll()
    ElMessage.success('已重置演示数据')
    await reloadAll()
  }

  function onDemoCrmPopup() {
    notifyStore.pushDemoPair()
    ElMessage.success('已弹出右下角 CRM 提醒（素材变更 + 内容审核）')
  }

  onMounted(() => {
    void reloadAll()
  })
</script>

<style lang="scss" scoped>
  .wecom-sop-notify {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-height: 100%;
  }

  .page-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 16px;
  }

  .head-actions {
    display: flex;
    flex-shrink: 0;
    gap: 8px;
  }

  .title {
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  .desc {
    margin: 6px 0 0;
    max-width: 720px;
    font-size: 13px;
    line-height: 1.5;
    color: var(--el-text-color-secondary);
  }

  .card-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
    padding: 4px 0 12px;
  }

  .phone-card {
    overflow: hidden;
    background: #f5f6f8;
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 10px;
    box-shadow: 0 1px 2px rgb(0 0 0 / 4%);
  }

  .phone-bar {
    padding: 10px 12px;
    font-size: 13px;
    font-weight: 600;
    color: #fff;
    background: #1f1f1f;
  }

  .msg-card {
    margin: 12px;
    padding: 14px 14px 16px;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 1px 3px rgb(0 0 0 / 6%);
  }

  .msg-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 8px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .app-name {
    font-weight: 500;
  }

  .msg-title {
    margin: 0 0 10px;
    font-size: 16px;
    font-weight: 700;
    color: var(--el-text-color-primary);
  }

  .msg-body {
    margin: 0;
    font-size: 13px;
    line-height: 1.65;
    color: var(--el-text-color-regular);
    white-space: pre-wrap;
  }

  .msg-push,
  .msg-to {
    margin: 10px 0 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .msg-action {
    display: flex;
    width: 100%;
    margin-top: 14px;
    justify-content: center;
  }

  @media (max-width: 1200px) {
    .card-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  @media (max-width: 768px) {
    .card-grid {
      grid-template-columns: 1fr;
    }

    .page-head {
      flex-direction: column;
    }
  }
</style>
