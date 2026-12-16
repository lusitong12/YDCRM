<!-- 组织架构树下挂员工姓名；部门节点可「全选子集」；溢出用 … 点看全部 -->
<template>
  <div class="employee-org-picker" :class="{ 'is-disabled': disabled }">
    <ElPopover
      v-model:visible="visible"
      placement="bottom-start"
      :width="420"
      trigger="click"
      :disabled="disabled"
      popper-class="employee-org-picker-popper"
    >
      <template #reference>
        <div class="picker-trigger" :class="{ 'is-readonly': disabled }" @click.stop="onTriggerClick">
          <div v-if="displayLabels.length" class="tag-list">
            <ElTag
              v-for="(label, idx) in displayLabelsShown"
              :key="`${label}-${idx}`"
              size="small"
              :closable="!disabled"
              :disable-transitions="true"
              @close="removeAt(idx)"
            >
              {{ label }}
            </ElTag>
            <ElTag
              v-if="displayLabels.length > maxTags"
              size="small"
              type="info"
              class="more-tag"
              @click.stop="detailVisible = true"
            >
              …
            </ElTag>
          </div>
          <span v-else class="placeholder">{{ placeholder }}</span>
          <ElIcon v-if="!disabled" class="search-icon"><Search /></ElIcon>
        </div>
      </template>

      <div class="picker-panel">
        <ElInput
          v-model="filterText"
          clearable
          placeholder="搜索部门或员工"
          :prefix-icon="Search"
          class="panel-search"
        />
        <div class="panel-toolbar">
          <ElButton link type="primary" @click="expandAll">全部展开</ElButton>
          <ElButton link type="primary" @click="clearAll">清空</ElButton>
        </div>
        <ElTree
          ref="treeRef"
          :data="treeData"
          node-key="id"
          show-checkbox
          default-expand-all
          :check-strictly="true"
          :filter-node-method="filterNode"
          :props="{ label: 'label', children: 'children', disabled: 'disabled' }"
          @check="onCheck"
        >
          <template #default="{ node, data: nodeData }">
            <div class="tree-node">
              <span class="node-label">{{ node.label }}</span>
              <ElButton
                v-if="nodeData.nodeType === 'dept' && hasStaffUnder(nodeData)"
                link
                type="primary"
                class="select-children"
                @click.stop="toggleSubtreeStaff(nodeData)"
              >
                <ElIcon><List /></ElIcon>
                {{ isSubtreeStaffSelected(nodeData) ? '取消全选' : '全选子集' }}
              </ElButton>
            </div>
          </template>
        </ElTree>
        <div class="panel-footer">
          <ElButton type="primary" size="small" @click="visible = false">完成</ElButton>
        </div>
      </div>
    </ElPopover>

    <ElDialog v-model="detailVisible" title="已选适用员工" width="420px" append-to-body>
      <ul class="detail-list">
        <li v-for="(label, idx) in displayLabels" :key="`${label}-${idx}`">{{ label }}</li>
      </ul>
      <template #footer>
        <ElButton type="primary" @click="detailVisible = false">关闭</ElButton>
      </template>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  import { computed, nextTick, ref, watch } from 'vue'
  import { List, Search } from '@element-plus/icons-vue'
  import type { ElTree } from 'element-plus'
  import type { RuleDeptNode } from '@/types/mini-program-ops'
  import { INTELLI_SOP_DEPT_TREE } from '@/constants/intelligent-sop-dept-tree'
  import { INTELLI_SOP_STAFF, staffByIds } from '@/constants/intelligent-sop-staff'

  defineOptions({ name: 'EmployeeOrgTreePicker' })

  type OrgNode = {
    id: string
    label: string
    disabled?: boolean
    nodeType: 'dept' | 'staff'
    children?: OrgNode[]
  }

  const props = withDefaults(
    defineProps<{
      modelValue: string[]
      placeholder?: string
      disabled?: boolean
      maxTags?: number
      data?: RuleDeptNode[]
    }>(),
    {
      placeholder: '在组织架构下选择员工',
      disabled: false,
      maxTags: 3,
      data: () => INTELLI_SOP_DEPT_TREE
    }
  )

  const emit = defineEmits<{
    'update:modelValue': [string[]]
    change: [string[]]
  }>()

  const visible = ref(false)
  const detailVisible = ref(false)
  const filterText = ref('')
  const treeRef = ref<InstanceType<typeof ElTree>>()

  function buildTree(nodes: RuleDeptNode[]): OrgNode[] {
    return nodes.map((n) => {
      const id = String(n.id)
      const childDepts = n.children?.length ? buildTree(n.children) : []
      const staffNodes: OrgNode[] = INTELLI_SOP_STAFF.filter((s) => s.deptId === id).map((s) => ({
        id: s.id,
        label: s.name,
        nodeType: 'staff' as const
      }))
      return {
        id: `dept:${id}`,
        label: n.label,
        disabled: true,
        nodeType: 'dept' as const,
        children: [...childDepts, ...staffNodes]
      }
    })
  }

  const treeData = computed(() => buildTree(props.data))

  const displayLabels = computed(() =>
    staffByIds(props.modelValue).map((s) => `${s.name}（${s.deptName}）`)
  )

  const displayLabelsShown = computed(() => displayLabels.value.slice(0, props.maxTags))

  function collectStaffIds(node: OrgNode): string[] {
    const ids: string[] = []
    const walk = (n: OrgNode) => {
      if (n.nodeType === 'staff') ids.push(n.id)
      n.children?.forEach(walk)
    }
    walk(node)
    return ids
  }

  function hasStaffUnder(node: OrgNode) {
    return collectStaffIds(node).length > 0
  }

  function isSubtreeStaffSelected(node: OrgNode) {
    const ids = collectStaffIds(node)
    if (!ids.length) return false
    const selected = new Set(props.modelValue || [])
    return ids.every((id) => selected.has(id))
  }

  function toggleSubtreeStaff(node: OrgNode) {
    const ids = collectStaffIds(node)
    const set = new Set(props.modelValue || [])
    if (ids.every((id) => set.has(id))) {
      ids.forEach((id) => set.delete(id))
    } else {
      ids.forEach((id) => set.add(id))
    }
    const next = [...set]
    emit('update:modelValue', next)
    emit('change', next)
    nextTick(syncChecked)
  }

  function syncChecked() {
    nextTick(() => {
      treeRef.value?.setCheckedKeys(props.modelValue || [])
    })
  }

  function onCheck() {
    const keys = (treeRef.value?.getCheckedKeys(false) || []) as string[]
    const staffIds = keys.filter((k) => !String(k).startsWith('dept:'))
    emit('update:modelValue', staffIds)
    emit('change', staffIds)
  }

  function removeAt(idx: number) {
    if (props.disabled) return
    const next = [...(props.modelValue || [])]
    next.splice(idx, 1)
    emit('update:modelValue', next)
    emit('change', next)
  }

  function clearAll() {
    emit('update:modelValue', [])
    emit('change', [])
    treeRef.value?.setCheckedKeys([])
  }

  function expandAll() {
    const nodes = treeRef.value?.store?.nodesMap
    if (!nodes) return
    Object.values(nodes).forEach((node) => {
      node.expanded = true
    })
  }

  function filterNode(value: string, data: { label?: string }) {
    if (!value) return true
    return String(data.label || '').includes(value)
  }

  /** 只读时点开「…」看全部，不弹选择面板 */
  function onTriggerClick() {
    if (props.disabled) {
      if (displayLabels.value.length > props.maxTags) detailVisible.value = true
      return
    }
  }

  watch(filterText, (v) => {
    treeRef.value?.filter(v)
  })

  watch(
    () => props.modelValue,
    () => syncChecked(),
    { deep: true, immediate: true }
  )

  watch(visible, (open) => {
    if (open) syncChecked()
  })
