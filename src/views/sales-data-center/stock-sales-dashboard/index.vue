<template>
  <div v-loading="loading" class="crm-list-page stock-board-page">
    <ElScrollbar class="page-scroll">
      <div class="scroll-inner">
        <BoardLeaderInsight :items="insightItems" :weak-hint="data?.weakHint" />

        <ElCard shadow="never" class="filter-card">
          <ElForm :inline="true" class="filter-form" @submit.prevent>
            <ElFormItem label="库存标签" required>
              <ElSelect v-model="form.stockTag" placeholder="必选" style="width: 180px">
                <ElOption v-for="t in data?.stockTagOptions ?? []" :key="t" :label="t" :value="t" />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="课程日期" required>
              <ElSelect v-model="form.courseDate" placeholder="必选" style="width: 140px">
                <ElOption v-for="d in data?.courseDateOptions ?? []" :key="d" :label="d" :value="d" />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="业务部门">
              <ElInput v-model="form.dept" clearable placeholder="可选" style="width: 140px" />
            </ElFormItem>
            <ElFormItem>
              <ElButton type="primary" @click="load">查询</ElButton>
              <ElButton @click="reset">重置</ElButton>
            </ElFormItem>
          </ElForm>
          <p class="tip">T+1 时效；库存标签、课程日期为 Wiki 必选条件（近 6 个月标签）。</p>
          <p v-if="data" class="update-tip">数据更新时间：{{ data.updateTime }}</p>
        </ElCard>

        <StockCourseTable v-if="data?.courseRows.length" :rows="data.courseRows" @export="onExport" />
      </div>
    </ElScrollbar>
  </div>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import { computed, onMounted, reactive, ref } from 'vue'
  import { fetchStockBoard } from '@/api/stock-sales-dashboard'
  import type { StockBoardData } from '@/types/stock-sales-dashboard'
  import BoardLeaderInsight from '@/views/sales-data-center/components/BoardLeaderInsight.vue'
  import StockCourseTable from './StockCourseTable.vue'

  defineOptions({ name: 'SalesDataCenterStockDashboard' })

  const loading = ref(false)
  const data = ref<StockBoardData | null>(null)
  const form = reactive({ stockTag: '', courseDate: '', dept: '' })

  const insightItems = computed(() => {
    if (!data.value) return []
    return [
      { label: '一类占比', value: `${data.value.type1Share}%` },
      { label: '二类占比', value: `${data.value.type2Share}%` },
      {
        label: '当日转化率',
        value: `${data.value.developRate}%`,
        sub: '库存口径',
        alert: data.value.developRate < 22
      },
      { label: 'R 值', value: data.value.rValue }
    ]
  })

  async function load() {
    if (!form.stockTag || !form.courseDate) {
      ElMessage.warning('请选择库存标签与课程日期')
      return
    }
    loading.value = true
    try {
      const res = await fetchStockBoard({
        stockTag: form.stockTag,
        courseDate: form.courseDate
      })
      data.value = res.data
    } catch (e: unknown) {
      ElMessage.error(e instanceof Error ? e.message : '加载失败')
    } finally {
      loading.value = false
    }
  }

  function reset() {
    form.stockTag = ''
    form.courseDate = ''
    form.dept = ''
    data.value = null
  }

  function onExport() {
    ElMessage.success('导出任务已提交（Mock）')
  }

  onMounted(async () => {
    loading.value = true
    try {
      const res = await fetchStockBoard({})
      data.value = res.data
      form.stockTag = res.data.stockTagOptions[0] ?? ''
      form.courseDate = res.data.courseDateOptions[0] ?? ''
      await load()
    } catch {
      loading.value = false
    }
  })
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page.scss';

  .tip,
  .update-tip {
    margin: 4px 0 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
</style>