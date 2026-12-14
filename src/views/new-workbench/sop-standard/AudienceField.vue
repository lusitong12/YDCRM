<template>
  <!-- 圈人范围与行为剔除（策略表单） -->
  <div class="audience-field">
    <ElFormItem label="圈人方式">
      <ElRadioGroup :model-value="audience.scope" @change="onScope">
        <ElRadio value="class_default">班范围内全部客户</ElRadio>
        <ElRadio value="condition">按条件圈人</ElRadio>
      </ElRadioGroup>
    </ElFormItem>
    <template v-if="audience.scope === 'condition'">
      <ElFormItem label="意向分层">
        <ElSelect
          :model-value="audience.intentTiers"
          multiple
          clearable
          placeholder="不选表示不限"
          style="width: 100%"
          @update:model-value="patch({ intentTiers: $event })"
        >
          <ElOption v-for="item in INTENT_TIER_OPTIONS" :key="item" :label="item" :value="item" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="包含标签">
        <ElSelect
          :model-value="audience.includeTags"
          multiple
          clearable
          placeholder="不选表示不限"
          style="width: 100%"
          @update:model-value="patch({ includeTags: $event })"
        >
          <ElOption v-for="item in TAG_OPTIONS" :key="item" :label="item" :value="item" />
        </ElSelect>
      </ElFormItem>
      <ElRow :gutter="12">
        <ElCol :span="12">
          <ElFormItem label="安软件">
            <ElSelect
              :model-value="installedPick"
              clearable
              placeholder="不限"
              style="width: 100%"
              @update:model-value="onInstalledPick"
            >
              <ElOption label="是" value="yes" />
              <ElOption label="否" value="no" />
            </ElSelect>
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="未成单">
            <ElSwitch
              :model-value="audience.notOrdered"
              @update:model-value="patch({ notOrdered: $event })"
            />
          </ElFormItem>
        </ElCol>
      </ElRow>
      <ElRow :gutter="12">
        <ElCol :span="12">
          <ElFormItem label="暗号天数内">
            <ElInputNumber
              :model-value="audience.repliedCipherDays || undefined"
              :min="1"
              :max="30"
              placeholder="不限"
              controls-position="right"
              style="width: 100%"
              @update:model-value="patch({ repliedCipherDays: $event || 0 })"
            />
          </ElFormItem>
        </ElCol>
        <ElCol :span="12">
          <ElFormItem label="连续看课≥">
            <ElInputNumber
              :model-value="audience.continuousLessonsMin || undefined"
              :min="1"
              :max="20"
              placeholder="不限"
              controls-position="right"
              style="width: 100%"
              @update:model-value="patch({ continuousLessonsMin: $event || 0 })"
            />
          </ElFormItem>
        </ElCol>
      </ElRow>
      <ElFormItem label="指定客户">
        <ElSelect
          :model-value="audience.customerIds"
          multiple
          clearable
          filterable
          placeholder="仅发这些人（可与上文条件叠加）"
          style="width: 100%"
          @update:model-value="patch({ customerIds: $event })"
        >
          <ElOption
            v-for="item in customerOptions"
            :key="item.id"
            :label="`${item.name}（${item.deptName}）`"
            :value="item.id"
          />
        </ElSelect>
      </ElFormItem>
    </template>
    <ElFormItem label="发送通道">
      <ElRadioGroup :model-value="channel" @change="emit('update:channel', $event as SendChannel)">
        <ElRadio v-for="item in SEND_CHANNEL_OPTIONS" :key="item.value" :value="item.value">
          {{ item.label }}
        </ElRadio>
      </ElRadioGroup>
      <p v-if="channel !== 'private'" class="hint">群聊/朋友圈为原型演示，执行引擎待对接。</p>
    </ElFormItem>
    <ElFormItem label="行为剔除">
      <ElCheckbox
        :model-value="behaviorExclude.disabledCustomer"
        @update:model-value="onExclude('disabledCustomer', $event)"
      >
        已禁用客户不发
      </ElCheckbox>
      <ElCheckbox
        :model-value="behaviorExclude.alreadyAttended"
        @update:model-value="onExclude('alreadyAttended', $event)"
      >
        已到课不发（课中催到课）
      </ElCheckbox>
      <ElCheckbox
        :model-value="behaviorExclude.alreadyHomework"
        @update:model-value="onExclude('alreadyHomework', $event)"
      >
        已交作业不发（课后催作业）
      </ElCheckbox>
    </ElFormItem>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import {
    CUSTOMER_OPTIONS,
    INTENT_TIER_OPTIONS,
    SEND_CHANNEL_OPTIONS,
    TAG_OPTIONS,
    type SendChannel,
    type SopAudience,
    type SopBehaviorExclude
  } from '@/types/sop-standard'

  const props = defineProps<{
    audience: SopAudience
    behaviorExclude: SopBehaviorExclude
    channel: SendChannel
    deptName: string
  }>()
  const emit = defineEmits<{
    'update:audience': [SopAudience]
    'update:behaviorExclude': [SopBehaviorExclude]
    'update:channel': [SendChannel]
  }>()

  const customerOptions = computed(() =>
    props.deptName
      ? CUSTOMER_OPTIONS.filter((item) => item.deptName === props.deptName)
      : CUSTOMER_OPTIONS
  )

  const installedPick = computed(() => {
    if (props.audience.installedSoftware === true) return 'yes'
    if (props.audience.installedSoftware === false) return 'no'
    return ''
  })

  function onInstalledPick(value: string | number | boolean | undefined) {
    if (value === 'yes') patch({ installedSoftware: true })
    else if (value === 'no') patch({ installedSoftware: false })
    else patch({ installedSoftware: '' })
  }

  function patch(partial: Partial<SopAudience>) {
    emit('update:audience', {
      ...props.audience,
      ...partial,
      intentTiers: partial.intentTiers
        ? [...partial.intentTiers]
        : [...props.audience.intentTiers],
      includeTags: partial.includeTags ? [...partial.includeTags] : [...props.audience.includeTags],
      customerIds: partial.customerIds ? [...partial.customerIds] : [...props.audience.customerIds]
    })
  }

  function onScope(value: string | number | boolean | undefined) {
    if (value !== 'class_default' && value !== 'condition') return
    patch({ scope: value })
  }

  function onExclude(key: keyof SopBehaviorExclude, value: string | number | boolean) {
    emit('update:behaviorExclude', {
      ...props.behaviorExclude,
      [key]: Boolean(value)
    })
  }
</script>

<style lang="scss" scoped>
  .hint {
    margin: 4px 0 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
</style>