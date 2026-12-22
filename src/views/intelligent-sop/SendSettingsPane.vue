<template>
  <div class="send-settings crm-list-page">
    <ElAlert type="warning" :closable="false" show-icon class="banner">
      为防止触发企微风控，请合理设置间隔。可设范围 3～60 秒；30
      秒为企微风控安全参考值。保存后，后续任务按区间随机取值执行推送。
    </ElAlert>

    <ElCard shadow="never" class="section-card">
      <template #header>
        <span class="section-title">发送间隔</span>
      </template>
      <ElForm label-width="200px" class="settings-form">
        <ElFormItem required>
          <template #label>
            <span>每个员工的账号发送间隔</span>
            <ElTooltip placement="top" :show-after="200">
              <template #content>
                <span class="tip-pre"
                  >同一员工托管账号连续发送时的间隔（模拟人工节奏）。面向多个客户时也不能发得过快，上一条发送完毕到下一条开始之间的时间间隔。</span
                >
              </template>
              <ElIcon class="help-ico"><QuestionFilled /></ElIcon>
            </ElTooltip>
          </template>
          <div class="range-row">
            <ElInputNumber
              v-model="form.accountIntervalMin"
              :min="3"
              :max="60"
              controls-position="right"
            />
            <span class="sep">—</span>
            <ElInputNumber
              v-model="form.accountIntervalMax"
              :min="3"
              :max="60"
              controls-position="right"
            />
            <span class="unit">秒</span>
          </div>
          <p class="field-hint">系统在区间内随机取值后推送；建议区间包含 30 秒安全值。</p>
        </ElFormItem>
      </ElForm>
    </ElCard>

    <ElCard shadow="never" class="section-card">
      <template #header>
        <span class="section-title">可发送时间</span>
      </template>
      <ElForm label-width="120px">
        <ElFormItem label="发送时间" required>
          <ElRadioGroup v-model="form.sendTimeMode">
            <ElRadio value="all_day">全天发送</ElRadio>
            <ElRadio value="window">指定时段</ElRadio>
          </ElRadioGroup>
          <div v-if="form.sendTimeMode === 'window'" class="time-window">
            <ElTimePicker v-model="form.windowStart" value-format="HH:mm" format="HH:mm" />
            <span class="sep">—</span>
            <ElTimePicker v-model="form.windowEnd" value-format="HH:mm" format="HH:mm" />
          </div>
        </ElFormItem>
        <p class="field-hint">
          超出可发送时间范围的客户消息将标记「已失效」不发送，失效原因记为「超过可发送时间」；发送前 10
          分钟复核不再满足客户条件的，原因记为具体不满足条件。
        </p>
      </ElForm>
    </ElCard>

    <div class="footer-actions">
      <ElButton type="primary" :loading="saving" @click="save">保存</ElButton>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { reactive, ref } from 'vue'
  import { ElMessage } from 'element-plus'
  import { QuestionFilled } from '@element-plus/icons-vue'

  defineOptions({ name: 'IntelligentSopSendSettingsPane' })

  const saving = ref(false)
  const form = reactive({
    accountIntervalMin: 5,
    accountIntervalMax: 30,
    sendTimeMode: 'all_day' as 'all_day' | 'window',
    windowStart: '09:00',
    windowEnd: '21:00'
  })

  async function save() {
    if (form.accountIntervalMin > form.accountIntervalMax) {
      const t = form.accountIntervalMin
      form.accountIntervalMin = form.accountIntervalMax
      form.accountIntervalMax = t
    }
    if (form.accountIntervalMin < 3 || form.accountIntervalMax > 60) {
      ElMessage.warning('每个员工的账号发送间隔须在 3～60 秒')
      return
    }
    saving.value = true
    try {
      await new Promise((r) => setTimeout(r, 280))
      ElMessage.success('已保存，后续任务将按该间隔随机推送')
    } finally {
      saving.value = false
    }
  }
</script>

<style lang="scss" scoped>
  .send-settings {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding-bottom: 24px;
    overflow: auto;
  }

  .banner {
    flex-shrink: 0;
  }

  .section-card {
    flex-shrink: 0;
  }

  .section-title {
    font-weight: 600;
  }

  .range-row,
  .time-window {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  .sep {
    color: var(--el-text-color-secondary);
  }

  .unit {
    margin-left: 4px;
    color: var(--el-text-color-regular);
  }

  .field-hint {
    margin: 6px 0 0;
    font-size: 12px;
    line-height: 1.5;
    color: var(--el-text-color-secondary);
  }

  .help-ico {
    margin-left: 4px;
    vertical-align: middle;
    color: var(--el-color-warning);
    cursor: help;
  }

  .footer-actions {
    display: flex;
    justify-content: flex-end;
  }

  .tip-pre {
    white-space: pre-wrap;
  }
</style>
