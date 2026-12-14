<template>
  <ElDialog
    :model-value="visible"
    title="选择同步标签"
    width="640px"
    append-to-body
    destroy-on-close
    @update:model-value="emit('update:visible', $event)"
  >
    <div class="selected-panel">
      <div class="panel-title">已选标签（可上下调整顺序）</div>
      <div v-if="localSelected.length" class="selected-list">
        <div v-for="(tag, idx) in localSelected" :key="tag.id" class="selected-item">
          <span class="order">{{ idx + 1 }}</span>
          <ElTag :type="tag.type === 'intent' ? 'warning' : 'info'" size="small">
            {{ tag.type === 'intent' ? '意向' : '其他' }} · {{ tag.name }}
          </ElTag>
          <ElButton link type="primary" :disabled="idx === 0" @click="move(idx, -1)">上移</ElButton>
          <ElButton
            link
            type="primary"
            :disabled="idx === localSelected.length - 1"
            @click="move(idx, 1)"
          >
            下移
          </ElButton>
          <ElButton link type="danger" @click="remove(idx)">移除</ElButton>
        </div>
      </div>
      <div v-else class="empty-tip">请从下方勾选标签</div>
    </div>

    <ElTabs v-model="activeTab">
      <ElTabPane label="意向标签" name="intent">
        <ElCheckboxGroup v-model="intentChecked" class="tag-check-group">
          <ElCheckbox v-for="t in intentOptions" :key="t.id" :value="t.id">
            {{ t.name }}
          </ElCheckbox>
        </ElCheckboxGroup>
      </ElTabPane>
      <ElTabPane label="其他标签" name="other">
        <ElCheckboxGroup v-model="otherChecked" class="tag-check-group">
          <ElCheckbox v-for="t in otherOptions" :key="t.id" :value="t.id">
            {{ t.name }}
          </ElCheckbox>
        </ElCheckboxGroup>
      </ElTabPane>
    </ElTabs>

    <template #footer>
      <ElButton @click="emit('update:visible', false)">取消</ElButton>
      <ElButton type="primary" @click="handleConfirm">确定</ElButton>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
  import { ElMessage } from 'element-plus'
  import { ref, watch } from 'vue'
  import { fetchWecomSyncTagDict } from '@/api/wecom-sync-engine'
  import type { SyncTagItem, TagDictItem } from '@/types/wecom-sync-engine'

  const props = defineProps<{
    visible: boolean
    selected: SyncTagItem[]
  }>()

  const emit = defineEmits<{
    'update:visible': [value: boolean]
    confirm: [tags: SyncTagItem[]]
  }>()

  const activeTab = ref('intent')
  const intentOptions = ref<TagDictItem[]>([])
  const otherOptions = ref<TagDictItem[]>([])
  const localSelected = ref<SyncTagItem[]>([])
  const intentChecked = ref<string[]>([])
  const otherChecked = ref<string[]>([])
  let syncingCheck = false

  function rebuildFromChecked() {
    if (syncingCheck) return
    const next: SyncTagItem[] = []
    // 保留已有顺序
    localSelected.value.forEach((t) => {
      const still =
        (t.type === 'intent' && intentChecked.value.includes(t.id)) ||
        (t.type === 'other' && otherChecked.value.includes(t.id))
      if (still) next.push(t)
    })
    intentOptions.value.forEach((t) => {
      if (intentChecked.value.includes(t.id) && !next.some((n) => n.id === t.id)) {
        next.push({ id: t.id, name: t.name, type: 'intent' })
      }
    })
    otherOptions.value.forEach((t) => {
      if (otherChecked.value.includes(t.id) && !next.some((n) => n.id === t.id)) {
        next.push({ id: t.id, name: t.name, type: 'other' })
      }
    })
    localSelected.value = next
  }

  function syncCheckedFromSelected() {
    syncingCheck = true
    intentChecked.value = localSelected.value.filter((t) => t.type === 'intent').map((t) => t.id)
    otherChecked.value = localSelected.value.filter((t) => t.type === 'other').map((t) => t.id)
    syncingCheck = false
  }

  function move(index: number, delta: number) {
    const target = index + delta
    if (target < 0 || target >= localSelected.value.length) return
    const list = [...localSelected.value]
    const [item] = list.splice(index, 1)
    list.splice(target, 0, item)
    localSelected.value = list
  }

  function remove(index: number) {
    localSelected.value = localSelected.value.filter((_, i) => i !== index)
    syncCheckedFromSelected()
  }

  function handleConfirm() {
    if (!localSelected.value.length) {
      ElMessage.warning('请至少选择一个标签')
      return
    }
    emit('confirm', localSelected.value.map((t) => ({ ...t })))
    emit('update:visible', false)
  }

  watch(intentChecked, () => rebuildFromChecked())
  watch(otherChecked, () => rebuildFromChecked())

  watch(
    () => props.visible,
    async (val) => {
      if (!val) return
      activeTab.value = 'intent'
      localSelected.value = props.selected.map((t) => ({ ...t }))
      try {
        const [intentRes, otherRes] = await Promise.all([
          fetchWecomSyncTagDict('intent'),
          fetchWecomSyncTagDict('other')
        ])
        intentOptions.value = intentRes.data || []
        otherOptions.value = otherRes.data || []
      } catch {
        intentOptions.value = []
        otherOptions.value = []
      }
      syncCheckedFromSelected()
    }
  )
</script>

<style lang="scss" scoped>
  .selected-panel {
    margin-bottom: 12px;
    padding: 12px;
    background: var(--el-fill-color-light);
    border-radius: 8px;
  }

  .panel-title {
    margin-bottom: 8px;
    font-size: 13px;
    font-weight: 500;
  }

  .selected-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .selected-item {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .order {
    width: 20px;
    color: var(--el-text-color-secondary);
    font-size: 12px;
  }

  .empty-tip {
    color: var(--el-text-color-secondary);
    font-size: 13px;
  }

  .tag-check-group {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 16px;
  }
</style>
