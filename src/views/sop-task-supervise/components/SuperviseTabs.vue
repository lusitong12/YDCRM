<template>
  <ElRadioGroup v-if="showInlineTabs" :model-value="active" class="supervise-tabs" @change="onChange">
    <ElRadioButton value="team">团队</ElRadioButton>
    <ElRadioButton value="staff">员工</ElRadioButton>
    <ElRadioButton value="task">任务</ElRadioButton>
  </ElRadioGroup>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useRoute, useRouter } from 'vue-router'

  defineOptions({ name: 'SuperviseTabs' })

  type TabKey = 'team' | 'staff' | 'task'

  const route = useRoute()
  const router = useRouter()

  /** 新工作台壳已有 ElTabs，内嵌页不再重复展示 */
  const showInlineTabs = computed(() => !route.path.includes('/new-workbench/'))

  const active = computed<TabKey>(() => {
    const q = String(route.query.tab || '')
    if (q === 'staff' || q === 'task' || q === 'team') return q
    const path = route.path
    if (path.includes('/staff')) return 'staff'
    if (path.includes('/task')) return 'task'
    return 'team'
  })

  function onChange(val: string | number | boolean | undefined) {
    const key = String(val) as TabKey
    if (key === active.value) return
    router.push({ path: '/new-workbench/sop-supervise', query: { tab: key } })
  }
</script>

<style lang="scss" scoped>
  .supervise-tabs {
    margin-bottom: 12px;
  }
</style>
