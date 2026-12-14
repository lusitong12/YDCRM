<template>
  <!-- 客户行为星空 · 侧滑预览 -->
  <ElDrawer :model-value="modelValue" size="420px" append-to-body destroy-on-close @close="onClose">
    <template #header>
      <div class="drawer-title">
        <span>行为星空预览</span>
        <ElTag v-if="detail" size="small" type="warning">{{ detail.layer }}</ElTag>
      </div>
    </template>

    <div v-loading="loading" class="star-body">
      <template v-if="detail">
        <div class="customer-meta">
          <div class="name">{{ detail.nickname }}</div>
          <div class="sub">{{ detail.customerId }} · 服务销售 {{ detail.ownerName }}</div>
        </div>
        <ElTimeline v-if="detail.events.length">
          <ElTimelineItem
            v-for="item in detail.events"
            :key="item.id"
            :timestamp="item.time"
            placement="top"
            :type="timelineType(item.type)"
          >
            <div class="event-card">
              <ElTag size="small">{{ item.type }}</ElTag>
              <span class="event-title">{{ item.title }}</span>
              <div v-if="item.desc" class="event-desc">{{ item.desc }}</div>
            </div>
          </ElTimelineItem>
        </ElTimeline>
        <ElEmpty v-else description="暂无行为轨迹" />
      </template>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <ElButton @click="onClose">关闭</ElButton>
        <ElButton type="primary" :disabled="!detail" @click="goFull">查看完整星空</ElButton>
      </div>
    </template>
  </ElDrawer>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import { ref, watch } from 'vue'
  import { useRouter } from 'vue-router'
  import { fetchBehaviorStar } from '@/api/sales-dashboard'
  import type { BehaviorEventType, BehaviorStarDetail } from '@/types/sales-dashboard'

  const props = defineProps<{
    modelValue: boolean
    customerId: string
  }>()

  const emit = defineEmits<{
    'update:modelValue': [boolean]
  }>()

  defineOptions({ name: 'BehaviorStarDrawer' })

  const router = useRouter()
  const loading = ref(false)
  const detail = ref<BehaviorStarDetail | null>(null)
  let loadSeq = 0

  function timelineType(type: BehaviorEventType) {
    if (type === '客响超时') return 'danger'
    if (type === '成交' || type === '开户') return 'success'
    if (type === '冒泡') return 'warning'
    return 'primary'
  }

  async function load() {
    if (!props.customerId) return
    const seq = ++loadSeq
    loading.value = true
    try {
      const res = await fetchBehaviorStar(props.customerId)
      if (seq !== loadSeq) return
      detail.value = res.data
    } catch (error: unknown) {
      if (seq !== loadSeq) return
      ElMessage.error(error instanceof Error ? error.message : '加载行为星空失败')
      detail.value = null
    } finally {
      if (seq === loadSeq) loading.value = false
    }
  }

  function onClose() {
    emit('update:modelValue', false)
    detail.value = null
  }

  function goFull() {
    if (!detail.value) return
    const fromLeader = router.currentRoute.value.path.includes('leader-dashboard')
    router.push({
      path: `/sales-data-center/behavior-star/${detail.value.customerId}`,
      query: { from: fromLeader ? 'leader' : 'personal' }
    })
    onClose()
  }

  watch(
    () => [props.modelValue, props.customerId] as const,
    ([open]) => {
      if (open) load()
    }
  )
</script>

<style scoped lang="scss">
  .drawer-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
  }

  .star-body {
    min-height: 240px;
  }

  .customer-meta {
    margin-bottom: 16px;

    .name {
      font-size: 16px;
      font-weight: 600;
    }

    .sub {
      margin-top: 4px;
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }
  }

  .event-card {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .event-title {
    font-size: 14px;
  }

  .event-desc {
    width: 100%;
    margin-top: 4px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .drawer-footer {
    display: flex;
    justify-content: flex-end;
  }
</style>
