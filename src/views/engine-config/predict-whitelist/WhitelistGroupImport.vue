<template>
  <div class="whitelist-group-import">
    <div class="import-row">
      <span class="auto-label">商分导入:</span>
      <ElButton :disabled="disabled" @click="downloadWhitelistGroupTemplate">下载模板</ElButton>
      <ElUpload
        :show-file-list="false"
        :disabled="disabled"
        accept=".xlsx,.xls"
        :before-upload="beforeImportUpload"
      >
        <ElButton type="primary" :disabled="disabled" :loading="importing">
          导入分组数据
        </ElButton>
      </ElUpload>
      <span class="import-tip">Excel 列：工号、姓名、分组；按工号匹配，整批覆盖</span>
    </div>

    <ElAlert
      v-if="resultText"
      :type="resultType"
      show-icon
      :closable="true"
      class="import-alert"
      @close="clearResult"
    >
      <template #title>{{ resultText }}</template>
      <div v-if="failRows.length" class="import-fail-list">
        <div v-for="f in failRows" :key="`${f.rowNo}-${f.employeeNo}`">
          第 {{ f.rowNo }} 行 · {{ f.employeeNo }} {{ f.salesName }}：{{ f.reason }}
        </div>
      </div>
      <div v-if="warnRows.length" class="import-fail-list is-warn">
        <div v-for="f in warnRows" :key="`w-${f.rowNo}-${f.employeeNo}`">
          第 {{ f.rowNo }} 行 · {{ f.reason }}
        </div>
      </div>
    </ElAlert>
  </div>
</template>

<script setup lang="ts">
  import { ElMessage, type UploadRawFile } from 'element-plus'
  import { ref } from 'vue'
  import type { WhitelistImportFailItem, WhitelistSalesRow } from '@/types/predict-level'
  import {
    applyImportGroupsToSalesList,
    downloadWhitelistGroupTemplate,
    matchWhitelistImportRows,
    parseWhitelistGroupExcel
  } from './import-group'

  const MAX_IMPORT_BYTES = 5 * 1024 * 1024
  const ALLOWED_EXT = /\.(xlsx|xls)$/i

  const props = defineProps<{
    disabled?: boolean
    salesList: WhitelistSalesRow[]
  }>()

  const emit = defineEmits<{
    applied: []
  }>()

  const importing = ref(false)
  const resultText = ref('')
  const resultType = ref<'success' | 'warning' | 'error'>('success')
  const failRows = ref<WhitelistImportFailItem[]>([])
  const warnRows = ref<WhitelistImportFailItem[]>([])

  function clearResult() {
    resultText.value = ''
    failRows.value = []
    warnRows.value = []
  }

  function reset() {
    clearResult()
    importing.value = false
  }

  function beforeImportUpload(file: UploadRawFile) {
    if (importing.value) return false
    if (!ALLOWED_EXT.test(file.name)) {
      ElMessage.error('仅支持 .xlsx / .xls')
      return false
    }
    if (file.size > MAX_IMPORT_BYTES) {
      ElMessage.error('文件过大，请控制在 5MB 以内')
      return false
    }
    void runImport(file)
    return false
  }

  async function runImport(file: UploadRawFile) {
    if (!props.salesList.length) {
      ElMessage.warning('销售池尚未加载，请稍后重试')
      return
    }
    importing.value = true
    clearResult()
    try {
      const buffer = await file.arrayBuffer()
      const rows = parseWhitelistGroupExcel(buffer)
      const preview = matchWhitelistImportRows(rows, props.salesList)
      if (!preview.ok) {
        resultType.value = 'error'
        resultText.value = `导入失败：共 ${preview.fails.length} 处错误，未写入任何分组`
        failRows.value = preview.fails
        warnRows.value = preview.nameWarnings
        ElMessage.error('导入失败，请按失败明细修正后重试')
        return
      }
      applyImportGroupsToSalesList(props.salesList, preview.groupByEmployeeNo)
      warnRows.value = preview.nameWarnings
      if (preview.nameWarnings.length) {
        resultType.value = 'warning'
        resultText.value = `已导入 ${preview.matchedCount} 人分组（草稿）；存在姓名不一致警告，请确认后点【确定】保存`
      } else {
        resultType.value = 'success'
        resultText.value = `已导入 ${preview.matchedCount} 人分组（草稿）；文件外销售已置为不参与，请确认后点【确定】保存`
      }
      emit('applied')
      ElMessage.success('导入成功，请确认后点击确定保存')
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : '导入失败'
      resultType.value = 'error'
      resultText.value = msg
      ElMessage.error(msg)
    } finally {
      importing.value = false
    }
  }

  defineExpose({ reset })
</script>

<style scoped lang="scss">
  .import-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
  }

  .auto-label {
    margin-right: 0;
    color: var(--el-text-color-regular);
  }

  .import-tip {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .import-alert {
    margin-bottom: 12px;
  }

  .import-fail-list {
    margin-top: 6px;
    max-height: 120px;
    overflow: auto;
    font-size: 12px;
    line-height: 1.6;

    &.is-warn {
      color: var(--el-color-warning);
    }
  }
</style>