</script>

<style lang="scss" scoped>
  .employee-org-picker {
    width: 100%;

    &.is-disabled .picker-trigger {
      cursor: default;
      background: var(--el-fill-color-light);
    }
  }

  .picker-trigger {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 32px;
    padding: 4px 28px 4px 8px;
    border: 1px solid var(--el-border-color);
    border-radius: 4px;
    cursor: pointer;
    position: relative;
    background: var(--el-bg-color);

    &.is-readonly {
      cursor: default;
    }
  }

  .tag-list {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    flex: 1;
    min-width: 0;
  }

  .more-tag {
    cursor: pointer;
    min-width: 28px;
    justify-content: center;
    font-weight: 600;
    letter-spacing: 1px;
  }

  .placeholder {
    color: var(--el-text-color-placeholder);
    font-size: 13px;
  }

  .search-icon {
    position: absolute;
    right: 8px;
    color: var(--el-text-color-secondary);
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
  }

  .panel-footer {
    display: flex;
    justify-content: flex-end;
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px solid var(--el-border-color-lighter);
  }

  .tree-node {
    display: flex;
    flex: 1;
    gap: 8px;
    align-items: center;
    justify-content: space-between;
    padding-right: 4px;
    min-width: 0;
  }

  .node-label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .select-children {
    flex-shrink: 0;
    font-size: 12px;
  }

  .detail-list {
    margin: 0;
    padding-left: 18px;
    line-height: 1.8;
  }
</style>
