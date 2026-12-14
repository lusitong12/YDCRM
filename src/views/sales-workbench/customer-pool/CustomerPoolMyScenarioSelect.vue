<!-- 我的场景：下拉锚点 + 抽屉式面板（右上角 管理 / 返回） -->
<template>
  <ElPopover
    v-model:visible="panelVisible"
    placement="bottom-start"
    :width="320"
    trigger="click"
    :disabled="!scenarios.length"
    popper-class="customer-pool-scenario-drawer-popper"
    @show="onPanelShow"
    @hide="onPanelHide"
  >
    <template #reference>
      <div
        class="scenario-select-trigger"
        :class="{
          'is-disabled': !scenarios.length,
          'is-focus': panelVisible,
          'has-value': !!modelValue
        }"
      >
        <span class="scenario-select-trigger__label">{{ displayLabel }}</span>
        <span class="scenario-select-trigger__suffix">
          <ElIcon
            v-if="modelValue && scenarios.length"
            class="scenario-select-trigger__clear"
            @click.stop="clearSelection"
          >
            <CircleClose />
          </ElIcon>
          <ElIcon class="scenario-select-trigger__arrow" :class="{ 'is-reverse': panelVisible }">
            <ArrowDown />
          </ElIcon>
        </span>
      </div>
    </template>

    <div class="scenario-drawer">
      <header class="scenario-drawer__header">
        <span class="scenario-drawer__title">{{ manageMode ? '管理场景' : '我的场景' }}</span>
        <div class="scenario-drawer__header-actions">
          <ElButton
            v-if="!manageMode"
            link
            type="primary"
            size="small"
            @click="manageMode = true"
          >
            管理
          </ElButton>
          <ElButton v-else link type="primary" size="small" @click="manageMode = false">返回</ElButton>
        </div>
      </header>

      <div v-if="!manageMode" class="scenario-drawer__search">
        <ElInput v-model="keyword" clearable size="small" placeholder="搜索场景名称" />
      </div>

      <div class="scenario-drawer__body">
        <div v-if="!listRows.length" class="scenario-drawer__empty">
          {{ manageMode ? '暂无场景' : keyword ? '无匹配场景' : '暂无场景，请在高级筛选中保存' }}
        </div>
        <template v-else-if="manageMode">
          <div v-for="s in listRows" :key="s.id" class="scenario-row scenario-row--manage">
            <span class="scenario-row__name" :title="s.name">{{ s.name }}</span>
            <div class="scenario-row__actions">
              <ElButton link type="primary" size="small" @click="onEdit(s)">编辑</ElButton>
              <ElButton link type="danger" size="small" @click="onDelete(s.id)">删除</ElButton>
            </div>
          </div>
        </template>
        <template v-else>
          <div
            v-for="s in listRows"
            :key="s.id"
            class="scenario-row scenario-row--pick"
            :class="{ 'is-active': s.id === modelValue }"
            @click="pickScenario(s.id)"
          >
            <span class="scenario-row__name">{{ s.name }}</span>
            <ElIcon v-if="s.id === modelValue" class="scenario-row__check"><Check /></ElIcon>
          </div>
        </template>
      </div>
    </div>
  </ElPopover>
</template>

<script setup lang="ts">
  import { ArrowDown, Check, CircleClose } from '@element-plus/icons-vue'
  import { computed, ref } from 'vue'
  import type { CustomerPoolFilterScenario } from './filter-scenarios'

  const props = defineProps<{
    modelValue: string
    scenarios: CustomerPoolFilterScenario[]
  }>()

  const emit = defineEmits<{
    'update:modelValue': [string]
    pick: [string]
    edit: [CustomerPoolFilterScenario]
    delete: [string]
  }>()

  const panelVisible = ref(false)
  const manageMode = ref(false)
  const keyword = ref('')

  const displayLabel = computed(() => {
    if (!props.modelValue) return '我的场景'
    const hit = props.scenarios.find((s) => s.id === props.modelValue)
    return hit?.name || '我的场景'
  })

  const filteredScenarios = computed(() => {
    const q = keyword.value.trim().toLowerCase()
    if (!q) return props.scenarios
    return props.scenarios.filter((s) => s.name.toLowerCase().includes(q))
  })

  const listRows = computed(() => (manageMode.value ? props.scenarios : filteredScenarios.value))

  function onPanelShow() {
    keyword.value = ''
  }

  function onPanelHide() {
    manageMode.value = false
    keyword.value = ''
  }

  function closePanel() {
    panelVisible.value = false
    manageMode.value = false
    keyword.value = ''
  }

  function clearSelection() {
    emit('update:modelValue', '')
  }

  function pickScenario(id: string) {
    emit('update:modelValue', id)
    emit('pick', id)
    closePanel()
  }

  function onEdit(item: CustomerPoolFilterScenario) {
    closePanel()
    emit('edit', item)
  }

  function onDelete(id: string) {
    emit('delete', id)
  }
