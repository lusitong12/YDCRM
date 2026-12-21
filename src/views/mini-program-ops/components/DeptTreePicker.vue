<!-- 适用部门树选：全部展开 / 全选子集 / 清空（对齐服务部门交互） -->
<template>
  <div class="dept-tree-picker" :class="{ 'is-disabled': disabled }">
    <ElPopover
      v-model:visible="visible"
      placement="bottom-start"
      :width="360"
      trigger="click"
      :disabled="disabled"
      popper-class="dept-tree-picker-popper"
    >
      <template #reference>
        <div class="picker-trigger" @click.stop>
          <div v-if="displayItems.length" class="tag-list">
            <ElTag
              v-for="item in displayItemsShown"
              :key="item.key"
              size="small"
              closable
              :disable-transitions="true"
              @close="removeItem(item)"
            >
              {{ item.label }}
            </ElTag>
            <ElTag v-if="displayItems.length > maxTags" size="small" type="info">
              +{{ displayItems.length - maxTags }}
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
          placeholder="搜索部门"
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
          <ElButton link type="primary" :disabled="!filterText" @click="selectFiltered">
            <ElIcon><List /></ElIcon>
            全选子集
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
          :default-expand-all="defaultExpandAll"
          :filter-node-method="filterNode"
          :props="{ label: 'label', children: 'children' }"
          @check="onCheck"
        >
          <template #default="{ node, data: nodeData }">
            <div class="tree-node">
              <span class="node-label">{{ node.label }}</span>
              <ElButton
                v-if="nodeData.children?.length"
                link
                type="primary"
                class="select-children"
                @click.stop="toggleSubtree(nodeData)"
              >
                <ElIcon><List /></ElIcon>
                {{ isSubtreeSelected(nodeData) ? '取消全选' : '全选子集' }}
              </ElButton>
            </div>
          </template>
        </ElTree>
        <div class="panel-footer">
          <ElButton type="primary" size="small" @click="visible = false">完成</ElButton>
        </div>
      </div>
    </ElPopover>
  </div>
</template>

