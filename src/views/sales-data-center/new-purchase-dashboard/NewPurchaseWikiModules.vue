<template>
  <ElCard shadow="never" class="wiki-modules">
    <template #header>
      <div class="hdr">
        <span>过程与转化（Wiki 对齐原型）</span>
        <span class="hdr-sub">表 · 柱 · 线 · 漏斗 · 下钻</span>
      </div>
    </template>
    <NpFilterScopeBar />

    <NpWikiModuleBlock title="拨打数据" sub="接通率趋势 + 员工拨打表（分页 · 导出）">
      <NpDialPanel :rows="data.dialStats" :trend="data.dialTrend" />
    </NpWikiModuleBlock>

    <NpWikiModuleBlock title="看课行为" sub="到课率柱图 · 峰值分钟下钻 · 列表导出">
      <NpWatchPanel :rows="data.watchLessons" />
    </NpWikiModuleBlock>

    <NpWikiModuleBlock title="课上转化" sub="漏斗 + 分员工转化表" detail-key="convert" @more="goDetail">
      <NpConvertPanel :blocks="data.convertBlocks" />
    </NpWikiModuleBlock>
  </ElCard>
</template>

<script setup lang="ts">
  import { useRouter } from 'vue-router'
  import type { NpWikiModulesData } from '@/types/new-purchase-wiki-modules'
  import NpFilterScopeBar from './components/NpFilterScopeBar.vue'
  import NpWikiModuleBlock from './components/NpWikiModuleBlock.vue'
  import { NP_MODULE_DETAIL_ROUTE, type NpWikiModuleKey } from './np-wiki-module-keys'
  import NpConvertPanel from './wiki-panels/NpConvertPanel.vue'
  import NpDialPanel from './wiki-panels/NpDialPanel.vue'
  import NpWatchPanel from './wiki-panels/NpWatchPanel.vue'

  defineProps<{ data: NpWikiModulesData }>()

  const router = useRouter()

  function goDetail(key: NpWikiModuleKey) {
    router.push({ name: NP_MODULE_DETAIL_ROUTE, query: { key } })
  }
</script>

<style scoped lang="scss">
  .wiki-modules {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;
  }

  .hdr {
    display: flex;
    align-items: baseline;
    gap: 12px;
  }

  .hdr-sub {
    font-size: 12px;
    font-weight: 400;
    color: var(--el-text-color-secondary);
  }
</style>