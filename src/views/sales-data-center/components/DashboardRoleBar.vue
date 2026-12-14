<template>
  <ElCard shadow="never" class="role-bar">
    <div class="role-bar-inner">
      <span class="role-label">演示视角</span>
      <ElRadioGroup v-model="roleModel" size="small" @change="onRoleChange">
        <ElRadioButton v-for="item in DASHBOARD_DEMO_ROLES" :key="item.key" :value="item.key">
          {{ item.label }}
        </ElRadioButton>
      </ElRadioGroup>
      <span class="role-hint">{{ activeHint }}</span>
      <ElTag v-if="mode === 'leader' && roleModel === 'staff'" type="warning" size="small">
        员工请使用新购/升级看板
      </ElTag>
    </div>
  </ElCard>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { DASHBOARD_DEMO_ROLES, type DashboardDemoRole } from '../composables/useDashboardRoleDemo'

  const props = withDefaults(
    defineProps<{
      modelValue: DashboardDemoRole
      mode?: 'personal' | 'leader'
    }>(),
    { mode: 'personal' }
  )

  const emit = defineEmits<{
    'update:modelValue': [DashboardDemoRole]
    change: [DashboardDemoRole]
  }>()

  defineOptions({ name: 'DashboardRoleBar' })

  const roleModel = computed({
    get: () => props.modelValue,
    set: (v: DashboardDemoRole) => emit('update:modelValue', v)
  })

  const activeHint = computed(
    () => DASHBOARD_DEMO_ROLES.find((r) => r.key === props.modelValue)?.scopeHint || ''
  )

  function onRoleChange(val: string | number | boolean | undefined) {
    emit('change', val as DashboardDemoRole)
  }
</script>

<style scoped lang="scss">
  .role-bar {
    margin-bottom: 12px;
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;
    background: var(--el-color-primary-light-9);

    :deep(.el-card__body) {
      padding: 10px 16px;
    }
  }

  .role-bar-inner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
  }

  .role-label {
    font-size: 13px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  .role-hint {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
</style>
