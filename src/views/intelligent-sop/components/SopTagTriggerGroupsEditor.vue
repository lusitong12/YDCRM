<template>
  <div class="tag-trigger-groups">
    <div v-for="(group, gi) in groups" :key="gi" class="tag-trigger-groups__block">
      <div v-if="gi > 0" class="tag-trigger-groups__and">且</div>
      <div class="tag-trigger-groups__row">
        <ElSelect
          :model-value="group"
          multiple
          filterable
          placeholder="请选择标签"
          class="tag-trigger-groups__select"
          :teleported="true"
          placement="bottom-start"
          popper-class="intelli-sop-template-select-popper"
          @update:model-value="(v) => onGroupChange(gi, v as string[])"
        >
          <template #tag>
            <span class="tag-trigger-groups__tags">
              <template v-for="(tag, ti) in group" :key="tag">
                <span v-if="ti > 0" class="tag-trigger-groups__or">或</span>
                <ElTag
                  type="info"
                  effect="plain"
                  closable
                  class="tag-trigger-groups__pill"
                  @close="removeTag(gi, tag)"
                >
                  {{ tag }}
                </ElTag>
              </template>
            </span>
          </template>
          <ElOption v-for="t in tagOptions" :key="t" :label="t" :value="t" />
        </ElSelect>
        <ElButton
          class="tag-trigger-groups__del"
          :icon="Delete"
          link
          type="danger"
          title="删除条件"
          @click="onDeleteGroup(gi)"
        />
      </div>
    </div>
    <ElButton type="primary" plain size="small" class="tag-trigger-groups__add" @click="addGroup">
      + 添加条件
    </ElButton>
  </div>
</template>

<script setup lang="ts">
  import { Delete } from '@element-plus/icons-vue'
  import { SOP_AUDIENCE_TAG_OPTIONS } from '@/constants/sop-audience-metrics'

  defineOptions({ name: 'SopTagTriggerGroupsEditor' })

  const groups = defineModel<string[][]>({ required: true })
  const tagOptions = [...SOP_AUDIENCE_TAG_OPTIONS]

  if (!groups.value?.length) {
    groups.value = [[]]
  }

  function onGroupChange(index: number, tags: string[]) {
    if (!groups.value?.length) groups.value = [[]]
    groups.value = groups.value.map((g, i) => (i === index ? [...tags] : [...g]))
  }

  function removeTag(index: number, tag: string) {
    const current = groups.value[index] || []
    onGroupChange(
      index,
      current.filter((t) => t !== tag)
    )
  }

  function addGroup() {
    if (!groups.value?.length) groups.value = [[]]
    groups.value = [...groups.value, []]
  }

  function onDeleteGroup(index: number) {
    if (groups.value.length <= 1) {
      groups.value = [[]]
      return
    }
    groups.value = groups.value.filter((_, i) => i !== index)
  }
</script>

<style lang="scss" scoped>
  .tag-trigger-groups {
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: 100%;
    max-width: 640px;
  }

  .tag-trigger-groups__block {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .tag-trigger-groups__and {
    align-self: flex-start;
    padding: 0 10px;
    font-size: 12px;
    font-weight: 600;
    line-height: 22px;
    color: var(--el-color-primary);
    background: var(--el-color-primary-light-9);
    border-radius: 4px;
  }

  .tag-trigger-groups__row {
    display: flex;
    gap: 8px;
    align-items: flex-start;
  }

  .tag-trigger-groups__select {
    flex: 1;
    min-width: 0;

    :deep(.el-select__wrapper) {
      min-height: 36px;
      height: auto;
      padding-top: 4px;
      padding-bottom: 4px;
    }

    :deep(.el-select__selection) {
      flex-wrap: wrap;
      gap: 0;
    }
  }

  .tag-trigger-groups__tags {
    display: inline-flex;
    flex-wrap: wrap;
    gap: 0;
    align-items: center;
  }

  .tag-trigger-groups__or {
    margin: 0 6px;
    font-size: 13px;
    font-weight: 500;
    color: var(--el-text-color-regular);
    white-space: nowrap;
  }

  .tag-trigger-groups__pill {
    margin: 2px 0;
    max-width: 220px;
  }

  .tag-trigger-groups__del {
    flex-shrink: 0;
    margin-top: 4px;
  }

  .tag-trigger-groups__add {
    align-self: flex-start;
  }
</style>
