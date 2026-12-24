<template>
  <div class="crm-list-page overview">
    <ElAlert :closable="false" show-icon type="info" class="hero-alert">
      <template #title>
        消息触达主链路：素材库 → 触达内容配置（私聊 SOP / 发送设置）→ 待审核发送 → 执行报表。
        运营维护素材与模板（素材库内的文本/图片生成走 AI 中台，见文末「AI 中台对接」）；
        系统逐日扫描客户、过五关判定生成任务并圈定名单（生成后进入动态复核期，发送前 10 分钟冻结）；
        组主管审核（上级可代审）后触达；管理侧用报表复盘。
      </template>
    </ElAlert>

    <section class="section">
      <h3 class="section-title">一、四菜单主流程（点击跳转原型）</h3>
      <SopFlowStrip :nodes="flowNodes" @navigate="go" />
      <p class="section-note">
        二级页：私聊 SOP
        编排（模板列表「编排」）、客户发送明细（待审核/任务明细下钻）、期次执行情况（报表入口）。
      </p>
    </section>

    <section class="section">
      <h3 class="section-title">二、操作流程（泳道图 · 谁在哪个页面做什么）</h3>
      <ElCard shadow="never" class="swimlane-card">
        <div class="swimlane-preview">
          <ElImage
            :src="OPERATION_SWIMLANE"
            :preview-src-list="[OPERATION_SWIMLANE]"
            :initial-index="0"
            :zoom-rate="1.2"
            :min-scale="0.2"
            :max-scale="7"
            fit="contain"
            preview-teleported
            hide-on-click-modal
            class="swimlane-img"
          />
        </div>
        <p class="section-note swimlane-hint">点击图片可放大查看（放大后支持缩放、拖拽、旋转）。</p>
        <p class="section-note">
          横向 = 操作阶段（备料 → 配规则 → 生任务 → 审核 → 发送 → 复盘）；纵向泳道 = 角色。
          运营备料与编排模板，系统逐日扫描过五关判定生成任务并到点发送，执行组主管审核签发（经理 /
          总监可代审），管理侧用报表复盘导出。
        </p>
      </ElCard>
    </section>

    <section class="section">
      <h3 class="section-title">三、产品分层（谁维护什么）</h3>
      <ElTable :data="layerRows" border size="small" class="layer-table">
        <ElTableColumn prop="layer" label="层级" width="100" />
        <ElTableColumn prop="object" label="产品对象" min-width="140" />
        <ElTableColumn prop="stability" label="稳定性" width="100" />
        <ElTableColumn prop="who" label="谁维护" width="110" />
        <ElTableColumn prop="manager" label="经理日常" min-width="100" />
      </ElTable>
    </section>

    <section class="section">
      <h3 class="section-title">四、端到端怎么跑通</h3>
      <ol class="logic-steps">
        <li>
          <strong>备料</strong
          >：运营在素材库维护话术/图/视频/文件/语音（适用部门、是否审核）；图片统一管理多张图片，可增删改。
          新增文本/图片素材时点「问问小源」会从右侧划出 AI
          智能体对话框（可上传图片、发提示词、自然语言多轮对话），
          确认后把文案回填到正文、图片回填到图片素材（打 AIGC 标识），保存才入库。
        </li>
        <li>
          <strong>配规则</strong>：触达内容配置里建私聊
          SOP——适用范围（课程/期型/期次/适用部门）、客户条件、天数与子任务时刻；子任务「引用素材」写入快照，仅展示需审核标签。
        </li>
        <li>
          <strong>生任务</strong>：系统逐日扫描（模板保存/启用后扫描一次 +
          每日定时），逐客户逐模板过 <em>五关判定</em>（期次池 → 唯一归属 → 期次状态 → 客户条件 →
          触发时点）；每关通过才按触发基准 （期历锚点 /
          客户事件）推导任务日、拆子任务。客户唯一归属取「进班时间最晚」的一期；任务生成后名单进入<em>动态复核期</em>，每轮扫描重跑五关，到「发送前
          10 分钟」冻结；冻结前客户若不再满足条件则标记「已失效」不发送（不删除、记录失效原因）。
        </li>
        <li>
          <strong>签发</strong
          >：需审核的任务进待审核发送，由执行组主管审核（业务经理/业务总监可代审），确认后按发送设置节奏触达；无需审核可到点直发。
        </li>
        <li>
          <strong>复盘</strong>：执行报表看执行总览、期次维度（在期 SOP · 库存 SOP
          两区域）、任务明细与客户发送情况。
        </li>
      </ol>
    </section>

    <section class="section">
      <h3 class="section-title">五、关键业务口径</h3>
      <ElRow :gutter="12" class="rule-cards">
        <ElCol v-for="card in ruleCards" :key="card.title" :xs="24" :sm="12" :lg="6">
          <ElCard shadow="never" class="rule-card">
            <template #header>{{ card.title }}</template>
            <ul class="list">
              <li v-for="(item, idx) in card.items" :key="idx">{{ item }}</li>
            </ul>
          </ElCard>
        </ElCol>
      </ElRow>
    </section>

    <SolutionDiagramRow />

    <CampScenarioBoard
      @open-scene="go('/intelligent-sop/sop')"
      @open-instances="go('/intelligent-sop/report?tab=overview')"
      @open-orch="go('/intelligent-sop/sop')"
    />

    <section class="section">
      <h3 class="section-title">六、模块原型线框（打开页面）</h3>
      <SopPrototypeWireframes :cards="protoCards" @navigate="go" />
    </section>

    <SopTaskGenerationFlow />

    <AiHarnessSection />

    <section class="section boundary">
      <h3 class="section-title">与相邻模块边界</h3>
      <ul class="list">
        <li>本模块：可变内容经企微/句子触达客户，经理须对需审内容签发。</li>
        <li>意向分层引擎 / 待办任务监管：销售人工待办与完成进度，不替代本模块内容审核。</li>
        <li>句子固定素材：与素材库可变内容分工，本系统侧重可编排、可审核的触达内容。</li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
  import { useRouter } from 'vue-router'
  import {
    SOP_FLOW_NODES,
    SOP_OVERVIEW_LAYER_ROWS,
    SOP_OVERVIEW_RULE_CARDS,
    SOP_PROTO_CARDS
  } from '@/constants/intelligent-sop-prototype'
  import CampScenarioBoard from './components/CampScenarioBoard.vue'
  import SolutionDiagramRow from './components/SolutionDiagramRow.vue'
  import SopFlowStrip from './components/SopFlowStrip.vue'
  import SopPrototypeWireframes from './components/SopPrototypeWireframes.vue'
  import SopTaskGenerationFlow from './components/SopTaskGenerationFlow.vue'
  import AiHarnessSection from './components/AiHarnessSection.vue'

  defineOptions({ name: 'IntelligentSopOverviewPane' })

  const OPERATION_SWIMLANE = '/sop-proto/intelligent-sop-operation-swimlane.png'

  const router = useRouter()
  const flowNodes = [...SOP_FLOW_NODES]
  const protoCards = SOP_PROTO_CARDS
  const layerRows = [...SOP_OVERVIEW_LAYER_ROWS]
  const ruleCards = [...SOP_OVERVIEW_RULE_CARDS]

  function go(path: string) {
    router.push(path)
  }
