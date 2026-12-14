<template>
  <div />
</template>

<script setup lang="ts">
  import { onMounted } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  /** 兼容旧入口：跳转到统一三栏设计器并定位节点 */
  defineOptions({ name: 'EngineMgmtSopSubFlowRedirect' })

  const route = useRoute()
  const router = useRouter()

  onMounted(() => {
    router.replace({
      path: `/engine-mgmt/sop/stage-flow/${route.params.sopId}`,
      query: { nodeId: String(route.params.nodeId || '') }
    })
  })
</script>
