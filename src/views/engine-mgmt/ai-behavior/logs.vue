<template>
  <!-- 引擎管理-AI行为捕捉-行为日志 -->
  <div class="crm-list-page">
    <AiBehaviorTabs active="logs" />
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="filterForm" class="filter-form-content" label-width="80px">
        <ElFormItem label="客户">
          <ElInput
            v-model="filterForm.customerName"
            clearable
            placeholder="姓名/昵称"
            style="width: 160px"
          />
        </ElFormItem>
        <ElFormItem label="行为动作">
          <ElInput
            v-model="filterForm.action"
            clearable
            placeholder="模糊搜索"
            style="width: 160px"
          />
        </ElFormItem>
        <ElFormItem label="捕捉类型">
          <ElSelect
            v-model="filterForm.captureType"
            clearable
            placeholder="全部"
            style="width: 120px"
          >
            <ElOption
              v-for="(label, value) in CAPTURE_TYPE_LABEL"
              :key="value"
              :label="label"
              :value="value"
            />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="捕捉时间">
          <ElDatePicker
            v-model="filterForm.dateRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            range-separator="至"
            start-placeholder="开始"
            end-placeholder="结束"
            style="width: 260px"
          />
        </ElFormItem>
        <ElFormItem label=" ">
          <div class="filter-buttons">
            <ElButton type="primary" :icon="Search" @click="handleSearch">查询</ElButton>
            <ElButton @click="handleReset">重置</ElButton>
          </div>
        </ElFormItem>
      </ElForm>
    </ElCard>

    <ElCard shadow="never" class="table-card">
      <div class="table-container">
        <ElTable v-loading="loading" :data="tableData" height="100%">
          <ElTableColumn
            prop="customerName"
            label="客户名称"
            min-width="100"
            show-overflow-tooltip
          />
          <ElTableColumn prop="phoneMasked" label="手机号" width="120" />
          <ElTableColumn prop="nickname" label="昵称" min-width="100" show-overflow-tooltip />
          <ElTableColumn prop="remarkName" label="备注名" min-width="110" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row.remarkName || '-' }}
            </template>
          </ElTableColumn>
          <ElTableColumn prop="captureTime" label="捕捉时间" width="170" />
          <ElTableColumn label="类型" width="90">
            <template #default="{ row }">
              {{ CAPTURE_TYPE_LABEL[row.captureType as CaptureType] }}
            </template>
          </ElTableColumn>
          <ElTableColumn prop="action" label="行为动作" min-width="110" show-overflow-tooltip />
          <ElTableColumn
            prop="behaviorDef"
            label="行为定义"
            min-width="160"
            show-overflow-tooltip
          />
          <ElTableColumn label="捕捉内容" min-width="260">
            <template #default="{ row }">
              <div v-if="row.captureType === 'semantic'" class="content-cell">
                <ElButton link type="primary" @click="openFullContent(row)">
                  {{ buildSemanticPreview(row) }}
                </ElButton>
              </div>
              <div v-else class="content-cell keyword-html" v-html="buildKeywordHtml(row)" />
            </template>
          </ElTableColumn>
          <ElTableColumn prop="salesOwner" label="负责销售" width="110" show-overflow-tooltip />
        </ElTable>
      </div>
      <div class="pagination-container">
        <ElPagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadList"
          @current-change="loadList"
        />
      </div>
    </ElCard>

    <ElDialog v-model="fullVisible" title="捕捉内容全文" width="560px" destroy-on-close>
      <p class="full-prefix">{{ fullPrefix }}</p>
      <p class="full-body">{{ fullText }}</p>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  import { Search } from '@element-plus/icons-vue'
  import { ElMessage } from 'element-plus'
  import { onMounted, reactive, ref } from 'vue'
  import { fetchAiBehaviorLogList } from '@/api/ai-behavior'
  import {
    CAPTURE_TYPE_LABEL,
    LOG_PREFIX_LABEL,
    type AiBehaviorLogItem,
    type CaptureType,
    type LogContentPrefix
  } from '@/types/ai-behavior'
  import AiBehaviorTabs from './AiBehaviorTabs.vue'

  defineOptions({ name: 'EngineMgmtAiBehaviorLogs' })

  const loading = ref(false)
  const tableData = ref<AiBehaviorLogItem[]>([])
  const pagination = reactive({ page: 1, pageSize: 20, total: 0 })
  const filterForm = reactive({
    customerName: '',
    action: '',
    captureType: '' as CaptureType | '',
    dateRange: [] as string[]
  })
  const fullVisible = ref(false)
  const fullPrefix = ref('')
  const fullText = ref('')

  function escapeHtml(text: string) {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
  }

  function prefixText(row: AiBehaviorLogItem) {
    const key = row.contentPrefix as LogContentPrefix
    if (key === 'group') {
      return `群聊(${row.groupName || '未命名群'})`
    }
    return LOG_PREFIX_LABEL[key] || ''
  }

  function firstTwoSentences(text: string) {
    const parts = text.match(/[^。！？.!?]+[。！？.!?]?/g) || [text]
    if (parts.length <= 2) return text
    return parts.slice(0, 2).join('')
  }

  function buildSemanticPreview(row: AiBehaviorLogItem) {
    const preview = firstTwoSentences(row.captureContent)
    return `${prefixText(row)}：${preview}`
  }

  function escapeRegExp(text: string) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  }

  /** 关键词：优先展示命中句并标红 */
  function pickKeywordSentence(content: string, keywords: string[]) {
    const sentences = content.match(/[^。！？.!?]+[。！？.!?]?/g) || [content]
    const hit = sentences.find((s) => keywords.some((k) => k && s.includes(k)))
    return hit || content
  }

  function buildKeywordHtml(row: AiBehaviorLogItem) {
    const prefix = escapeHtml(prefixText(row))
    const kwsRaw = [...new Set((row.hitKeywords || []).filter(Boolean))].sort(
      (a, b) => b.length - a.length
    )
    const sentence = pickKeywordSentence(row.captureContent, kwsRaw)
    const body = escapeHtml(sentence)
    const kws = kwsRaw.map((k) => escapeHtml(k)).filter(Boolean)
    if (!kws.length) return `${prefix}：${body}`
    const re = new RegExp(`(${kws.map(escapeRegExp).join('|')})`, 'g')
    const highlighted = body.replace(re, '<mark>$1</mark>')
    return `${prefix}：${highlighted}`
  }

  function openFullContent(row: AiBehaviorLogItem) {
    fullPrefix.value = prefixText(row)
    fullText.value = row.captureContent
    fullVisible.value = true
  }

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchAiBehaviorLogList({
        page: pagination.page,
        pageSize: pagination.pageSize,
        action: filterForm.action || undefined,
        customerName: filterForm.customerName || undefined,
        captureType: filterForm.captureType || undefined,
        dateFrom: filterForm.dateRange?.[0],
        dateTo: filterForm.dateRange?.[1]
      })
      tableData.value = res.data.list
      pagination.total = res.data.total
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败')
    } finally {
      loading.value = false
    }
  }

  function handleSearch() {
    pagination.page = 1
    loadList()
  }

  function handleReset() {
    filterForm.customerName = ''
    filterForm.action = ''
    filterForm.captureType = ''
    filterForm.dateRange = []
    handleSearch()
  }

  onMounted(() => {
    loadList()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .content-cell {
    line-height: 1.5;
    word-break: break-all;
  }

  .keyword-html {
    :deep(mark) {
      background: transparent;
      color: var(--el-color-danger);
      font-weight: 600;
      padding: 0;
    }
  }

  .full-prefix {
    margin: 0 0 8px;
    color: var(--el-text-color-secondary);
    font-size: 13px;
  }

  .full-body {
    margin: 0;
    line-height: 1.7;
    white-space: pre-wrap;
    word-break: break-all;
  }
</style>
