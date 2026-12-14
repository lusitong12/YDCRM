<!-- 系统首页：兼容旧书签，进入后跳转产品工作台门户 -->
<template>
  <div class="page-container system-home-page">
    <el-card class="welcome-card" shadow="never" v-loading="true">
      <div class="welcome-inner">
        <p class="welcome-label">正在进入</p>
        <h2 class="welcome-title">产品工作台</h2>
        <p class="welcome-desc">统一进入 CRM、小程序、原型示意、流程图与产品文档。</p>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
  import { onMounted } from 'vue'
  import { useRouter } from 'vue-router'

  defineOptions({ name: 'SystemHomePage' })

  const router = useRouter()

  onMounted(() => {
    router.replace('/product-hub')
  })
</script>

<style scoped lang="scss">
  .system-home-page {
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: 16px;
    box-sizing: border-box;
  }

  .welcome-card {
    flex-shrink: 0;
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 20px;
    }
  }

  .welcome-inner {
    .welcome-label {
      margin: 0 0 8px;
      font-size: 14px;
      color: var(--el-text-color-secondary);
    }

    .welcome-title {
      margin: 0 0 12px;
      font-size: 22px;
      font-weight: 600;
      color: var(--el-text-color-primary);
    }

    .welcome-desc {
      margin: 0;
      font-size: 14px;
      line-height: 1.6;
      color: var(--el-text-color-regular);
    }
  }
</style>
