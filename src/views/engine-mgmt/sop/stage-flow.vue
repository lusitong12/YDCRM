<template>
  <!-- SOP 环节设计：左环节/节点 · 中子流程画布 · 右行为事件库 -->
  <div class="sop-designer-page">
    <ElCard shadow="never" class="breadcrumb-card">
      <div class="breadcrumb-content">
        <ElButton text @click="handleBack">
          <ElIcon><ArrowLeft /></ElIcon>
          返回人工任务引擎
        </ElButton>
        <span class="divider">|</span>
        <span class="page-info">{{ sopName || `SOP #${sopId}` }}</span>
        <ElTag v-if="readonly" size="small" type="info">禁用·只读</ElTag>
        <div class="header-actions">
          <ElButton @click="handleBack">{{ readonly ? '返回' : '取消' }}</ElButton>
          <ElButton v-if="!readonly" type="primary" :loading="savingAll" @click="handleSaveAll">
            保存
          </ElButton>
        </div>
      </div>
    </ElCard>

    <div v-loading="loading" class="designer-body">
      <SopDesignerLeft
        :stages="flow.stages"
        :selected-stage-id="selectedStageId"
        :selected-node-id="selectedNodeId"
        :readonly="readonly"
        @select-stage="onSelectStage"
        @select-node="onSelectNode"
        @edit-stage="openStage"
        @edit-node="(sid, node) => openNode(sid, node)"
        @add-stage="handleAddStage"
        @add-node="handleAddNode"
        @delete-stage="handleDeleteStage"
        @delete-node="handleDeleteNode"
      />

      <SopDesignerCanvas
        :title="canvasTitle"
        :cards="currentCards"
        :edges="currentEdges"
        :selected-node-id="selectedNodeId"
        :linking-from="linkingFrom"
        :readonly="readonly"
        :saving="savingCanvas"
        :zoom="zoom"
        :can-undo="historyIndex > 0"
        :can-redo="historyIndex < historyStack.length - 1"
        @drop-tool="onDropTool"
        @remove-card="removeCard"
        @begin-link="beginLink"
        @complete-link="completeLink"
        @clear-link="linkingFrom = ''"
        @save-canvas="saveCurrentCanvas"
        @undo="undo"
        @redo="redo"
        @zoom-in="zoom = Math.min(1.5, zoom + 0.1)"
        @zoom-out="zoom = Math.max(0.6, zoom - 0.1)"
      />

      <SopDesignerLibrary
        :behaviors="behaviorTools"
        :events="eventTools"
        :readonly="readonly"
      />
    </div>

    <StageEditDialog
      v-model:visible="stageVisible"
      :record="editingStage"
      :readonly="readonly"
      @save="onStageSave"
    />
    <NodeEditDialog
      v-model:visible="nodeVisible"
      :record="editingNode"
      :readonly="readonly"
      @save="onNodeSave"
    />
  </div>
</template>

