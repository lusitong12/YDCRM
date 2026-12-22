<template>
  <section class="section harness-section">
    <h3 class="section-title">七、AI 中台对接（素材库 × Harness · 给技术对齐用）</h3>

    <ElAlert :closable="false" show-icon type="warning" class="harness-alert">
      <template #title>
        素材库的文本/图片生成走 AI 中台（Harness）：员工在对话式工作台生成 → 确认内容 → 回填到 CRM
        新增素材表单（预填、不落库）→ 人工复核后保存才入库。 下方按「对接流程 / 工具入口 / 回调载荷
        / 处理逻辑 / 错误码 / Skill 分层 / 待沟通确认」呈现，便于与中台对齐口径。
      </template>
    </ElAlert>

    <ElCard shadow="never" class="harness-card">
      <template #header>
        <div class="harness-head">
          <span class="harness-card-title">一、端到端对接流程</span>
          <ElTag size="small" type="info">两段确认 · 先预填后入库</ElTag>
        </div>
      </template>
      <div class="flow-strip">
        <div v-for="(step, idx) in flowSteps" :key="step.key" class="flow-node">
          <div class="flow-node__head">
            <span class="flow-node__idx">{{ idx + 1 }}</span>
            <span class="flow-node__owner" :class="`owner--${step.owner}`">{{
              step.ownerLabel
            }}</span>
          </div>
          <p class="flow-node__title">{{ step.title }}</p>
          <p class="flow-node__desc">{{ step.desc }}</p>
          <ElTag v-if="step.tag" size="small" type="info" class="flow-node__tag">{{
            step.tag
          }}</ElTag>
        </div>
      </div>
    </ElCard>

    <ElCard shadow="never" class="harness-card">
      <template #header>
        <div class="harness-head">
          <span class="harness-card-title"
            >二、CRM 侧的统一工具入口「问问小源」（不单独开菜单）</span
          >
          <ElTag size="small" type="success">入口在新增/编辑表单内</ElTag>
        </div>
      </template>
      <div class="entry-grid">
        <div class="entry-card">
          <div class="entry-card__head">
            <span class="entry-card__name">问问小源 · 文案</span>
            <ElTag size="small" type="primary">文本话术弹窗</ElTag>
          </div>
          <ul class="entry-list">
            <li>
              入口在素材库「文本话术」新增/编辑弹窗内，点击后从右侧划出 AI 智能体对话框（Drawer）。
            </li>
            <li
              >对话框内可上传图片、发送提示词、自然语言多轮对话调整；草稿存中台服务端按悠哉 ID
              隔离。</li
            >
            <li
              >确认内容无误后回填到当前弹窗的「正文」，其余字段（标题/分组/适用部门/是否审核）由人工补齐。</li
            >
          </ul>
        </div>
        <div class="entry-card">
          <div class="entry-card__head">
            <span class="entry-card__name">问问小源 · 图片</span>
            <ElTag size="small" type="primary">图片弹窗</ElTag>
          </div>
          <ul class="entry-list">
            <li>
              入口在素材库「图片」新增/编辑弹窗内，同样是右侧划出的 AI
              智能体对话框，共用一套对话能力。
            </li>
            <li>对话框内可上传参考图（最多 5 张）、发送提示词、自然语言多轮对话调整。</li>
            <li>确认后图片回填到当前弹窗的「图片素材」，同时打「含 AIGC 标识」。</li>
          </ul>
        </div>
      </div>
      <p class="entry-note">
        两个入口打开的是同一个「问问小源」智能体：平台合规层（强制后置）+ 个人 Skill 层（按悠哉 ID
        存储）叠加生效，差异只在回填目标字段。
      </p>
    </ElCard>

    <ElCard shadow="never" class="harness-card">
      <template #header>
        <div class="harness-head">
          <span class="harness-card-title">三、回调载荷范围（只收这 5 个字段）</span>
          <ElTag size="small" type="warning">其余一律不接受中台传值</ElTag>
        </div>
      </template>
      <div class="payload-grid">
        <div class="payload-card">
          <p class="payload-card__title">中台 → CRM 回填载荷（接受）</p>
          <ElTable :data="payloadAccept" border size="small">
            <ElTableColumn prop="field" label="字段" width="150" />
            <ElTableColumn prop="desc" label="说明" min-width="260" />
          </ElTable>
        </div>
        <div class="payload-card">
          <p class="payload-card__title">由 CRM 自行生成（不接受）</p>
          <ElTable :data="payloadReject" border size="small">
            <ElTableColumn prop="field" label="字段" width="170" />
            <ElTableColumn prop="desc" label="说明" min-width="240" />
          </ElTable>
        </div>
      </div>
    </ElCard>

    <ElCard shadow="never" class="harness-card">
      <template #header>
        <div class="harness-head">
          <span class="harness-card-title">四、处理逻辑（对话框内容保留 / 幂等 / 失败重试）</span>
        </div>
      </template>
      <ElTable :data="logicRows" border size="small">
        <ElTableColumn prop="scene" label="场景" width="150" />
        <ElTableColumn prop="rule" label="处理逻辑" min-width="360" />
      </ElTable>
    </ElCard>

    <ElCard shadow="never" class="harness-card">
      <template #header>
        <div class="harness-head">
          <span class="harness-card-title">五、错误码与重试口径</span>
        </div>
      </template>
      <ElTable :data="errorRows" border size="small">
        <ElTableColumn prop="code" label="错误码" width="200" />
        <ElTableColumn label="是否可重试" width="120" align="center">
          <template #default="{ row }">
            <ElTag size="small" :type="row.retryable ? 'warning' : 'success'">
              {{ row.retryable ? '可重试' : '不可重试' }}
            </ElTag>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="desc" label="说明与前端表现" min-width="320" />
      </ElTable>
    </ElCard>

    <ElCard shadow="never" class="harness-card">
      <template #header>
        <div class="harness-head">
          <span class="harness-card-title">六、Skill 两层结构</span>
          <ElTag size="small" type="info">平台层强制后置 · 个人层随人走</ElTag>
        </div>
      </template>
      <ElAlert :closable="false" type="warning" class="harness-alert">
        <template #title>
          平台合规层由 CRM
          侧产出、强制后置生效，中台不可覆盖；个人层（写作调性/常用话术/惯用参考图风格）
          由中台服务端按悠哉 ID 存储，员工换机器可恢复。
        </template>
      </ElAlert>
      <ElTable :data="skillRows" border size="small">
        <ElTableColumn prop="layer" label="层级" width="120" />
        <ElTableColumn prop="owner" label="归属" width="160" />
        <ElTableColumn label="可被中台覆盖" width="130" align="center">
          <template #default="{ row }">
            <ElTag size="small" :type="row.overridable === '可覆盖' ? 'warning' : 'success'">
              {{ row.overridable }}
            </ElTag>
          </template>
        </ElTableColumn>
        <ElTableColumn prop="effect" label="生效方式" width="200" />
        <ElTableColumn prop="desc" label="内容说明" min-width="320" />
      </ElTable>
    </ElCard>

    <ElCard shadow="never" class="harness-card">
      <template #header>
        <div class="harness-head">
          <span class="harness-card-title">七、待沟通确认问题（含我方诉求与建议做法）</span>
          <ElTag size="small" type="danger">需与中台对齐后再排期</ElTag>
        </div>
      </template>
      <div v-for="item in todoItems" :key="item.key" class="todo-item">
        <div class="todo-item__head">
          <span class="todo-item__idx">{{ item.key }}</span>
          <span class="todo-item__title">{{ item.title }}</span>
        </div>
        <dl class="todo-dl">
          <dt>问题</dt>
          <dd>{{ item.question }}</dd>
          <dt>我方需求</dt>
          <dd>{{ item.requirement }}</dd>
          <dt>希望的做法</dt>
          <dd class="todo-dd--hl">{{ item.proposal }}</dd>
        </dl>
      </div>
    </ElCard>
  </section>
