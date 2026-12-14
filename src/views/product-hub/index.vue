<template>
  <!-- 产品工作台门户：系统入口（含源达 CRM / 新CRM 等） -->
  <div class="crm-list-page product-hub-page">
    <ElScrollbar class="page-scroll">
      <div class="scroll-inner">
        <ElCard shadow="never" class="hero-card">
          <div class="hero-title">产品工作台</div>
          <div class="hero-desc">
            本页只展示系统入口，无左侧菜单。点击入口直接进入对应子系统，并显示该系统功能菜单；可通过「返回工作台」回到此处。
          </div>
        </ElCard>

        <ElCard shadow="never" class="main-card">
          <div class="portal-grid">
            <button
              v-for="portal in PORTAL_ENTRIES"
              :key="portal.key"
              type="button"
              class="portal-card"
              @click="goPortal(portal.key)"
            >
              <div class="portal-card-title">{{ portal.title }}</div>
              <div class="portal-card-desc">{{ portal.description }}</div>
              <div class="portal-card-action">进入 →</div>
            </button>
          </div>
        </ElCard>
      </div>
    </ElScrollbar>
  </div>
</template>

<script setup lang="ts">
  import { useRouter } from 'vue-router'
  import { useMenuStore } from '@/store/modules/menu'
  import { PORTAL_ENTRIES, type PortalKey } from './catalog'
  import { PORTAL_DEFAULT_PATHS } from './portal-context'

  defineOptions({ name: 'ProductHubIndex' })

  const router = useRouter()
  const menuStore = useMenuStore()

  function goPortal(key: PortalKey) {
    const path = PORTAL_DEFAULT_PATHS[key]
    // 先切侧栏再直达子系统首页，跳过中间目录页
    menuStore.syncPortalMenu(path)
    router.push(path).catch(() => undefined)
  }
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page.scss';

  .product-hub-page {
    min-height: 0;
  }

  .page-scroll {
    flex: 1;
    min-height: 0;
  }

  .scroll-inner {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding-bottom: 24px;
  }

  .hero-card,
  .main-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;
  }

  .hero-title {
    font-size: 20px;
    font-weight: 700;
    margin-bottom: 8px;
  }

  .hero-desc {
    font-size: 13px;
    color: var(--el-text-color-secondary);
    line-height: 1.6;
  }

  .portal-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
    gap: 16px;
  }

  .portal-card {
    text-align: left;
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 12px;
    padding: 20px 18px;
    background: var(--el-fill-color-blank);
    cursor: pointer;
    transition:
      border-color 0.15s,
      box-shadow 0.15s;

    &:hover {
      border-color: var(--el-color-primary-light-5);
      box-shadow: 0 2px 10px rgb(0 0 0 / 7%);
    }
  }

  .portal-card-title {
    font-size: 18px;
    font-weight: 700;
    margin-bottom: 10px;
  }

  .portal-card-desc {
    font-size: 13px;
    color: var(--el-text-color-regular);
    line-height: 1.55;
    min-height: 40px;
    margin-bottom: 16px;
  }

  .portal-card-action {
    font-size: 13px;
    color: var(--el-color-primary);
    font-weight: 600;
  }
</style>
