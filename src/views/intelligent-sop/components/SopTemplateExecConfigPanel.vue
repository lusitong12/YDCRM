<template>
  <div class="exec-config">
    <ElAlert
      :closable="false"
      type="warning"
      show-icon
      title="执行配置层：只配置槽位与规则，不预览当日正文。验收标准是「能否装配出结构完整的草稿」。"
    />
    <ElRow :gutter="12" class="time-row">
      <ElCol :span="8">
        <ElFormItem label="生成时刻">
          <ElTimeSelect v-model="config.generateTime" start="06:00" step="00:05" end="22:00" style="width: 100%" />
        </ElFormItem>
      </ElCol>
      <ElCol :span="8">
        <ElFormItem label="提醒时刻">
          <ElTimeSelect v-model="config.remindTime" start="06:00" step="00:05" end="22:00" style="width: 100%" />
        </ElFormItem>
      </ElCol>
      <ElCol :span="8">
        <ElFormItem label="适用日期">
          <ElInput v-model="config.applicableDateHint" />
        </ElFormItem>
      </ElCol>
    </ElRow>

    <ElTable :data="config.slots" border size="small" class="slot-table">
      <ElTableColumn prop="label" label="槽位" width="100" />
      <ElTableColumn label="类型" width="100">
        <template #default="{ row }">{{ slotTypeLabel(row.slotType) }}</template>
      </ElTableColumn>
      <ElTableColumn prop="materialTagRule" label="素材调用规则（标签）" min-width="180" />
      <ElTableColumn prop="variableKey" label="变量占位" width="140" />
      <ElTableColumn label="锁定" width="64" align="center">
        <template #default="{ row }">
          <ElTag v-if="row.locked" type="danger" size="small">是</ElTag>
          <span v-else>—</span>
        </template>
      </ElTableColumn>
    </ElTable>

    <ElDivider content-position="left">跳过 / 取消条件</ElDivider>
    <ElCheckbox v-model="config.skipWhenVariablesMissing">当日变量缺失则待准备、不发送残缺草稿</ElCheckbox>
    <ElCheckbox v-model="config.skipWhenAudienceEmpty">客群为空则跳过</ElCheckbox>
    <ElCheckbox v-model="config.allowManagerSkipToday">允许经理标记「今日不发」</ElCheckbox>
  </div>
</template>

<script setup lang="ts">
  import { SOP_SLOT_TYPES } from '@/constants/intelligent-sop-exec-config'
  import type { SopTemplateExecConfig, SopSlotType } from '@/types/intelligent-sop'

  defineOptions({ name: 'SopTemplateExecConfigPanel' })

  const config = defineModel<SopTemplateExecConfig>('config', { required: true })

  function slotTypeLabel(t: SopSlotType) {
    return SOP_SLOT_TYPES.find((s) => s.value === t)?.label || t
  }
</script>

<style scoped>
  .exec-config {
    display: block;
  }

  .time-row {
    margin-top: 8px;
  }

  .slot-table {
    margin: 12px 0;
  }
</style>