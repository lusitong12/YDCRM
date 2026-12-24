<template>
  <section class="section">
    <h3 class="section-title">七、保存 SOP 后如何生成任务（研发速览 · 流程图）</h3>
    <p class="section-note lead">
      模板保存 / 启用后即进入系统扫描：由系统逐日、逐客户、逐模板判定是否生成任务，无需人工触发。
      运营只负责编排模板，任务生成与客户名单圈定全部由系统完成。
    </p>

    <ElCard shadow="never" class="genflow-card">
      <div class="genflow-title">一、生成链路</div>
      <div class="genflow-steps">
        <div
          v-for="(node, idx) in steps"
          :key="node.step"
          class="genflow-node"
          :class="{ 'genflow-node--last': idx === steps.length - 1 }"
        >
          <div class="genflow-node__badge">{{ node.step }}</div>
          <div class="genflow-node__body">
            <p class="genflow-node__title">{{ node.title }}</p>
            <p class="genflow-node__desc">{{ node.desc }}</p>
          </div>
          <div v-if="idx < steps.length - 1" class="genflow-node__arrow" aria-hidden="true">↓</div>
        </div>
      </div>
    </ElCard>

    <ElCard shadow="never" class="genflow-card">
      <div class="genflow-title">二、审核边界（哪些需审核 / 哪些不需要）</div>
      <ul class="boundary-list">
        <li class="boundary-item boundary-item--basis">
          <span class="boundary-item__tag">判定依据</span>
          <span class="boundary-item__text">{{ boundary.basis.replace(/^判定依据：/, '') }}</span>
        </li>
        <li class="boundary-item boundary-item--need">
          <span class="boundary-item__tag">需审核</span>
          <span class="boundary-item__text">{{ boundary.need.replace(/^需审核：/, '') }}</span>
        </li>
        <li class="boundary-item boundary-item--not-need">
          <span class="boundary-item__tag">无需审核</span>
          <span class="boundary-item__text">{{ boundary.notNeed.replace(/^无需审核：/, '') }}</span>
        </li>
        <li class="boundary-item boundary-item--metric">
          <span class="boundary-item__tag">统计口径</span>
          <span class="boundary-item__text">{{ boundary.metric.replace(/^统计口径：/, '') }}</span>
        </li>
      </ul>
    </ElCard>
  </section>
</template>

<script setup lang="ts">
  import { SOP_AUDIT_BOUNDARY, SOP_GEN_FLOW_STEPS } from '@/constants/intelligent-sop-prototype'

  defineOptions({ name: 'SopTaskGenerationFlow' })

  const steps = SOP_GEN_FLOW_STEPS
  const boundary = SOP_AUDIT_BOUNDARY
</script>

<style lang="scss" scoped>
  .section {
    margin: 16px 0 8px;
  }

  .section-title {
    margin: 0 0 10px;
    font-size: 15px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  .section-note {
    margin: 0 0 4px;
    font-size: 12px;
    line-height: 1.6;
    color: var(--el-text-color-secondary);
  }

  .lead {
    margin-bottom: 10px;
  }

  .genflow-card {
    margin-bottom: 12px;

    :deep(.el-card__body) {
      padding: 14px 16px;
    }
  }

  .genflow-title {
    margin-bottom: 12px;
    font-size: 13px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  .genflow-steps {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
    gap: 10px;
  }

  .genflow-node {
    position: relative;
    display: flex;
    gap: 10px;
    align-items: flex-start;
    padding: 12px;
    background: var(--el-fill-color-lighter);
    border: 1px solid var(--el-border-color-lighter);
    border-left: 3px solid var(--el-color-primary);
    border-radius: 8px;
  }

  .genflow-node--last {
    border-left-color: var(--el-color-success);
  }

  .genflow-node__badge {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    font-size: 13px;
    font-weight: 600;
    color: var(--el-color-white);
    background: var(--el-color-primary);
    border-radius: 50%;
  }

  .genflow-node--last .genflow-node__badge {
    background: var(--el-color-success);
  }

  .genflow-node__body {
    min-width: 0;
  }

  .genflow-node__title {
    margin: 0 0 6px;
    font-size: 13px;
    font-weight: 600;
    line-height: 1.5;
    color: var(--el-text-color-primary);
  }

  .genflow-node__desc {
    margin: 0;
    font-size: 12px;
    line-height: 1.65;
    color: var(--el-text-color-regular);
  }

  .genflow-node__arrow {
    position: absolute;
    top: 50%;
    right: -9px;
    z-index: 1;
    display: none;
  }

  .boundary-list {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .boundary-item {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    padding: 10px 0;
    font-size: 13px;
    line-height: 1.7;
    color: var(--el-text-color-regular);

    & + & {
      border-top: 1px dashed var(--el-border-color-lighter);
    }
  }

  .boundary-item__tag {
    flex: none;
    min-width: 68px;
    padding: 1px 8px;
    font-size: 12px;
    font-weight: 600;
    text-align: center;
    border-radius: 4px;
  }

  .boundary-item--basis .boundary-item__tag {
    color: var(--el-text-color-primary);
    background: var(--el-fill-color-dark);
  }

  .boundary-item--need .boundary-item__tag {
    color: var(--el-color-warning);
    background: var(--el-color-warning-light-9);
  }

  .boundary-item--not-need .boundary-item__tag {
    color: var(--el-color-success);
    background: var(--el-color-success-light-9);
  }

  .boundary-item--metric .boundary-item__tag {
    color: var(--el-color-primary);
    background: var(--el-color-primary-light-9);
  }

  .boundary-item__text {
    min-width: 0;
  }
</style>
