<template>
  <!-- 发送批次：圈选、已发、没发、失败 -->
  <div class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="query" label-width="80px">
        <div class="filter-form-content">
          <ElFormItem label="策略">
            <ElInput v-model="query.strategyName" clearable placeholder="策略名称" />
          </ElFormItem>
          <ElFormItem label="来源">
            <ElSelect v-model="query.source" clearable placeholder="全部">
              <ElOption label="策略自动" value="auto" />
              <ElOption label="手动圈选" value="manual" />
            </ElSelect>
          </ElFormItem>
          <ElFormItem label=" ">
            <div class="filter-buttons">
              <ElButton type="primary" @click="search">查询</ElButton>
              <ElButton @click="reset">重置</ElButton>
            </div>
          </ElFormItem>
        </div>
      </ElForm>
    </ElCard>
    <ElCard shadow="never" class="table-card">
      <div class="table-container">
        <ElTable v-loading="loading" :data="list" height="100%">
          <ElTableColumn prop="id" label="批次" width="80" />
          <ElTableColumn label="来源" width="110">
            <template #default="{ row }">{{ BATCH_SOURCE_LABEL[row.source] }}</template>
          </ElTableColumn>
          <ElTableColumn prop="strategyName" label="策略" min-width="140" />
          <ElTableColumn prop="circled" label="圈选" width="80" />
          <ElTableColumn prop="sent" label="已发" width="80" />
          <ElTableColumn prop="missed" label="没发" width="80" />
          <ElTableColumn prop="failed" label="失败" width="80" />
          <ElTableColumn prop="operator" label="操作人" width="90" />
          <ElTableColumn prop="createdAt" label="时间" width="160" />
          <ElTableColumn label="操作" width="100" fixed="right">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openDetail(row.id)">明细</ElButton>
            </template>
          </ElTableColumn>
          <template #empty><ElEmpty description="暂无" /></template>
        </ElTable>
      </div>
      <div class="pagination-wrap">
        <ElPagination
          v-model:current-page="query.page"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="load"
          @size-change="search"
        />
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { onMounted, reactive, ref } from 'vue'
  import { useRouter } from 'vue-router'
  import { fetchBatches } from '@/api/sop-standard'
  import { BATCH_SOURCE_LABEL, type BatchSource, type SopBatch } from '@/types/sop-standard'

  const router = useRouter()
  const loading = ref(false)
  const list = ref<SopBatch[]>([])
  const total = ref(0)
  const query = reactive({
    strategyName: '',
    source: '' as '' | BatchSource,
    page: 1,
    pageSize: 10
  })

  async function load() {
    loading.value = true
    try {
      const res = await fetchBatches(query)
      list.value = res.data.list
      total.value = res.data.total
    } finally {
      loading.value = false
    }
  }

  function search() {
    query.page = 1
    load()
  }

  function reset() {
    query.strategyName = ''
    query.source = ''
    search()
  }

  function openDetail(id: string) {
    router.push(`/intelligent-sop/execution/batch/${id}`)
  }

  onMounted(load)
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .pagination-wrap {
    display: flex;
    justify-content: flex-end;
    margin-top: 16px;
  }
</style>