</script>

<style lang="scss" scoped>
  .overview {
    overflow: auto;
    padding-bottom: 24px;
  }

  .hero-alert {
    margin-bottom: 8px;
  }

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

  .layer-table {
    margin: 0 0 4px;
  }

  .logic-steps {
    margin: 0;
    padding-left: 22px;
    font-size: 13px;
    line-height: 1.85;
    color: var(--el-text-color-regular);

    strong {
      color: var(--el-text-color-primary);
    }
  }

  .swimlane-card {
    margin: 0;

    :deep(.el-card__body) {
      padding: 12px;
    }
  }

  .swimlane-preview {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    /* 16:11 是泳道图原始比例（1360×936），保证完整展示不裁切 */
    aspect-ratio: 1360 / 936;
    max-height: 620px;
    overflow: hidden;
    cursor: zoom-in;
    background: var(--el-fill-color-lighter);
    border-radius: 6px;
  }

  .swimlane-img {
    width: 100%;
    height: 100%;

    :deep(img) {
      width: 100%;
      height: 100%;
      object-fit: contain;
    }
  }

  .swimlane-hint {
    margin-top: 6px;
    text-align: center;
    color: var(--el-color-primary);
  }

  .rule-cards {
    margin-bottom: 4px;
  }

  .rule-card {
    height: 100%;
    margin-bottom: 12px;
  }

  .list {
    margin: 0;
    padding-left: 18px;
    font-size: 13px;
    line-height: 1.75;
  }

  .boundary {
    padding: 12px 14px;
    background: var(--el-fill-color-lighter);
    border-radius: 8px;
  }
</style>
