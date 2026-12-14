<template>
  <div class="gen-remind-block">
    <ElFormItem class="compact-item" required>
      <template #label>
        <span class="label-with-tip">
          子任务生成
          <ElTooltip placement="top" :show-after="200">
            <template #content>
              <p class="gen-tip">{{ SOP_TASK_GEN_TOOLTIP }}</p>
            </template>
            <ElIcon class="label-tip-icon" :size="14">
              <QuestionFilled />
            </ElIcon>
          </ElTooltip>
        </span>
      </template>
      <div class="gen-inline">
        <div class="gen-inline__chain">
          <ElSelect
            v-model="model.mode"
            fit-input-width
            class="mode-select intelli-sop-select-fit-label"
            :style="modeSelectStyle"
            :teleported="true"
            popper-class="intelli-sop-template-select-popper intelli-sop-select-fit-popper"
          >
            <ElOption
              v-for="m in modeOptions"
              :key="m.value"
              :label="m.label"
              :value="m.value"
            />
          </ElSelect>
          <template v-if="model.mode === 'daily_fixed'">
            <ElTimePicker
              v-model="dailyClockValue"
              format="HH:mm"
              value-format="HH:mm:ss"
              placeholder="时刻"
              @change="onDailyClockChange"
            />
          </template>
          <template v-else>
            <ElInputNumber
              v-model="model.offsetValue"
              :min="1"
              :max="999"
              class="offset-input"
            />
            <ElSelect
              v-model="model.offsetUnit"
              fit-input-width
              class="unit-select intelli-sop-select-fit-label"
              :style="unitSelectStyle"
              :teleported="true"
              popper-class="intelli-sop-template-select-popper intelli-sop-select-fit-popper"
            >
              <ElOption label="小时" value="hour" />
              <ElOption label="分钟" value="minute" />
            </ElSelect>
          </template>
        </div>
      </div>
    </ElFormItem>
  </div>
</template>

<script setup lang="ts">
  import { ref, watch } from 'vue'
  import { QuestionFilled } from '@element-plus/icons-vue'
  import type { SopTaskGenRemindConfig } from '@/types/intelligent-sop'
  import {
    SOP_TASK_GEN_REMIND_MODES,
    SOP_TASK_GEN_TOOLTIP
  } from '@/constants/intelligent-sop-task-gen-remind'
  import { selectMinWidthByLabels } from '@/utils/el-select-min-width'

  defineOptions({ name: 'SopTaskGenRemindForm' })

  const model = defineModel<SopTaskGenRemindConfig>('config', { required: true })

  const modeOptions = SOP_TASK_GEN_REMIND_MODES
  const modeSelectStyle = selectMinWidthByLabels(modeOptions.map((m) => m.label))
  const unitSelectStyle = selectMinWidthByLabels(['小时', '分钟'], 3)
  const dailyClockValue = ref(model.value.dailyClock ?? '09:00:00')

  watch(
    () => model.value.dailyClock,
    (v) => {
      if (v) dailyClockValue.value = v
    }
  )

  function onDailyClockChange(val: string | null) {
    if (!val) return
    model.value.dailyClock = val
  }
</script>

<style lang="scss" scoped>
  .gen-remind-block {
    margin-bottom: 4px;
  }

  .label-with-tip {
    display: inline-flex;
    gap: 4px;
    align-items: center;
  }

  .label-tip-icon {
    color: var(--el-text-color-secondary);
    cursor: help;

    &:hover {
      color: var(--el-color-primary);
    }
  }

  .gen-tip {
    max-width: 360px;
    margin: 0;
    line-height: 1.55;
  }

  .compact-item {
    margin-bottom: 0;

    :deep(.el-form-item__label) {
      font-weight: 500;
    }
  }

  .gen-inline {
    display: flex;
    flex-wrap: nowrap;
    gap: 8px;
    align-items: center;
    max-width: 100%;
    overflow-x: auto;

    :deep(.el-select) {
      width: auto;
    }
  }

  .gen-inline__chain {
    display: flex;
    flex-shrink: 0;
    flex-wrap: nowrap;
    gap: 8px;
    align-items: center;
    min-height: var(--el-component-size);
  }

  .mode-select,
  .unit-select {
    flex-shrink: 0;
  }

  .offset-input {
    flex-shrink: 0;
    width: 112px;
  }
</style>

<style lang="scss">
  .intelli-sop-select-fit-popper.el-select-dropdown .el-select-dropdown__item {
    overflow: visible;
    text-overflow: clip;
  }

  .intelli-sop-select-fit-label.el-select {
    width: auto !important;
    flex-shrink: 0;
  }

  .intelli-sop-select-fit-label .el-select__wrapper {
    width: 100%;
    min-width: var(--sop-select-min-width, auto);
    box-sizing: border-box;
  }

  .intelli-sop-select-fit-label .el-select__selection-text {
    overflow: visible;
    text-overflow: clip;
  }
</style>