</script>

<style scoped lang="scss">
  .scenario-select-trigger {
    display: inline-flex;
    align-items: center;
    justify-content: space-between;
    box-sizing: border-box;
    width: 148px;
    height: 32px;
    padding: 0 11px;
    font-size: 14px;
    line-height: 32px;
    color: var(--el-text-color-regular);
    cursor: pointer;
    background-color: var(--el-fill-color-blank);
    border: 1px solid var(--el-border-color);
    border-radius: var(--el-border-radius-base);
    transition: border-color 0.2s;

    &:hover:not(.is-disabled) {
      border-color: var(--el-border-color-hover);
    }

    &.is-focus:not(.is-disabled) {
      border-color: var(--el-color-primary);
    }

    &.is-disabled {
      color: var(--el-text-color-placeholder);
      cursor: not-allowed;
      background-color: var(--el-fill-color-light);
    }

    &:not(.has-value):not(.is-disabled) .scenario-select-trigger__label {
      color: var(--el-text-color-placeholder);
    }

    &__label {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    &__suffix {
      display: inline-flex;
      flex-shrink: 0;
      gap: 4px;
      align-items: center;
      margin-left: 6px;
      color: var(--el-text-color-placeholder);
    }

    &__clear:hover {
      color: var(--el-text-color-secondary);
    }

    &__arrow {
      transition: transform 0.2s;

      &.is-reverse {
        transform: rotate(180deg);
      }
    }
  }

  .scenario-drawer {
    display: flex;
    flex-direction: column;
    max-height: min(420px, 50vh);
    overflow: hidden;

    &__header {
      display: flex;
      flex-shrink: 0;
      align-items: center;
      justify-content: space-between;
      padding: 10px 12px 8px;
      border-bottom: 1px solid var(--el-border-color-lighter);
    }

    &__title {
      font-size: 14px;
      font-weight: 600;
      color: var(--el-text-color-primary);
    }

    &__header-actions {
      display: flex;
      flex-shrink: 0;
      align-items: center;
      margin-left: auto;
    }

    &__search {
      flex-shrink: 0;
      padding: 8px 12px 0;
    }

    &__body {
      flex: 1;
      min-height: 0;
      padding: 8px 0;
      overflow: auto;
    }

    &__empty {
      padding: 16px 12px;
      font-size: 13px;
      line-height: 1.5;
      color: var(--el-text-color-secondary);
      text-align: center;
    }
  }

  .scenario-row {
    display: flex;
    gap: 8px;
    align-items: center;
    padding: 8px 12px;
    font-size: 14px;
    line-height: 22px;

    &__name {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    &__actions {
      display: flex;
      flex-shrink: 0;
      gap: 2px;
    }

    &__check {
      flex-shrink: 0;
      color: var(--el-color-primary);
    }

    &--pick {
      cursor: pointer;
      transition: background-color 0.15s;

      &:hover {
        background-color: var(--el-fill-color-light);
      }

      &.is-active {
        color: var(--el-color-primary);
        background-color: var(--el-color-primary-light-9);
      }
    }

    &--manage {
      border-bottom: 1px solid var(--el-border-color-extra-light);

      &:last-child {
        border-bottom: none;
      }
    }
  }
</style>

<style lang="scss">
  .customer-pool-scenario-drawer-popper.el-popover.el-popper {
    padding: 0 !important;
    overflow: hidden;
    border: 1px solid var(--el-border-color-light);
    border-top: none;
    border-radius: 0 0 var(--el-border-radius-base) var(--el-border-radius-base);
    box-shadow: var(--el-box-shadow-light);
    animation: customer-pool-scenario-drawer-in 0.22s ease-out;
  }

  @keyframes customer-pool-scenario-drawer-in {
    from {
      opacity: 0;
      transform: translateY(-6px);
    }

    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
</style>
