<template>
  <!-- 业务场景清单：发送对象、内容、限制（与 Word v1.3 对齐） -->
  <div class="crm-list-page scene-confirm">
    <ElAlert
      type="info"
      :closable="false"
      show-icon
      title="按业务视角列场景：编号、圈人条件、发送内容、不发与限制。正式签认请用 Word《SOP自动化业务场景确认 v1.3》。"
      class="tip"
    />
    <ElCard shadow="never" class="table-card">
      <div class="table-container">
        <ElTable :data="rows" height="100%" border stripe>
          <ElTableColumn prop="code" label="编号" width="52" fixed />
          <ElTableColumn prop="category" label="分组" width="88" fixed show-overflow-tooltip />
          <ElTableColumn prop="name" label="场景" width="120" fixed show-overflow-tooltip />
          <ElTableColumn prop="purpose" label="业务目的" width="96" show-overflow-tooltip />
          <ElTableColumn prop="schedule" label="发送时间" width="118" show-overflow-tooltip />
          <ElTableColumn prop="audience" label="发送对象（圈人）" min-width="140" show-overflow-tooltip />
          <ElTableColumn prop="content" label="发送内容" min-width="120" show-overflow-tooltip />
          <ElTableColumn prop="limits" label="不发与限制" min-width="130" show-overflow-tooltip />
          <ElTableColumn prop="mode" label="自动/人工" width="88" />
          <ElTableColumn label="是否符合" width="96" fixed="right">
            <template #default="{ row }">
              <ElSelect v-model="row.confirm" clearable placeholder="选" size="small">
                <ElOption label="是" value="yes" />
                <ElOption label="否" value="no" />
                <ElOption label="部分" value="partial" />
              </ElSelect>
            </template>
          </ElTableColumn>
          <ElTableColumn label="业务修改" min-width="140" fixed="right">
            <template #default="{ row }">
              <ElInput v-model="row.note" type="textarea" :rows="2" placeholder="改条件/内容/限制" />
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { reactive } from 'vue'
  import { SOP_BUSINESS_SCENE_ROWS } from '@/types/sop-standard'

  const rows = reactive(
    SOP_BUSINESS_SCENE_ROWS.map((item) => ({
      ...item,
      confirm: '' as '' | 'yes' | 'no' | 'partial',
      note: ''
    }))
  )
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .tip {
    margin-bottom: 12px;
  }
</style>