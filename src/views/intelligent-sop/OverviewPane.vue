<template>
  <div class="crm-list-page overview">
    <ElAlert
      :closable="false"
      show-icon
      type="info"
      title="智能 SOP：素材片段池 → 执行配置模板（槽位+规则）→ 每日自动装配草稿 → 经理审核卡片确认策略并发送。稳定规则与当日内容在模型与界面上分离。"
    />
    <ElTable :data="layerRows" border size="small" class="layer-table">
      <ElTableColumn prop="layer" label="层级" width="120" />
      <ElTableColumn prop="object" label="产品对象" width="140" />
      <ElTableColumn prop="stability" label="稳定性" width="100" />
      <ElTableColumn prop="who" label="谁维护" width="100" />
      <ElTableColumn prop="manager" label="经理日常" min-width="120" />
    </ElTable>
    <SopFlowStrip :nodes="flowNodes" @navigate="go" />
    <SolutionDiagramRow />
    <CampScenarioBoard
      @open-scene="go('/intelligent-sop/sop')"
      @open-instances="goCampInstances"
      @open-orch="goCampOrch"
    />
    <ElRow :gutter="16" class="cards">
      <ElCol :span="8">
        <ElCard shadow="never">
          <template #header>双时刻规则（模板实例）</template>
          <ul class="list">
            <li><strong>生成时刻</strong>：注入行情等变量，产出 SOP 草稿</li>
            <li><strong>提醒时刻</strong>：草稿进发送消息任务并提醒经理审核</li>
            <li>建议生成 ≤ 提醒，中间留数据校验时间</li>
            <li>数据/客群未就绪 → 「待准备」，不生成残缺草稿</li>
          </ul>
        </ElCard>
      </ElCol>
      <ElCol :span="8">
        <ElCard shadow="never">
          <template #header>与待办体系边界</template>
          <ul class="list">
            <li>本模块：内容触达（句子/企微），经理须签发</li>
            <li>意向分层引擎：销售人工待办（标签+流程）</li>
            <li>待办任务监管：人工待办完成进度</li>
            <li>句子固定素材：与本系统可变内容分工</li>
          </ul>
        </ElCard>
      </ElCol>
      <ElCol :span="8">
        <ElCard shadow="never">
          <template #header>设计原则（摘要）</template>
          <ul class="list">
            <li>合规骨架锁定，行情结构化注入</li>
            <li>经理：审核 + 一句指令或素材库精修</li>
            <li>直触客户图片优先路径 A 原图编辑</li>
          </ul>
        </ElCard>
      </ElCol>
    </ElRow>

    <ElDivider content-position="left">页面原型线框（点击「打开页面」可跳转 Mock）</ElDivider>
    <SopPrototypeWireframes :cards="protoCards" @navigate="go" />
  </div>
</template>

<script setup lang="ts">
  import { useRouter } from 'vue-router'
  import { SOP_FLOW_NODES, SOP_PROTO_CARDS } from '@/constants/intelligent-sop-prototype'
  import SopFlowStrip from './components/SopFlowStrip.vue'
  import SopPrototypeWireframes from './components/SopPrototypeWireframes.vue'
  import CampScenarioBoard from './components/CampScenarioBoard.vue'
  import SolutionDiagramRow from './components/SolutionDiagramRow.vue'

  const router = useRouter()
  const flowNodes = [...SOP_FLOW_NODES]
  const protoCards = SOP_PROTO_CARDS

  const layerRows = [
    {
      layer: '执行配置层',
      object: 'SOP模板（槽位+规则）',
      stability: '相对稳定',
      who: '运营/管理员',
      manager: '不接触'
    },
    {
      layer: '素材层',
      object: '素材片段（带标签）',
      stability: '可迭代',
      who: '运营',
      manager: '不维护'
    },
    {
      layer: '当日装配层',
      object: '当日SOP草稿',
      stability: '每天变化',
      who: '系统自动',
      manager: '确认策略·发送'
    }
  ]

  function go(path: string) {
    router.push(path)
  }

  function goCampInstances() {
    router.push({ path: '/intelligent-sop/sop', query: { tab: 'instances' } })
  }

  function goCampOrch() {
    router.push('/intelligent-sop/sop')
  }
</script>

<style lang="scss" scoped>
  .overview {
    overflow: auto;
  }

  .layer-table {
    margin: 0 0 12px;
  }

  .cards {
    margin: 0 0 8px;
  }

  .list {
    margin: 0;
    padding-left: 18px;
    font-size: 13px;
    line-height: 1.8;
  }
</style>
