<!-- 布局内容 -->
<template>
  <div class="layout-content" :class="{ 'no-basic-layout': isFullPage }" :style="containerStyle">
    <RouterView v-if="isRefresh" v-slot="{ Component, route }">
      <!-- 路由信息调试 -->
      <div v-if="isOpenRouteInfo === 'true'" class="route-info">
        router meta：{{ route.meta }}
      </div>

      <!--
        KeepAlive 页禁止外包 Transition：leave 的 opacity:0 会留在缓存 vnode 上，
        返回时页面空白、须刷新才恢复（产品工作台 ← CRM 即此问题）。
      -->
      <KeepAlive :max="20" :exclude="keepAliveExclude">
        <component
          v-if="Component && route.meta.keepAlive"
          class="art-page-view"
          :class="{ 'art-page-view--flow': route.meta.pageFlow }"
          :is="Component"
          :key="route.path"
        />
      </KeepAlive>

      <Transition :name="showTransitionMask ? '' : actualTransition">
        <component
          v-if="Component && !route.meta.keepAlive"
          class="art-page-view"
          :class="{ 'art-page-view--flow': route.meta.pageFlow }"
          :is="Component"
          :key="route.path"
        />
      </Transition>
    </RouterView>

    <!-- 全屏页面切换过渡遮罩（用于提升页面切换视觉体验） -->
    <Teleport to="body">
      <div v-show="showTransitionMask" class="full-page-mask" />
    </Teleport>
  </div>
</template>
<script setup lang="ts">
  import '@/assets/styles/transition.scss'
  import type { CSSProperties } from 'vue'
  import { useRoute } from 'vue-router'
  import { useSettingStore } from '@/store/modules/setting'
  import { useWorktabStore } from '@/store/modules/worktab'

  defineOptions({ name: 'ArtPageContent' })

  const route = useRoute()
  const { pageTransition, containerWidth, refresh } = storeToRefs(useSettingStore())
  const { keepAliveExclude } = storeToRefs(useWorktabStore())

  const isRefresh = shallowRef(true)
  const isOpenRouteInfo = import.meta.env.VITE_OPEN_ROUTE_INFO
  const showTransitionMask = ref(false)

  // 检查当前路由是否需要使用无基础布局模式
  const isFullPage = computed(() => route.matched.some((r) => r.meta?.isFullPage))
  const prevIsFullPage = ref(isFullPage.value)

  // 从全屏返回时禁用过渡，避免内容空白
  const actualTransition = computed(() =>
    prevIsFullPage.value && !isFullPage.value ? '' : pageTransition.value
  )

  // 监听全屏状态变化，显示过渡遮罩
  watch(isFullPage, (val, oldVal) => {
    if (val !== oldVal) {
      showTransitionMask.value = true
      setTimeout(() => {
        showTransitionMask.value = false
      }, 50)
    }

    nextTick(() => {
      prevIsFullPage.value = val
    })
  })

  const containerStyle = computed(
    (): CSSProperties =>
      isFullPage.value
        ? {
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100vh',
            zIndex: 2500,
            background: 'var(--art-bg-color)'
          }
        : {
            maxWidth: containerWidth.value
          }
  )

  const reload = () => {
    isRefresh.value = false
    nextTick(() => {
      isRefresh.value = true
    })
  }

  watch(refresh, reload, { flush: 'post' })
</script>

<style lang="scss" scoped>
  .layout-content {
    &.no-basic-layout {
      overflow: auto;
    }
  }

  .route-info {
    padding: 6px 8px;
    margin-bottom: 12px;
    font-size: 14px;
    color: var(--art-gray-600);
    background: var(--art-gray-200);
    border: 1px solid var(--art-border-dashed-color);
    border-radius: 6px;
  }

  .full-page-mask {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 2000;
    width: 100vw;
    height: 100vh;
    pointer-events: none;
    background-color: var(--art-main-bg-color);
  }
</style>

<style lang="scss">
  /** 文档/规划页：内容高度随内容撑开，整页滚动 */
  .layout-content:has(.art-page-view--flow) {
    height: auto !important;
  }

  .art-page-view--flow {
    height: auto !important;
    min-height: auto !important;
    overflow: visible !important;
    box-sizing: border-box;
  }
</style>