</template>

<script setup lang="ts">
  import {
    HARNESS_ERROR_ROWS,
    HARNESS_FLOW_STEPS,
    HARNESS_LOGIC_ROWS,
    HARNESS_PAYLOAD_ACCEPT,
    HARNESS_PAYLOAD_REJECT,
    HARNESS_SKILL_LAYER_ROWS,
    HARNESS_TODO_ITEMS
  } from '@/constants/intelligent-sop-harness'

  defineOptions({ name: 'IntelligentSopAiHarnessSection' })

  const flowSteps = [...HARNESS_FLOW_STEPS]
  const payloadAccept = [...HARNESS_PAYLOAD_ACCEPT]
  const payloadReject = [...HARNESS_PAYLOAD_REJECT]
  const logicRows = [...HARNESS_LOGIC_ROWS]
  const errorRows = [...HARNESS_ERROR_ROWS]
  const skillRows = [...HARNESS_SKILL_LAYER_ROWS]
  const todoItems = [...HARNESS_TODO_ITEMS]
</script>

<style lang="scss" scoped>
  .harness-section {
    padding-top: 8px;
    border-top: 2px dashed var(--el-border-color);
  }

  .harness-alert {
    margin-bottom: 10px;
  }

  .harness-card {
    margin-bottom: 12px;
  }

  .harness-head {
    display: flex;
    gap: 10px;
    align-items: center;
    justify-content: space-between;
  }

  .harness-card-title {
    font-size: 14px;
    font-weight: 600;
  }

  /* ---------- 流程条 ---------- */
  .flow-strip {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 10px;
  }

  .flow-node {
    padding: 12px;
    background: var(--el-fill-color-lighter);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 8px;
  }

  .flow-node__head {
    display: flex;
    gap: 8px;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 6px;
  }

  .flow-node__idx {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    font-size: 12px;
    color: #fff;
    background: var(--el-color-primary);
    border-radius: 50%;
  }

  .flow-node__owner {
    padding: 1px 8px;
    font-size: 12px;
    border-radius: 10px;

    &.owner--user {
      color: var(--el-color-primary);
      background: var(--el-color-primary-light-9);
    }

    &.owner--harness {
      color: var(--el-color-warning);
      background: var(--el-color-warning-light-9);
    }

    &.owner--crm {
      color: var(--el-color-success);
      background: var(--el-color-success-light-9);
    }
  }

  .flow-node__title {
    margin: 0 0 4px;
    font-size: 13px;
    font-weight: 600;
  }

  .flow-node__desc {
    margin: 0 0 8px;
    font-size: 12px;
    line-height: 1.55;
    color: var(--el-text-color-regular);
  }

  .flow-node__tag {
    white-space: normal;
    height: auto;
  }

  /* ---------- 工具入口 ---------- */
  .entry-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .entry-card {
    padding: 12px 14px;
    background: var(--el-fill-color-lighter);
    border-radius: 8px;
  }

  .entry-card__head {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-bottom: 8px;
  }

  .entry-card__name {
    font-size: 13px;
    font-weight: 600;
  }

  .entry-list {
    margin: 0;
    padding-left: 18px;
    font-size: 12px;
    line-height: 1.7;
    color: var(--el-text-color-regular);
  }

  .entry-note {
    margin: 10px 0 0;
    padding: 8px 10px;
    font-size: 12px;
    line-height: 1.6;
    color: var(--el-text-color-secondary);
    background: var(--el-fill-color-lighter);
    border-radius: 6px;
  }

  /* ---------- 载荷 ---------- */
  .payload-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .payload-card__title {
    margin: 0 0 8px;
    font-size: 13px;
    font-weight: 600;
  }

  /* ---------- 待沟通 ---------- */
  .todo-item {
    padding: 12px 14px;
    margin-bottom: 12px;
    background: var(--el-fill-color-lighter);
    border-left: 3px solid var(--el-color-primary);
    border-radius: 6px;
  }

  .todo-item__head {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-bottom: 8px;
  }

  .todo-item__idx {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 28px;
    height: 20px;
    padding: 0 6px;
    font-size: 12px;
    font-weight: 600;
    color: #fff;
    background: var(--el-color-primary);
    border-radius: 10px;
  }

  .todo-item__title {
    font-size: 14px;
    font-weight: 600;
  }

  .todo-dl {
    margin: 0;

    dt {
      margin-top: 8px;
      font-size: 12px;
      font-weight: 600;
      color: var(--el-text-color-regular);
    }

    dd {
      margin: 4px 0 0;
      font-size: 13px;
      line-height: 1.65;
      color: var(--el-text-color-primary);
    }
  }

  .todo-dd--hl {
    padding: 8px 10px;
    background: var(--el-color-success-light-9);
    border-radius: 6px;
  }
</style>
