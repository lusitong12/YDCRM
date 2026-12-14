<template>
  <!-- 客户行为星空 · 完整版 -->
  <div class="crm-list-page behavior-star-page">
    <ElCard shadow="never" class="breadcrumb-card">
      <div class="breadcrumb-content">
        <ElButton text :icon="ArrowLeft" @click="goBack">返回</ElButton>
        <ElBreadcrumb separator="/">
          <ElBreadcrumbItem :to="{ path: backPath }">{{ backLabel }}</ElBreadcrumbItem>
          <ElBreadcrumbItem>行为星空</ElBreadcrumbItem>
        </ElBreadcrumb>
        <span v-if="detail" class="title">{{ detail.nickname }} · {{ detail.customerId }}</span>
      </div>
    </ElCard>

    <ElCard v-loading="loading" shadow="never" class="main-card">
      <div class="toolbar">
        <div class="meta" v-if="detail">
          <ElTag type="warning">分层 {{ detail.layer }}</ElTag>
          <span>服务销售：{{ detail.ownerName }}</span>
        </div>
        <ElCheckboxGroup v-model="typeFilters">
          <ElCheckboxButton v-for="t in allTypes" :key="t" :value="t">{{ t }}</ElCheckboxButton>
        </ElCheckboxGroup>
      </div>

      <ElTimeline v-if="filteredEvents.length">
        <ElTimelineItem
          v-for="item in filteredEvents"
          :key="item.id"
          :timestamp="item.time"
          placement="top"
          type="primary"
        >
          <div class="event-card">
            <ElTag size="small">{{ item.type }}</ElTag>
            <span class="event-title">{{ item.title }}</span>
            <div v-if="item.desc" class="event-desc">{{ item.desc }}</div>
          </div>
        </ElTimelineItem>
      </ElTimeline>
      <ElEmpty v-else description="暂无匹配的行为轨迹" />
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { ArrowLeft } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { computed, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { fetchBehaviorStar } from '@/api/sales-dashboard'
  import type { BehaviorEventType, BehaviorStarDetail } from '@/types/sales-dashboard'

  defineOptions({ name: 'SalesDataCenterBehaviorStar' })

  const route = useRoute()
  const router = useRouter()
  const loading = ref(false)
  const detail = ref<BehaviorStarDetail | null>(null)

  const allTypes: BehaviorEventType[] = [
    '加微',
    '跟进',
    '冒泡',
    '约课',
    '到课',
    '作业',
    '开户',
    '成交',
    '客响超时',
    '预习',
    '回看'
  ]
  const typeFilters = ref<BehaviorEventType[]>([...allTypes])

  const fromLeader = computed(() => String(route.query.from || '') === 'leader')
  const backPath = computed(() =>
    fromLeader.value
      ? '/sales-data-center/leader-dashboard'
      : '/sales-data-center/personal-dashboard'
  )
  const backLabel = computed(() => (fromLeader.value ? '领导仪表盘' : '个人仪表盘'))

  const filteredEvents = computed(() => {
    const events = detail.value?.events || []
    if (!typeFilters.value.length) return []
    return events.filter((e) => typeFilters.value.includes(e.type))
  })

  function syncMenuActive() {
    route.meta.activePath = fromLeader.value
      ? '/sales-data-center/leader-dashboard'
      : '/sales-data-center/personal-dashboard'
  }

  async function load() {
    const id = String(route.params.customerId || '')
    if (!id) return
    loading.value = true
    try {
      const res = await fetchBehaviorStar(id)
      detail.value = res.data
      typeFilters.value = [...allTypes]
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '加载失败')
    } finally {
      loading.value = false
    }
  }

  function goBack() {
    router.push(backPath.value)
  }

  onMounted(() => {
    syncMenuActive()
    load()
  })

  watch(
    () => route.params.customerId,
    () => {
      syncMenuActive()
      load()
    }
  )

  watch(
    () => route.query.from,
    () => {
      syncMenuActive()
    }
  )
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page.scss';

  .behavior-star-page {
    min-height: 0;
  }

  .breadcrumb-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;
    flex-shrink: 0;

    :deep(.el-card__body) {
      padding: 12px 20px;
    }
  }

  .breadcrumb-content {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
  }

  .title {
    font-weight: 600;
  }

  .main-card {
    flex: 1;
    min-height: 0;
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 16px 20px;
    }
  }

  .toolbar {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 16px;
  }

  .meta {
    display: flex;
    align-items: center;
    gap: 12px;
    font-size: 13px;
    color: var(--el-text-color-secondary);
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
</style>