<script setup lang="ts">
  import { Expand, Fold, List, RefreshLeft, Search } from '@element-plus/icons-vue'
  import type { ElTree } from 'element-plus'
  import { computed, nextTick, ref, watch } from 'vue'
  import {
    buildDeptTreeWithSelf,
    compressDeptCoverageRoots,
    expandDeptCoverageForTree
  } from '@/constants/intelligent-sop-dept-tree'
  import type { RuleDeptNode } from '@/types/mini-program-ops'

  type ValueField = 'id' | 'label'

  const props = withDefaults(
    defineProps<{
      modelValue: string[]
      data: RuleDeptNode[]
      disabled?: boolean
      placeholder?: string
      maxTags?: number
      /** 绑定值为节点 id 或 label；模板 scope 用 id，作业规则用 label */
      valueField?: ValueField
      defaultExpandAll?: boolean
      /**
       * 覆盖模式（素材归属/可使用）：
       * 勾选上级→下级全选；取消下级→上级全选取消；
       * 值只存覆盖根，以后新增下级自动纳入。
       */
      coverageMode?: boolean
      /**
       * 在每个部门下注入一个「XX本部」子节点（代表部门自身、不含下级）。
       * 勾选上级部门时含其本部一起全选。
       */
      showSelfNode?: boolean
    }>(),
    {
      disabled: false,
      placeholder: '请选择部门',
      maxTags: 2,
      valueField: 'label',
      defaultExpandAll: false,
      coverageMode: false,
      showSelfNode: false
    }
  )

  const emit = defineEmits<{ 'update:modelValue': [string[]] }>()

  const visible = ref(false)
  const filterText = ref('')
  const treeRef = ref<InstanceType<typeof ElTree>>()

  /** 选择器实际渲染的树：可选注入「XX本部」节点 */
  const treeData = computed(() =>
    props.showSelfNode ? buildDeptTreeWithSelf(props.data) : props.data
  )

  const labelToId = computed(() => {
    const map = new Map<string, string | number>()
    walk(treeData.value, (node) => map.set(node.label, node.id))
    return map
  })

  const idToLabel = computed(() => {
    const map = new Map<string, string>()
    walk(treeData.value, (node) => map.set(String(node.id), node.label))
    return map
  })

  const displayItems = computed(() => {
    const raw = props.modelValue || []
    const values =
      props.coverageMode && props.valueField === 'id' ? compressDeptCoverageRoots(raw) : raw
    if (props.valueField === 'id') {
      return values.map((id) => ({
        key: id,
        value: id,
        label: idToLabel.value.get(id) || id
      }))
    }
    return values.map((label) => ({
      key: label,
      value: label,
      label
    }))
  })

  const displayItemsShown = computed(() => displayItems.value.slice(0, props.maxTags))

  function walk(nodes: RuleDeptNode[], fn: (n: RuleDeptNode) => void) {
    nodes.forEach((node) => {
      fn(node)
      if (node.children?.length) walk(node.children, fn)
    })
  }

  function collectDescendantNodes(node: RuleDeptNode): RuleDeptNode[] {
    const list = [node]
    node.children?.forEach((child) => list.push(...collectDescendantNodes(child)))
    return list
  }

  function nodeToValue(node: RuleDeptNode) {
    return props.valueField === 'id' ? String(node.id) : node.label
  }

  function syncCheckedKeys() {
    let keys: (string | number)[]
    if (props.valueField === 'id') {
      keys =
        props.coverageMode
          ? expandDeptCoverageForTree(props.modelValue)
          : props.modelValue || []
    } else {
      keys = (props.modelValue || [])
        .map((label) => labelToId.value.get(label))
        .filter((id): id is string | number => id !== undefined)
    }
    treeRef.value?.setCheckedKeys(keys)
  }

  function emitValues(values: string[]) {
    const next =
      props.coverageMode && props.valueField === 'id'
        ? compressDeptCoverageRoots(values)
        : values
    emit('update:modelValue', next)
  }

  function emitFromTree() {
    const nodes = treeRef.value?.getCheckedNodes(false, false) as RuleDeptNode[] | undefined
    const values = (nodes || []).map((n) => nodeToValue(n))
    emitValues(values)
  }

  watch(visible, (open) => {
    if (open) nextTick(syncCheckedKeys)
  })

  function onCheck() {
    emitFromTree()
  }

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

  function subtreeValues(node: RuleDeptNode) {
    return collectDescendantNodes(node).map((n) => nodeToValue(n))
  }

  function isSubtreeSelected(node: RuleDeptNode) {
    if (props.coverageMode && props.valueField === 'id') {
      const roots = new Set(compressDeptCoverageRoots(props.modelValue))
      return roots.has(String(node.id))
    }
    const selected = new Set(props.modelValue || [])
    const vals = subtreeValues(node)
    return vals.length > 0 && vals.every((v) => selected.has(v))
  }

  /** 全选/取消：本部门及全部下级一并勾选或取消 */
  function toggleSubtree(node: RuleDeptNode) {
    const vals = subtreeValues(node)
    const set = new Set(props.modelValue || [])
    if (vals.every((v) => set.has(v))) {
      vals.forEach((v) => set.delete(v))
    } else {
      vals.forEach((v) => set.add(v))
    }
    emitValues([...set])
    nextTick(syncCheckedKeys)
  }

  function selectFiltered() {
    if (!filterText.value) return
    const matched: string[] = []
    walk(treeData.value, (node) => {
      if (node.label.includes(filterText.value)) {
        matched.push(...collectDescendantNodes(node).map((n) => nodeToValue(n)))
      }
    })
    emitValues([...new Set([...props.modelValue, ...matched])])
    nextTick(syncCheckedKeys)
  }

  function clearAll() {
    emitValues([])
    nextTick(syncCheckedKeys)
  }

  function removeItem(item: { value: string }) {
    if (props.disabled) return
    emitValues(props.modelValue.filter((v) => v !== item.value))
    nextTick(syncCheckedKeys)
  }

  watch(filterText, (val) => {
    treeRef.value?.filter(val)
  })

  watch(
    () => props.modelValue,
    () => {
      if (visible.value) nextTick(syncCheckedKeys)
    }
  )
</script>

<style scoped lang="scss">
  .dept-tree-picker {
    width: 100%;
  }

  .picker-trigger {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: var(--el-component-size);
    padding: 2px 28px 2px 8px;
    border: 1px solid var(--el-border-color);
    border-radius: 4px;
    background: var(--el-fill-color-blank);
    cursor: pointer;
    position: relative;
    box-sizing: border-box;

    .placeholder {
      color: var(--el-text-color-placeholder);
      font-size: 14px;
    }

    .tag-list {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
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

  .tree-node {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding-right: 4px;
  }

  .node-label {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .select-children {
    flex-shrink: 0;
    margin-left: 8px;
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
  /* 高于模板页下拉层，避免树选面板一点就失焦收起 */
  .dept-tree-picker-popper {
    z-index: 10150 !important;
  }
</style>
