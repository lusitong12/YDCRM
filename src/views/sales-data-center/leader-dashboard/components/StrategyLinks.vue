<template>
  <ElCard shadow="never" class="section-card">
    <div class="section-title">策略调整入口</div>
    <div class="link-row">
      <ElButton v-for="item in links" :key="item.path" type="primary" plain @click="go(item.path)">
        {{ item.label }}
      </ElButton>
    </div>
  </ElCard>
</template>

<script setup lang="ts">
  import { useRouter } from 'vue-router'

  defineOptions({ name: 'LeaderStrategyLinks' })

  const router = useRouter()
  const links = [
    { label: '待办任务监管', path: '/new-workbench/sop-supervise' },
    { label: '催到课客户明细', path: '/business-stats/urge-customer' },
    { label: '催到课课次明细', path: '/business-stats/urge-session' },
    { label: '销售工作台待办', path: '/new-workbench/sales?tab=todo-tasks' },
    { label: '开户跟进报表', path: '/business-stats/account-open-follow' },
    { label: '我的开户池', path: '/new-workbench/sales?tab=account-open-pool' },
    { label: '客响报表', path: '/sales-data-center/kexiang' },
    { label: '期次统计', path: '/new-workbench/class-stats' }
  ]

  function go(path: string) {
    const [p, q] = path.split('?')
    if (!q) {
      router.push(p)
      return
    }
    const query: Record<string, string> = {}
    q.split('&').forEach((pair) => {
      const [k, v] = pair.split('=')
      if (k) query[k] = v || ''
    })
    router.push({ path: p, query })
  }
</script>

<style scoped lang="scss">
  .section-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 16px 20px;
    }
  }

  .section-title {
    margin-bottom: 12px;
    font-size: 15px;
    font-weight: 600;
  }

  .link-row {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }
</style>
