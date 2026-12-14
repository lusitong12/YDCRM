<template>
  <!-- 各销售看板线框原型总览 -->
  <div class="crm-list-page proto-gallery">
    <ElAlert
      type="info"
      :closable="false"
      show-icon
      title="以下为各看板页面结构线框；点击「进入正式原型」可打开已实现的交互页面。P2 项标注会议待办。"
      class="tip"
    />
    <ElRow :gutter="16">
      <ElCol v-for="item in boards" :key="item.key" :xs="24" :sm="24" :md="12" :lg="12">
        <ElCard shadow="never" class="board-card">
          <div class="card-head">
            <div>
              <h3>{{ item.title }}</h3>
              <p>{{ item.desc }}</p>
            </div>
            <ElTag :type="item.priority.startsWith('P1') ? 'danger' : 'warning'" size="small">
              {{ item.priority }}
            </ElTag>
          </div>
          <DashboardWireframe :zones="item.zones" />
          <div class="card-foot">
            <ElButton type="primary" @click="open(item.route)">进入正式原型</ElButton>
          </div>
        </ElCard>
      </ElCol>
    </ElRow>
  </div>
</template>

<script setup lang="ts">
  import { onMounted, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { fetchDashboardProtos } from '@/api/intelligent-sop'
  import type { DashboardProtoItem } from '@/types/intelligent-sop'
  import DashboardWireframe from '@/views/intelligent-sop/components/DashboardWireframe.vue'

  defineOptions({ name: 'SalesDashboardPrototypes' })

  const router = useRouter()
  const boards = ref<DashboardProtoItem[]>([])

  function open(path: string) {
    router.push(path)
  }

  onMounted(async () => {
    const res = await fetchDashboardProtos()
    boards.value = res.data
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .proto-gallery {
    overflow: auto;
  }

  .tip {
    margin-bottom: 16px;
  }

  .board-card {
    margin-bottom: 16px;

    h3 {
      margin: 0 0 4px;
      font-size: 16px;
    }

    p {
      margin: 0;
      font-size: 13px;
      color: var(--el-text-color-secondary);
    }
  }

  .card-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    margin-bottom: 12px;
  }

  .card-foot {
    margin-top: 12px;
    text-align: right;
  }
</style>