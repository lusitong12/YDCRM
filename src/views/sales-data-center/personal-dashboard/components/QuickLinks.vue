<template>
  <ElCard shadow="never" class="section-card">
    <div class="section-title">快捷入口</div>
    <div class="link-row">
      <ElButton v-for="item in links" :key="item.path" @click="go(item.path)">
        {{ item.label }}
      </ElButton>
    </div>
  </ElCard>
</template>

<script setup lang="ts">
  import { useRouter } from 'vue-router'

  defineOptions({ name: 'PersonalQuickLinks' })

  const router = useRouter()

  const links = [
    { label: '我的客户池', path: '/new-workbench/sales?tab=customer-pool' },
    { label: '待办任务', path: '/new-workbench/sales?tab=todo-tasks' },
    { label: '我的开户池', path: '/new-workbench/sales?tab=account-open-pool' },
    { label: '开户跟进报表', path: '/business-stats/account-open-follow' },
    { label: '新购销售看板', path: '/sales-data-center/new-purchase-dashboard' },
    { label: '升级仪表盘', path: '/sales-data-center/upgrade-dashboard' },
    { label: '客响报表', path: '/sales-data-center/kexiang' },
    { label: '客户跟进统计', path: '/business-stats/customer-follow' }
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
