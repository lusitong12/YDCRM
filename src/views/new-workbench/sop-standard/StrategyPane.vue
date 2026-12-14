<template>
  <!-- 策略配置：经理按部门、班发布策略，并可按标签或指定客户排除 -->
  <div class="crm-list-page">
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="query" label-width="80px">
        <div class="filter-form-content">
          <ElFormItem label="策略名称">
            <ElInput v-model="query.name" clearable placeholder="请输入策略名称" />
          </ElFormItem>
          <ElFormItem label="状态">
            <ElSelect v-model="query.status" clearable placeholder="全部">
              <ElOption label="草稿" value="draft" />
              <ElOption label="已发布" value="published" />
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
      <div class="table-toolbar">
        <ElButton type="primary" @click="openCreate">新增策略</ElButton>
      </div>
      <div class="table-container">
        <ElTable v-loading="loading" :data="list" height="100%">
          <ElTableColumn prop="name" label="策略名称" min-width="140" show-overflow-tooltip />
          <ElTableColumn prop="deptName" label="部门" width="110" />
          <ElTableColumn label="排除客户" min-width="160" show-overflow-tooltip>
            <template #default="{ row }">{{ excludeText(row) }}</template>
          </ElTableColumn>
          <ElTableColumn label="班" min-width="140" show-overflow-tooltip>
            <template #default="{ row }">{{ classText(row) }}</template>
          </ElTableColumn>
          <ElTableColumn label="圈人" min-width="150" show-overflow-tooltip>
            <template #default="{ row }">{{ audienceText(row.audience) }}</template>
          </ElTableColumn>
          <ElTableColumn label="通道" width="80">
            <template #default="{ row }">{{ SEND_CHANNEL_LABEL[row.channel] }}</template>
          </ElTableColumn>
          <ElTableColumn label="素材" min-width="240">
            <template #default="{ row }">
              <div class="material-tags">
                <ElTag v-for="item in row.materials" :key="item.id" size="small">
                  {{ MATERIAL_KIND_LABEL[item.kind] }} · {{ item.name }}
                </ElTag>
              </div>
            </template>
          </ElTableColumn>
          <ElTableColumn label="发送时间" min-width="150" show-overflow-tooltip>
            <template #default="{ row }">{{ scheduleText(row.schedule) }}</template>
          </ElTableColumn>
          <ElTableColumn label="状态" width="90">
            <template #default="{ row }">
              <ElTag :type="row.status === 'published' ? 'success' : 'info'">
                {{ STRATEGY_STATUS_LABEL[row.status] }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="updatedAt" label="更新时间" width="160" />
          <ElTableColumn label="操作" width="240" fixed="right">
            <template #default="{ row }">
              <ElButton link type="primary" @click="openEdit(row)">编辑</ElButton>
              <ElButton
                v-if="row.status === 'published'"
                link
                type="primary"
                @click="simulate(row)"
              >
                模拟到点发送
              </ElButton>
              <ElButton link type="primary" @click="toggle(row)">
                {{ row.status === 'published' ? '撤回' : '发布' }}
              </ElButton>
              <ElButton link type="danger" @click="remove(row)">删除</ElButton>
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
    <StrategyDialog v-model="dialogVisible" :row="editing" @saved="load" />
  </div>
</template>

<script setup lang="ts">
  import { onMounted, reactive, ref } from 'vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import {
    deleteStrategy,
    fetchStrategies,
    setStrategyStatus,
    simulateStrategySend
  } from '@/api/sop-standard'
  import {
    MATERIAL_KIND_LABEL,
    SEND_CHANNEL_LABEL,
    STRATEGY_STATUS_LABEL,
    audienceText,
    excludeText,
    scheduleText,
    type SopStrategy,
    type StrategyStatus
  } from '@/types/sop-standard'
  import StrategyDialog from './StrategyDialog.vue'

  const loading = ref(false)
  const list = ref<SopStrategy[]>([])
  const total = ref(0)
  const dialogVisible = ref(false)
  const editing = ref<SopStrategy | null>(null)
  const query = reactive({ name: '', status: '' as '' | StrategyStatus, page: 1, pageSize: 10 })

  function classText(row: SopStrategy) {
    return row.classScope === 'all' ? '全部班' : row.classNames.join('、')
  }

  async function load() {
    loading.value = true
    try {
      const res = await fetchStrategies(query)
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
    query.name = ''
    query.status = ''
    search()
  }

  function openCreate() {
    editing.value = null
    dialogVisible.value = true
  }

  function openEdit(row: SopStrategy) {
    editing.value = row
    dialogVisible.value = true
  }

  function errorText(error: unknown) {
    return error instanceof Error ? error.message : '操作失败'
  }

  async function toggle(row: SopStrategy) {
    const next = row.status === 'published' ? 'draft' : 'published'
    try {
      await setStrategyStatus(row.id, next)
      ElMessage.success(next === 'published' ? '已发布' : '已撤回')
      await load()
    } catch (error) {
      ElMessage.error(errorText(error))
    }
  }

  async function remove(row: SopStrategy) {
    try {
      await ElMessageBox.confirm(`删除策略「${row.name}」？`, '删除策略', { type: 'warning' })
    } catch {
      return
    }
    try {
      await deleteStrategy(row.id)
      ElMessage.success('已删除')
      await load()
    } catch (error) {
      ElMessage.error(errorText(error))
    }
  }

  async function simulate(row: SopStrategy) {
    try {
      await ElMessageBox.confirm(
        '按当前策略范围圈选客户，并通过句子发送一版演示批次。',
        '模拟到点发送'
      )
    } catch {
      return
    }
    try {
      const res = await simulateStrategySend(row.id)
      const data = res.data
      ElMessage.success(
        `已生成批次，圈选 ${data.circled} 人，已发 ${data.sent} 人，没发 ${data.missed} 人，失败 ${data.failed} 人`
      )
    } catch (error) {
      ElMessage.error(errorText(error))
    }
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

  .material-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
</style>
