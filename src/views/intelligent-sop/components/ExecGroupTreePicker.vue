<!-- 执行组筛选：部门树样式。选上级部门→展开其下全部执行组；选小组→取其上级执行组 -->
<template>
  <div class="exec-group-tree-picker" :class="{ 'is-disabled': disabled }">
    <ElPopover
      v-model:visible="visible"
      placement="bottom-start"
      :width="360"
      trigger="click"
      :disabled="disabled"
      popper-class="exec-group-tree-popper"
    >
      <template #reference>
        <div class="picker-trigger" @click.stop>
          <div v-if="displayNames.length" class="tag-list">
            <ElTag
              v-for="name in displayNamesShown"
              :key="name"
              size="small"
              closable
              :disable-transitions="true"
              @close="removeName(name)"
            >
              {{ name }}
            </ElTag>
            <ElTag v-if="displayNames.length > maxTags" size="small" type="info">
              +{{ displayNames.length - maxTags }}
            </ElTag>
          </div>
          <span v-else class="placeholder">{{ placeholder }}</span>
          <ElIcon class="search-icon"><Search /></ElIcon>
        </div>
      </template>

      <div class="picker-panel">
        <ElInput
          v-model="filterText"
          clearable
          placeholder="搜索部门 / 执行组"
          :prefix-icon="Search"
          class="panel-search"
        />
        <div class="panel-toolbar">
          <ElButton link type="primary" @click="collapseAll">
            <ElIcon><Fold /></ElIcon>
            全部折叠
          </ElButton>
          <ElButton link type="primary" @click="expandAll">
            <ElIcon><Expand /></ElIcon>
            全部展开
          </ElButton>
          <ElButton link type="primary" @click="clearAll">
            <ElIcon><RefreshLeft /></ElIcon>
            清空
          </ElButton>
        </div>
        <ElTree
          ref="treeRef"
          :data="treeData"
          node-key="id"
          show-checkbox
          check-strictly
          :default-expand-all="true"
          :filter-node-method="filterNode"
          :props="{ label: 'label', children: 'children' }"
          @check="onCheck"
        />
        <div class="panel-footer">
          <ElButton type="primary" size="small" @click="visible = false">完成</ElButton>
        </div>
      </div>
    </ElPopover>
  </div>
</template>

