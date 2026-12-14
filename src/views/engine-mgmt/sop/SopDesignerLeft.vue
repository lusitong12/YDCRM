<template>
  <aside class="designer-left">
    <div class="left-title">主流程</div>
    <div class="stage-tree">
      <div v-for="(stage, sIndex) in stages" :key="stage.id" class="stage-block">
        <div
          class="stage-item"
          :class="{ active: selectedStageId === stage.id && !selectedNodeId }"
          @click="emit('select-stage', stage.id)"
        >
          <div class="item-name" @dblclick.stop="emit('edit-stage', stage)">{{ stage.name }}</div>
          <div class="item-meta">
            {{ formatLiveDayRange(stage.start) }} 至 {{ formatLiveDayRange(stage.end) }}
          </div>
          <div v-if="!readonly" class="item-ops" @click.stop>
            <ElButton link type="primary" @click="emit('edit-stage', stage)">编辑</ElButton>
            <ElButton link type="danger" :disabled="stages.length <= 1" @click="emit('delete-stage', stage.id)">
              删
            </ElButton>
          </div>
        </div>

        <div class="node-list">
          <div
            v-for="node in stage.nodes"
            :key="node.id"
            class="node-item"
            :class="{ active: selectedNodeId === node.id }"
            @click="emit('select-node', stage.id, node.id)"
          >
            <div class="item-name" @dblclick.stop="emit('edit-node', stage.id, node)">
              {{ node.name }}
            </div>
            <div class="item-meta">{{ node.startTime }} - {{ node.endTime }}</div>
            <div v-if="!readonly" class="item-ops" @click.stop>
              <ElButton link type="primary" @click="emit('edit-node', stage.id, node)">编辑</ElButton>
              <ElButton
                link
                type="danger"
                :disabled="stage.nodes.length <= 1"
                @click="emit('delete-node', stage.id, node.id)"
              >
                删
              </ElButton>
            </div>
          </div>
          <ElButton
            v-if="!readonly"
            class="add-node-btn"
            text
            type="primary"
            @click="emit('add-node', stage.id)"
          >
            + 节点
          </ElButton>
        </div>

        <div v-if="sIndex < stages.length - 1" class="tree-line" />
      </div>
    </div>

    <ElButton v-if="!readonly" class="add-stage-btn" type="primary" circle @click="emit('add-stage')">
      +
    </ElButton>
  </aside>
</template>

<script setup lang="ts">
  import { formatLiveDayRange, type SopNodeCard, type SopStageCard } from '@/types/sop-flow'

  defineProps<{
    stages: SopStageCard[]
    selectedStageId: string
    selectedNodeId: string
    readonly?: boolean
  }>()

  const emit = defineEmits<{
    'select-stage': [stageId: string]
    'select-node': [stageId: string, nodeId: string]
    'edit-stage': [stage: SopStageCard]
    'edit-node': [stageId: string, node: SopNodeCard]
    'add-stage': []
    'add-node': [stageId: string]
    'delete-stage': [stageId: string]
    'delete-node': [stageId: string, nodeId: string]
  }>()
</script>

<style lang="scss" scoped>
  .designer-left {
    display: flex;
    flex-direction: column;
    width: 260px;
    border-right: 1px solid var(--el-border-color-lighter);
    background: #fafbfc;
    padding: 12px;
    overflow: auto;
  }

  .left-title {
    font-weight: 600;
    margin-bottom: 12px;
  }

  .stage-item,
  .node-item {
    padding: 10px 12px;
    border: 1px solid var(--el-border-color);
    border-radius: 8px;
    background: #fff;
    cursor: pointer;
    margin-bottom: 8px;
  }

  .stage-item.active,
  .node-item.active {
    border-color: var(--el-color-primary);
    box-shadow: 0 0 0 1px var(--el-color-primary-light-7);
  }

  .node-list {
    margin: 0 0 8px 16px;
    padding-left: 12px;
    border-left: 2px solid var(--el-border-color-lighter);
  }

  .item-name {
    font-weight: 600;
    font-size: 13px;
  }

  .item-meta {
    margin-top: 4px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .item-ops {
    margin-top: 4px;
  }

  .add-node-btn {
    margin-left: 4px;
  }

  .add-stage-btn {
    align-self: center;
    margin-top: 8px;
  }

  .tree-line {
    height: 12px;
  }
</style>
