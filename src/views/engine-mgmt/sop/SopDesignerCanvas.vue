<template>
  <div class="designer-canvas">
    <div class="canvas-toolbar">
      <span class="canvas-title">{{ title || '请选择左侧节点编辑子流程' }}</span>
      <div class="toolbar-actions">
        <ElButton :disabled="readonly || !canUndo" @click="emit('undo')">撤销</ElButton>
        <ElButton :disabled="readonly || !canRedo" @click="emit('redo')">重做</ElButton>
        <ElButton v-if="!readonly" type="primary" :loading="saving" @click="emit('save-canvas')">
          保存
        </ElButton>
      </div>
    </div>

    <div
      class="canvas-body"
      :style="{ transform: `scale(${zoom})`, transformOrigin: 'top center' }"
      @dragover.prevent
      @drop="onDrop"
      @click="emit('clear-link')"
    >
      <template v-if="selectedNodeId">
        <div class="oval start">开始</div>
        <div class="v-arrow">↓</div>

        <template v-if="cards.length">
          <div v-for="(card, index) in cards" :key="card.id" class="chain-wrap">
            <div
              class="chain-card"
              :class="[
                card.type === 'event' ? 'is-event' : 'is-behavior',
                { linking: linkingFrom === card.id }
              ]"
              @click.stop
            >
              <div class="chain-card__tag">{{ typeLabel(card.type) }}</div>
              <div class="chain-card__name">{{ card.name }}</div>
              <div class="chain-card__desc">{{ card.summary }}</div>
              <div v-if="outgoingLabels(card.id).length" class="chain-card__links">
                链接至：{{ outgoingLabels(card.id).join('、') }}
              </div>
              <div v-if="!readonly" class="chain-card__ops">
                <ElButton size="small" @click="emit('begin-link', card.id)">连出</ElButton>
                <ElButton
                  v-if="linkingFrom && linkingFrom !== card.id"
                  size="small"
                  type="primary"
                  @click="emit('complete-link', card.id)"
                >
                  连入
                </ElButton>
                <ElButton size="small" type="danger" link @click="emit('remove-card', card.id)">
                  删除
                </ElButton>
              </div>
            </div>
            <div v-if="index < cards.length - 1" class="v-arrow">↓</div>
          </div>
          <div class="v-arrow">↓</div>
        </template>
        <div v-else class="canvas-hint">
          {{ readonly ? '暂无子流程配置' : '从右侧切换「行为/事件」并拖拽到此处，再用「连出/连入」链接' }}
        </div>

        <div class="oval end">结束</div>
      </template>
      <ElEmpty v-else description="请选择左侧节点" />
    </div>

    <div class="zoom-bar">
      <ElButton size="small" @click="emit('zoom-out')">−</ElButton>
      <span>{{ Math.round(zoom * 100) }}%</span>
      <ElButton size="small" @click="emit('zoom-in')">+</ElButton>
    </div>
  </div>
</template>

<script setup lang="ts">
  import type { SopSubFlowCard, SopSubFlowEdge, SubFlowCardType } from '@/types/sop-flow'

  const props = defineProps<{
    title: string
    cards: SopSubFlowCard[]
    edges: SopSubFlowEdge[]
    selectedNodeId: string
    linkingFrom?: string
    readonly?: boolean
    saving?: boolean
    zoom: number
    canUndo?: boolean
    canRedo?: boolean
  }>()

  const emit = defineEmits<{
    'drop-tool': [payload: string]
    'remove-card': [id: string]
    'begin-link': [id: string]
    'complete-link': [id: string]
    'clear-link': []
    'save-canvas': []
    undo: []
    redo: []
    'zoom-in': []
    'zoom-out': []
  }>()

  function typeLabel(type: SubFlowCardType) {
    if (type === 'event') return '事件'
    if (type === 'manual_behavior') return '人工行为'
    return '系统行为'
  }

  function outgoingLabels(fromId: string) {
    return props.edges
      .filter((e) => e.from === fromId)
      .map((e) => props.cards.find((c) => c.id === e.to)?.name || e.to)
  }

  function onDrop(e: DragEvent) {
    e.preventDefault()
    const raw = e.dataTransfer?.getData('application/sop-tool')
    if (!raw) return
    emit('drop-tool', raw)
  }
</script>

<style lang="scss" scoped>
  .designer-canvas {
    position: relative;
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
    background: #f5f7fa;
  }

  .canvas-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 16px;
    background: #fff;
    border-bottom: 1px solid var(--el-border-color-lighter);
  }

  .canvas-title {
    font-weight: 600;
  }

  .toolbar-actions {
    display: flex;
    gap: 8px;
  }

  .canvas-body {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 24px 16px 80px;
    overflow: auto;
  }

  .oval {
    min-width: 88px;
    padding: 8px 24px;
    border-radius: 999px;
    border: 1px solid var(--el-border-color);
    background: #fff;
    text-align: center;
    font-weight: 600;
  }

  .v-arrow {
    color: var(--el-text-color-secondary);
  }

  .chain-card {
    position: relative;
    width: 300px;
    padding: 12px 14px 40px;
    border-radius: 8px;
    color: #fff;
  }

  .chain-card.linking {
    outline: 3px solid #409eff;
  }

  .chain-card.is-event {
    background: linear-gradient(135deg, #7b61ff, #9b7bff);
  }

  .chain-card.is-behavior {
    background: linear-gradient(135deg, #e6a23c, #f0c78a);
    color: #4a3200;
  }

  .chain-card__tag {
    font-size: 12px;
    opacity: 0.9;
    margin-bottom: 4px;
  }

  .chain-card__name {
    font-weight: 700;
    margin-bottom: 4px;
  }

  .chain-card__desc {
    font-size: 12px;
    opacity: 0.9;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  .chain-card__links {
    margin-top: 6px;
    font-size: 12px;
    opacity: 0.95;
  }

  .chain-card__ops {
    position: absolute;
    right: 8px;
    bottom: 8px;
    display: flex;
    gap: 4px;
  }

  .canvas-hint {
    padding: 24px;
    color: var(--el-text-color-secondary);
    border: 1px dashed var(--el-border-color);
    border-radius: 8px;
    background: #fff;
    text-align: center;
    max-width: 360px;
  }

  .zoom-bar {
    position: absolute;
    left: 16px;
    bottom: 16px;
    display: flex;
    gap: 8px;
    align-items: center;
    padding: 6px 10px;
    border-radius: 8px;
    background: #fff;
    box-shadow: 0 2px 8px rgb(0 0 0 / 8%);
  }
</style>
