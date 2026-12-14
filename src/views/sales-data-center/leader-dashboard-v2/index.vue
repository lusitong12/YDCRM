<!-- 已合并至领导销售看板；保留文件供旧路径组件引用，路由已重定向 -->
<template>
  <div />
</template>

<script setup lang="ts">
  import { onMounted } from 'vue'
  import { useRouter } from 'vue-router'

  defineOptions({ name: 'LeaderDashboardV2Redirect' })

  const router = useRouter()
  onMounted(() => {
    router.replace('/sales-data-center/leader-dashboard')
  })
</script>