<script setup lang="ts">
  import { ArrowLeft } from '@element-plus/icons-vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import { computed, onMounted, reactive, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { fetchSopList } from '@/api/sales-intent'
  import { fetchSopBehaviorList } from '@/api/sop-behavior'
  import { fetchSopEventList } from '@/api/sop-event'
  import { fetchSopMainFlow, saveSopMainFlow } from '@/api/sop-flow'
  import type { SopBehaviorItem } from '@/types/sop-behavior'
  import type { SopEventItem } from '@/types/sop-event'
  import {
    assertValidSubFlow,
    createId,
    emptySubFlow,
    type SopMainFlow,
    type SopNodeCard,
    type SopStageCard,
    type SopSubFlowCard,
    type SubFlowCardType
  } from '@/types/sop-flow'
  import NodeEditDialog from './NodeEditDialog.vue'
  import SopDesignerCanvas from './SopDesignerCanvas.vue'
  import SopDesignerLeft from './SopDesignerLeft.vue'
  import SopDesignerLibrary from './SopDesignerLibrary.vue'
  import StageEditDialog from './StageEditDialog.vue'

  defineOptions({ name: 'EngineMgmtSopStageFlow' })

  const route = useRoute()
  const router = useRouter()
  const sopId = computed(() => Number(route.params.sopId))

  const loading = ref(false)
  const savingAll = ref(false)
  const savingCanvas = ref(false)
  const readonly = ref(false)
  const sopName = ref('')
  const dirty = ref(false)
  const zoom = ref(1)
  const selectedStageId = ref('')
  const selectedNodeId = ref('')
  const stageVisible = ref(false)
  const nodeVisible = ref(false)
  const editingStage = ref<SopStageCard | null>(null)
  const editingNode = ref<SopNodeCard | null>(null)
  const editingStageId = ref('')
  const behaviorTools = ref<SopBehaviorItem[]>([])
  const eventTools = ref<SopEventItem[]>([])
  const linkingFrom = ref('')
  const historyStack = ref<string[]>([])
  const historyIndex = ref(-1)

  const flow = reactive<SopMainFlow>({ sopId: 0, stages: [] })

  const selectedStage = computed(() => flow.stages.find((s) => s.id === selectedStageId.value))
  const selectedNode = computed(() =>
    selectedStage.value?.nodes.find((n) => n.id === selectedNodeId.value)
  )

  const currentCards = computed(() => selectedNode.value?.subFlow?.cards || [])
  const currentEdges = computed(() => selectedNode.value?.subFlow?.edges || [])

  const canvasTitle = computed(() => {
    if (!selectedNode.value || !selectedStage.value) return ''
    return `${selectedStage.value.name} - ${selectedNode.value.name}`
  })

  function ensureNodeSubFlow(node: SopNodeCard) {
    if (!node.subFlow) node.subFlow = emptySubFlow()
    return node.subFlow
  }

  function pushHistory() {
    const snap = JSON.stringify(flow.stages)
    historyStack.value = historyStack.value.slice(0, historyIndex.value + 1)
    historyStack.value.push(snap)
    historyIndex.value = historyStack.value.length - 1
    dirty.value = true
  }

  function restoreSelection() {
    linkingFrom.value = ''
    const stage =
      flow.stages.find((s) => s.id === selectedStageId.value) || flow.stages[0]
    selectedStageId.value = stage?.id || ''
    const node =
      stage?.nodes.find((n) => n.id === selectedNodeId.value) || stage?.nodes[0]
    selectedNodeId.value = node?.id || ''
  }

  function undo() {
    if (historyIndex.value <= 0) return
    historyIndex.value -= 1
    flow.stages = JSON.parse(historyStack.value[historyIndex.value])
    restoreSelection()
  }

  function redo() {
    if (historyIndex.value >= historyStack.value.length - 1) return
    historyIndex.value += 1
    flow.stages = JSON.parse(historyStack.value[historyIndex.value])
    restoreSelection()
  }

  function onSelectStage(stageId: string) {
    selectedStageId.value = stageId
    selectedNodeId.value = ''
    linkingFrom.value = ''
  }

  function onSelectNode(stageId: string, nodeId: string) {
    selectedStageId.value = stageId
    selectedNodeId.value = nodeId
    linkingFrom.value = ''
  }

  function openStage(stage: SopStageCard) {
    editingStage.value = stage
    stageVisible.value = true
  }

  function openNode(stageId: string, node: SopNodeCard) {
    editingStageId.value = stageId
    editingNode.value = node
    nodeVisible.value = true
  }

  function onStageSave(payload: SopStageCard) {
    const idx = flow.stages.findIndex((s) => s.id === payload.id)
    if (idx >= 0) {
      flow.stages[idx] = { ...flow.stages[idx], ...payload, nodes: flow.stages[idx].nodes }
      pushHistory()
    }
  }

  function onNodeSave(payload: SopNodeCard) {
    const stage = flow.stages.find((s) => s.id === editingStageId.value)
    if (!stage) return
    const idx = stage.nodes.findIndex((n) => n.id === payload.id)
    if (idx >= 0) {
      stage.nodes[idx] = {
        ...stage.nodes[idx],
        ...payload,
        subFlow: stage.nodes[idx].subFlow
      }
      pushHistory()
    }
  }

  function newNode(name = '新节点'): SopNodeCard {
    return {
      id: createId('node'),
      name,
      description: '请完善节点描述',
      startTime: '00:00',
      endTime: '23:59',
      subFlow: emptySubFlow()
    }
  }

  function newStage(name = '新环节'): SopStageCard {
    return {
      id: createId('stage'),
      name,
      description: '请完善环节描述',
      start: { liveDay: 1, mode: 'same', offsetDays: 0 },
      end: { liveDay: 1, mode: 'same', offsetDays: 0 },
      nodes: [newNode('新节点')]
    }
  }

  function handleAddStage() {
    if (readonly.value) return
    const stage = newStage(`环节${flow.stages.length + 1}`)
    flow.stages.push(stage)
    selectedStageId.value = stage.id
    selectedNodeId.value = stage.nodes[0].id
    pushHistory()
  }

  function handleAddNode(stageId: string) {
    if (readonly.value) return
    const stage = flow.stages.find((s) => s.id === stageId)
    if (!stage) return
    const node = newNode(`节点${stage.nodes.length + 1}`)
    stage.nodes.push(node)
    selectedStageId.value = stageId
    selectedNodeId.value = node.id
    pushHistory()
  }

  function handleDeleteStage(stageId: string) {
    if (readonly.value || flow.stages.length <= 1) return
    flow.stages = flow.stages.filter((s) => s.id !== stageId)
    if (selectedStageId.value === stageId) {
      selectedStageId.value = flow.stages[0]?.id || ''
      selectedNodeId.value = flow.stages[0]?.nodes[0]?.id || ''
    }
    pushHistory()
  }

  function handleDeleteNode(stageId: string, nodeId: string) {
    const stage = flow.stages.find((s) => s.id === stageId)
    if (!stage || stage.nodes.length <= 1 || readonly.value) return
    stage.nodes = stage.nodes.filter((n) => n.id !== nodeId)
    if (selectedNodeId.value === nodeId) {
      selectedNodeId.value = stage.nodes[0]?.id || ''
    }
    pushHistory()
  }

  function beginLink(id: string) {
    if (readonly.value) return
    linkingFrom.value = id
  }

  function completeLink(toId: string) {
    if (readonly.value || !selectedNode.value || !linkingFrom.value) return
    if (linkingFrom.value === toId) return
    const sub = ensureNodeSubFlow(selectedNode.value)
    const exists = sub.edges.some((e) => e.from === linkingFrom.value && e.to === toId)
    if (!exists) {
      sub.edges.push({
        id: createId('edge'),
        from: linkingFrom.value,
        to: toId
      })
      pushHistory()
    }
    linkingFrom.value = ''
  }

  function onDropTool(raw: string) {
    if (readonly.value || !selectedNode.value) {
      ElMessage.warning(readonly.value ? '禁用状态仅可查看' : '请先选择左侧节点')
      return
    }
    try {
      const data = JSON.parse(raw) as {
        kind: 'behavior' | 'event'
        id: number
        name: string
        summary: string
        handlerRole?: string
      }
      const sub = ensureNodeSubFlow(selectedNode.value)
      let type: SubFlowCardType = 'event'
      if (data.kind === 'behavior') {
        type = data.handlerRole === 'manual' ? 'manual_behavior' : 'system_behavior'
      }
      const seq = sub.cards.filter((c) => c.type === type).length + 1
      const prev = sub.cards[sub.cards.length - 1]
      const card: SopSubFlowCard = {
        id: createId('card'),
        type,
        refId: data.id,
        name: data.name,
        summary: data.summary,
        x: 0,
        y: 0,
        seq
      }
      sub.cards.push(card)
      if (prev) {
        sub.edges.push({ id: createId('edge'), from: prev.id, to: card.id })
      }
      pushHistory()
    } catch {
      ElMessage.error('拖拽数据无效')
    }
  }

  function removeCard(cardId: string) {
    if (readonly.value || !selectedNode.value) return
    const sub = ensureNodeSubFlow(selectedNode.value)
    sub.cards = sub.cards.filter((c) => c.id !== cardId)
    sub.edges = sub.edges.filter((e) => e.from !== cardId && e.to !== cardId)
    linkingFrom.value = linkingFrom.value === cardId ? '' : linkingFrom.value
    pushHistory()
  }

  async function saveCurrentCanvas() {
    if (readonly.value) return
    if (!selectedNode.value) {
      ElMessage.warning('请先选择节点')
      return
    }
    try {
      assertValidSubFlow(ensureNodeSubFlow(selectedNode.value))
    } catch (error: any) {
      ElMessage.warning(error.message || '子流程校验未通过')
      return
    }
    savingCanvas.value = true
    try {
      await saveSopMainFlow({ sopId: sopId.value, stages: flow.stages })
      ElMessage.success('子流程已保存')
      dirty.value = false
    } catch (error: any) {
      ElMessage.error(error.message || '保存失败')
    } finally {
      savingCanvas.value = false
    }
  }

  async function handleSaveAll() {
    if (readonly.value) return
    for (const stage of flow.stages) {
      if (!stage.name.trim() || !stage.description.trim()) {
        ElMessage.warning('请完善环节/节点信息')
        return
      }
      for (const node of stage.nodes) {
        if (!node.name.trim() || !node.description.trim() || node.endTime <= node.startTime) {
          ElMessage.warning('请完善环节/节点信息')
          return
        }
        if (node.subFlow?.cards?.length) {
          try {
            assertValidSubFlow(node.subFlow, true)
          } catch (error: any) {
            ElMessage.warning(`${stage.name}/${node.name}：${error.message || '子流程校验未通过'}`)
            return
          }
        }
      }
    }
    savingAll.value = true
    try {
      await saveSopMainFlow({ sopId: sopId.value, stages: flow.stages })
      ElMessage.success('保存成功')
      dirty.value = false
      router.push('/engine-mgmt/sop')
    } catch (error: any) {
      ElMessage.error(error.message || '保存失败')
    } finally {
      savingAll.value = false
    }
  }

  async function handleBack() {
    if (dirty.value && !readonly.value) {
      try {
        await ElMessageBox.confirm(
          '信息修改但未保存，确定要返回吗？返回后未保存数据将丢失',
          '提示',
          { type: 'warning' }
        )
      } catch {
        return
      }
    }
    router.push('/engine-mgmt/sop')
  }

  async function load() {
    loading.value = true
    try {
      const [flowRes, sopRes, behaviorRes, eventRes] = await Promise.all([
        fetchSopMainFlow(sopId.value),
        fetchSopList({ page: 1, pageSize: 200 }),
        fetchSopBehaviorList({ page: 1, pageSize: 200, status: 'enabled' }),
        fetchSopEventList({ page: 1, pageSize: 200, status: 'enabled' })
      ])
      flow.sopId = flowRes.data.sopId
      flow.stages = flowRes.data.stages
      const hit = sopRes.data.list.find((i) => i.id === sopId.value)
      sopName.value = hit?.name || ''
      readonly.value = hit?.status !== 'enabled'
      behaviorTools.value = behaviorRes.data.list
      eventTools.value = eventRes.data.list

      const qNode = String(route.query.nodeId || '')
      if (qNode) {
        for (const s of flow.stages) {
          if (s.nodes.some((n) => n.id === qNode)) {
            selectedStageId.value = s.id
            selectedNodeId.value = qNode
            break
          }
        }
      }
      if (!selectedNodeId.value && flow.stages[0]?.nodes[0]) {
        selectedStageId.value = flow.stages[0].id
        selectedNodeId.value = flow.stages[0].nodes[0].id
      }
      historyStack.value = [JSON.stringify(flow.stages)]
      historyIndex.value = 0
      dirty.value = false
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败')
    } finally {
      loading.value = false
    }
  }

  onMounted(load)
</script>

<style lang="scss" scoped>
  .sop-designer-page {
    display: flex;
    flex-direction: column;
    height: calc(100vh - 120px);
    min-height: 640px;
    padding: 12px 16px;
  }

  .breadcrumb-card {
    flex-shrink: 0;
    margin-bottom: 12px;
    border: none !important;
    box-shadow: none !important;

    :deep(.el-card__body) {
      display: flex;
      align-items: center;
      min-height: 56px;
      padding: 0 16px;
    }
  }

  .breadcrumb-content {
    display: flex;
    flex: 1;
    gap: 10px;
    align-items: center;
  }

  .header-actions {
    display: flex;
    gap: 8px;
    margin-left: auto;
  }

  .divider {
    color: var(--el-border-color);
  }

  .page-info {
    font-weight: 600;
  }

  .designer-body {
    display: flex;
    flex: 1;
    min-height: 0;
    overflow: hidden;
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 10px;
    background: #fff;
  }
</style>
