<template>
  <!-- 产品工作台 · 子系统二级目录 -->
  <div class="crm-list-page product-hub-portal-page">
    <ElCard shadow="never" class="breadcrumb-card">
      <div class="breadcrumb-content">
        <ElButton text :icon="ArrowLeft" @click="goHome">返回</ElButton>
        <ElBreadcrumb separator="/">
          <ElBreadcrumbItem :to="{ path: '/product-hub' }">产品工作台</ElBreadcrumbItem>
          <ElBreadcrumbItem>{{ portal?.title || '子系统' }}</ElBreadcrumbItem>
        </ElBreadcrumb>
        <span class="portal-title">{{ portal?.title || '—' }}</span>
      </div>
      <div v-if="portal" class="portal-desc">{{ portal.description }}</div>
    </ElCard>

    <ElCard shadow="never" class="main-card">
      <ElEmpty v-if="!portal" description="未找到该系统入口" />
      <ElScrollbar v-else class="page-scroll">
        <div class="scroll-inner">
          <div v-for="group in groups" :key="group.id" class="group-block">
            <div class="group-title">{{ group.title }}</div>
            <div class="card-grid">
              <button
                v-for="item in group.items"
                :key="item.id"
                type="button"
                class="hub-card"
                @click="openItem(item)"
              >
                <div class="hub-card-title">
                  {{ item.title }}
                  <ElTag v-if="item.version" size="small" type="info">{{ item.version }}</ElTag>
                </div>
                <div class="hub-card-desc">{{ item.description }}</div>
                <div class="hub-card-path">{{ linkHint(item) }}</div>
              </button>
            </div>
          </div>
        </div>
      </ElScrollbar>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { ArrowLeft } from '@element-plus/icons-vue'
  import { computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { useMenuStore } from '@/store/modules/menu'
  import { findPortal, type HubLinkItem } from './catalog'
  import { getPortalGroups } from './portal-groups'

  defineOptions({ name: 'ProductHubPortal' })

  const route = useRoute()
  const router = useRouter()
  const menuStore = useMenuStore()

  const portalKey = computed(() => {
    const fromMeta = route.meta.portalKey
    if (typeof fromMeta === 'string' && fromMeta) return fromMeta
    return String(route.params.portalKey || '')
  })
  const portal = computed(() => findPortal(portalKey.value))
  const groups = computed(() => getPortalGroups(portalKey.value))

  function goHome() {
    menuStore.syncPortalMenu('/product-hub')
    router.push('/product-hub').catch(() => undefined)
  }

  function linkHint(item: HubLinkItem) {
    return item.kind === 'doc' ? `文档 · ${item.target}` : item.target
  }

  function openItem(item: HubLinkItem) {
    const path = item.kind === 'doc' ? `/product-hub/doc/${item.target}` : item.target
    menuStore.syncPortalMenu(path)
    router.push(path).catch(() => undefined)
  }
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page.scss';

  .product-hub-portal-page {
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .breadcrumb-card,
  .main-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;
  }

  .main-card {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;

    :deep(.el-card__body) {
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
    }
  }

  .breadcrumb-content {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  .portal-title {
    font-weight: 600;
  }

  .portal-desc {
    margin-top: 8px;
    font-size: 13px;
    color: var(--el-text-color-secondary);
    line-height: 1.5;
  }

  .page-scroll {
    flex: 1;
    min-height: 0;
  }

  .scroll-inner {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding-bottom: 24px;
  }

  .group-block {
    margin-bottom: 16px;
  }

  .group-title {
    font-size: 15px;
    font-weight: 600;
    margin-bottom: 12px;
  }

  .card-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: 12px;
  }

  .hub-card {
    text-align: left;
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 10px;
    padding: 14px 16px;
    background: var(--el-fill-color-blank);
    cursor: pointer;
    transition:
      border-color 0.15s,
      box-shadow 0.15s;

    &:hover {
      border-color: var(--el-color-primary-light-5);
      box-shadow: 0 2px 8px rgb(0 0 0 / 6%);
    }
  }

  .hub-card-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    font-weight: 600;
    margin-bottom: 6px;
  }

  .hub-card-desc {
    font-size: 12px;
    color: var(--el-text-color-regular);
    line-height: 1.5;
    margin-bottom: 8px;
  }

  .hub-card-path {
    font-size: 11px;
    color: var(--el-text-color-placeholder);
    word-break: break-all;
  }
</style>
