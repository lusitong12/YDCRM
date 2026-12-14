<template>
  <aside class="group-side">
    <ElInput v-model="search" placeholder="搜索分组" clearable size="small" class="mb8" />
    <ElButton type="primary" plain size="small" class="add-btn" @click="openCreate"
      >+ 新增分组</ElButton
    >
    <ul class="group-list">
      <li :class="{ active: !activeId }" @click="$emit('select', '')">
        <span>全部分组</span>
      </li>
      <li
        v-for="g in filtered"
        :key="g.id"
        :class="{ active: activeId === g.id }"
        @click="$emit('select', g.id)"
      >
        <div class="row">
          <span class="name" :title="g.name">{{ g.name }}</span>
          <span class="ops" @click.stop>
            <ElButton link type="primary" size="small" @click="openEdit(g)">编辑</ElButton>
            <ElButton
              link
              type="danger"
              size="small"
              :disabled="g.id === 'grp-pub'"
              @click="remove(g)"
            >
              删除
            </ElButton>
          </span>
        </div>
      </li>
    </ul>

    <ElDialog v-model="dlgVisible" :title="form.id ? '编辑分组' : '新增分组'" width="420px">
      <ElForm label-width="96px">
        <ElFormItem label="分组名称" required>
          <ElInput v-model="form.name" maxlength="20" />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="dlgVisible = false">取消</ElButton>
        <ElButton type="primary" @click="save">保存</ElButton>
      </template>
    </ElDialog>
  </aside>
</template>

<script setup lang="ts">
  import { computed, reactive, ref } from 'vue'
  import { ElMessage, ElMessageBox } from 'element-plus'

  defineOptions({ name: 'MaterialGroupSidebar' })

  import { normalizeIntelliSopDeptIds } from '@/constants/intelligent-sop-dept-tree'
  import { deleteIntelliSopMaterialGroup, saveIntelliSopMaterialGroup } from '@/api/intelligent-sop'
  import type { IntelliSopMaterialGroup } from '@/types/intelligent-sop'

  const props = defineProps<{
    groups: IntelliSopMaterialGroup[]
    activeId: string
  }>()

  const emit = defineEmits<{
    select: [id: string]
    changed: []
  }>()

  const search = ref('')
  const dlgVisible = ref(false)
  const defaultDeptIds = () => normalizeIntelliSopDeptIds(['d-all'])
  const form = reactive<IntelliSopMaterialGroup>({
    id: '',
    name: '',
    deptIds: defaultDeptIds()
  })

  const filtered = computed(() => {
    const kw = search.value.trim()
    return kw ? props.groups.filter((g) => g.name.includes(kw)) : props.groups
  })

  function openCreate() {
    Object.assign(form, {
      id: '',
      name: '',
      deptIds: defaultDeptIds()
    })
    dlgVisible.value = true
  }

  function openEdit(g: IntelliSopMaterialGroup) {
    Object.assign(form, {
      ...g,
      deptIds: normalizeIntelliSopDeptIds(g.deptIds?.length ? [...g.deptIds] : defaultDeptIds())
    })
    dlgVisible.value = true
  }

  async function save() {
    if (!form.name.trim()) {
      ElMessage.warning('请填写分组名称')
      return
    }
    if (!form.deptIds?.length) {
      form.deptIds = defaultDeptIds()
    }
    await saveIntelliSopMaterialGroup({
      ...form,
      deptIds: normalizeIntelliSopDeptIds([...form.deptIds])
    })
    ElMessage.success('分组已保存')
    dlgVisible.value = false
    emit('changed')
  }

  async function remove(g: IntelliSopMaterialGroup) {
    try {
      await ElMessageBox.confirm(`确定删除分组「${g.name}」？`, '删除分组')
      await deleteIntelliSopMaterialGroup(g.id)
      ElMessage.success('已删除')
      if (props.activeId === g.id) emit('select', '')
      emit('changed')
    } catch (err) {
      if (err !== 'cancel' && err !== 'close') {
        ElMessage.error(err instanceof Error ? err.message : '删除失败')
      }
    }
  }
</script>

<style lang="scss" scoped>
  .group-side {
    width: 200px;
    flex-shrink: 0;
    padding: 12px;
    background: var(--el-bg-color);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 6px;
  }

  .add-btn {
    width: 100%;
    margin-bottom: 8px;
  }

  .group-list {
    margin: 0;
    padding: 0;
    list-style: none;

    li {
      padding: 8px;
      margin-bottom: 4px;
      border-radius: 4px;
      cursor: pointer;

      &.active {
        background: var(--el-color-primary-light-9);
      }
    }
  }

  .row {
    display: flex;
    gap: 4px;
    align-items: center;
    justify-content: space-between;

    .name {
      flex: 1;
      overflow: hidden;
      font-size: 13px;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .ops {
      flex-shrink: 0;
      opacity: 0.85;
    }
  }

  .mb8 {
    margin-bottom: 8px;
  }
</style>
