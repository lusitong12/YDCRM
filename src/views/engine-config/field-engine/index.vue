<template>
  <!-- 引擎配置-字段引擎：驱动我的客户池列与筛选项 -->
  <div class="crm-list-page">
    <ElCard shadow="never" class="table-card">
      <div class="table-toolbar">
        <div class="toolbar-left">
          <span class="page-tip">页面：我的客户池</span>
          <ElSelect
            v-model="deptIds"
            multiple
            collapse-tags
            clearable
            placeholder="适用部门（空=全部门）"
            style="width: 320px; margin-left: 12px"
          >
            <ElOption v-for="d in deptOptions" :key="d.id" :label="d.name" :value="d.id" />
          </ElSelect>
        </div>
        <ElButton type="primary" :loading="saving" @click="handleSave">保存配置</ElButton>
      </div>
      <div class="table-container">
        <ElTable v-loading="loading" :data="tableData" height="100%" row-key="id">
          <ElTableColumn prop="sort" label="排序" width="70" align="center" />
          <ElTableColumn prop="fieldName" label="字段名称" min-width="140" />
          <ElTableColumn prop="apiName" label="字段标识" min-width="140" />
          <ElTableColumn prop="showInList" label="列表展示" width="110" align="center">
            <template #default="{ row }">
              <ElSwitch v-model="row.showInList" :disabled="row.fixed" />
            </template>
          </ElTableColumn>
          <ElTableColumn prop="showInQuery" label="查询项" width="110" align="center">
            <template #default="{ row }">
              <ElSwitch v-model="row.showInQuery" />
            </template>
          </ElTableColumn>
          <ElTableColumn label="固定" width="90" align="center">
            <template #default="{ row }">
              <ElTag v-if="row.fixed" size="small" type="info">固定</ElTag>
              <span v-else>—</span>
            </template>
          </ElTableColumn>
          <ElTableColumn label="操作" fixed="right" width="160">
            <template #default="{ row, $index }">
              <ElButton link type="primary" :disabled="$index === 0" @click="moveRow($index, -1)">上移</ElButton>
              <ElButton
                link
                type="primary"
                :disabled="$index === tableData.length - 1"
                @click="moveRow($index, 1)"
              >
                下移
              </ElButton>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import { onMounted, ref } from 'vue'
  import { fetchBizDeptOptions, fetchFieldEngineList, saveFieldEngineList } from '@/api/sales-intent'
  import type { FieldEngineItem } from '@/types/sales-intent'

  defineOptions({ name: 'EngineConfigFieldEngine' })

  const loading = ref(false)
  const saving = ref(false)
  const tableData = ref<FieldEngineItem[]>([])
  const deptOptions = ref<Array<{ id: string; name: string }>>([])
  const deptIds = ref<string[]>([])

  async function loadList() {
    loading.value = true
    try {
      const res = await fetchFieldEngineList()
      tableData.value = res.data.map((item, index) => ({ ...item, sort: index + 1 }))
      const firstDepts = res.data.find((i) => i.deptIds?.length)?.deptIds || []
      deptIds.value = [...firstDepts]
    } catch (error: any) {
      ElMessage.error(error.message || '加载失败')
    } finally {
      loading.value = false
    }
  }

  function moveRow(index: number, delta: number) {
    const target = index + delta
    if (target < 0 || target >= tableData.value.length) return
    const list = [...tableData.value]
    const [item] = list.splice(index, 1)
    list.splice(target, 0, item)
    tableData.value = list.map((row, i) => ({ ...row, sort: i + 1 }))
  }

  async function handleSave() {
    saving.value = true
    try {
      const payload = tableData.value.map((item) => ({
        ...item,
        deptIds: [...deptIds.value]
      }))
      const res = await saveFieldEngineList(payload)
      tableData.value = res.data
      ElMessage.success('保存成功，客户池将按新配置渲染')
    } catch (error: any) {
      ElMessage.error(error.message || '保存失败')
    } finally {
      saving.value = false
    }
  }

  onMounted(async () => {
    try {
      const deptRes = await fetchBizDeptOptions()
      deptOptions.value = deptRes.data
    } catch (error: any) {
      ElMessage.error(error.message || '部门加载失败')
    }
    loadList()
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .toolbar-left {
    display: flex;
    align-items: center;
  }

  .page-tip {
    color: var(--el-text-color-secondary);
    font-size: 13px;
  }
</style>