<script setup lang="ts">
  import { Expand, Fold, RefreshLeft, Search } from '@element-plus/icons-vue'
  import type { ElTree } from 'element-plus'
  import { computed, nextTick, ref, watch } from 'vue'
  import { INTELLI_SOP_DEPT_TREE } from '@/constants/intelligent-sop-dept-tree'
  import {
    execGroupDeptIdByName,
    execGroupNamesByBizDept,
    execGroupNamesBySalesDept,
    execGroupNameByDeptId
  } from '@/constants/intelligent-sop-exec-depts'

  defineOptions({ name: 'ExecGroupTreePicker' })

  const props = withDefaults(
    defineProps<{
      /** 绑定值为执行组全名数组 */
      modelValue: string[]
      disabled?: boolean
      placeholder?: string
      maxTags?: number
    }>(),
    { disabled: false, placeholder: '全部', maxTags: 2 }
  )
  const emit = defineEmits<{ 'update:modelValue': [string[]] }>()

  const treeData = INTELLI_SOP_DEPT_TREE
  const visible = ref(false)
  const filterText = ref('')
  const treeRef = ref<InstanceType<typeof ElTree>>()

  const displayNames = computed(() => props.modelValue || [])
  const displayNamesShown = computed(() => displayNames.value.slice(0, props.maxTags))

  /**
   * 部门树节点 id → 其覆盖的执行组全名。
   * 业务部 dept-bizN → 其下全部执行组；销售部 dept-bizN-sN → 其下全部执行组；
   * 组 dept-bizN-sN-gN → 该执行组；小组 dept-bizN-sN-gN-N → 其上级执行组。
   */
  function nodeIdToExecGroupNames(id: string): string[] {
    if (/^dept-biz\d+$/.test(id)) return execGroupNamesByBizDept(id)
    if (/^dept-biz\d+-s\d+$/.test(id)) return execGroupNamesBySalesDept(id)
    if (/^dept-biz\d+-s\d+-g\d+$/.test(id)) {
      const name = execGroupNameByDeptId(id)
      return name ? [name] : []
    }
    if (/^dept-biz\d+-s\d+-g\d+-\d+$/.test(id)) {
      const parentId = id.replace(/-\d+$/, '')
      const name = execGroupNameByDeptId(parentId)
      return name ? [name] : []
    }
    return []
  }

  function onCheck() {
    const nodes = (treeRef.value?.getCheckedNodes(false, false) || []) as {
      id: string | number
    }[]
    const names = new Set<string>()
    nodes.forEach((n) => {
      nodeIdToExecGroupNames(String(n.id)).forEach((name) => names.add(name))
    })
    emit('update:modelValue', [...names])
  }

  function removeName(name: string) {
    if (props.disabled) return
    emit('update:modelValue', props.modelValue.filter((v) => v !== name))
    nextTick(syncCheckedKeys)
  }

  /** 从执行组全名反推应勾选的组级节点 */
  function syncCheckedKeys() {
    const ids = (props.modelValue || [])
      .map((name) => execGroupDeptIdByName(name))
      .filter(Boolean)
    treeRef.value?.setCheckedKeys(ids)
  }

  watch(visible, (open) => {
    if (open) nextTick(syncCheckedKeys)
  })
  watch(
    () => props.modelValue,
    () => {
      if (visible.value) nextTick(syncCheckedKeys)
    }
  )
  watch(filterText, (val) => treeRef.value?.filter(val))

  function filterNode(value: string, data: { label?: string }) {
    if (!value) return true
    return (data.label || '').includes(value)
  }
  function expandAll() {
    const store = treeRef.value?.store
    if (!store) return
    Object.values(store.nodesMap).forEach((node) => {
      node.expanded = true
    })
  }
  function collapseAll() {
    const store = treeRef.value?.store
    if (!store) return
    Object.values(store.nodesMap).forEach((node) => {
      node.expanded = false
    })
  }
  function clearAll() {
    emit('update:modelValue', [])
    nextTick(syncCheckedKeys)
  }
</script>

<style scoped lang="scss">
  .exec-group-tree-picker {
    width: 100%;
  }

  .picker-trigger {
    display: flex;
    align-items: center;
    gap: 6px;
    /* 与其他筛选控件等高，不因长文案换行撑高 */
    height: var(--el-component-size);
    min-height: var(--el-component-size);
    padding: 2px 28px 2px 8px;
    border: 1px solid var(--el-border-color);
    border-radius: 4px;
    background: var(--el-fill-color-blank);
    cursor: pointer;
    position: relative;
    box-sizing: border-box;
    white-space: nowrap;
    overflow: hidden;

    .placeholder {
      color: var(--el-text-color-placeholder);
      font-size: 14px;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .tag-list {
      display: flex;
      flex-wrap: nowrap;
      gap: 4px;
      min-width: 0;
      overflow: hidden;

      :deep(.el-tag) {
        flex-shrink: 0;
      }
    }

    .search-icon {
      position: absolute;
      right: 8px;
      color: var(--el-text-color-placeholder);
    }
  }

  .is-disabled .picker-trigger {
    cursor: not-allowed;
    background: var(--el-fill-color-light);
  }

  .picker-panel {
    max-height: 360px;
    overflow: auto;
  }

  .panel-search {
    margin-bottom: 8px;
  }

  .panel-toolbar {
    display: flex;
    gap: 8px;
    margin-bottom: 8px;
    flex-wrap: wrap;
  }

  .panel-footer {
    display: flex;
    justify-content: flex-end;
    padding-top: 10px;
    margin-top: 8px;
    border-top: 1px solid var(--el-border-color-lighter);
  }
</style>

<style lang="scss">
  .exec-group-tree-popper {
    z-index: 10150 !important;
  }
</style>
