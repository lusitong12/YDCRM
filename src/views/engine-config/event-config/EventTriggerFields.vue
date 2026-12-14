<template>
  <div class="trigger-fields">
    <!-- 任务状态 -->
    <template v-if="eventType === 'task_status'">
      <ElFormItem label="触发条件" required>
        <ElRadioGroup :model-value="model.taskStatus" @update:model-value="set('taskStatus', $event)">
          <ElRadio value="completed">任务完成</ElRadio>
          <ElRadio value="incomplete">任务未完成</ElRadio>
        </ElRadioGroup>
      </ElFormItem>
      <template v-if="model.taskStatus === 'incomplete'">
        <ElFormItem label="逾期定义">
          <ElSwitch
            :model-value="!!model.overdueEnabled"
            @update:model-value="onOverdueToggle"
          />
        </ElFormItem>
        <ElFormItem v-if="model.overdueEnabled" label="逾期规则" required>
          <div class="rule-row">
            <span>触发任务后</span>
            <ElInputNumber
              :model-value="model.overdueOffset"
              :min="0"
              :max="9999"
              :controls="false"
              :precision="0"
              style="width: 100px"
              @update:model-value="set('overdueOffset', $event ?? 0)"
            />
            <ElSelect
              :model-value="model.overdueUnit"
              style="width: 100px"
              @update:model-value="set('overdueUnit', $event)"
            >
              <ElOption label="秒" value="second" />
              <ElOption label="分" value="minute" />
              <ElOption label="小时" value="hour" />
              <ElOption label="天" value="day" />
            </ElSelect>
          </div>
        </ElFormItem>
      </template>
    </template>

    <!-- 时间类 -->
    <template v-else-if="eventType === 'time'">
      <ElFormItem label="参照指标" required>
        <ElSelect
          :model-value="model.timeAnchor"
          style="width: 240px"
          @update:model-value="onTimeAnchorChange"
        >
          <ElOption label="任务触发后" value="after_task" />
          <ElOption label="第1节开课时间" value="lesson1_start" />
          <ElOption label="第2节开课时间" value="lesson2_start" />
          <ElOption label="第1节结课时间" value="lesson1_end" />
          <ElOption label="第2节结课时间" value="lesson2_end" />
          <ElOption label="每天固定时间" value="daily_fixed" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem v-if="model.timeAnchor === 'daily_fixed'" label="固定时间" required>
        <ElTimePicker
          :model-value="model.dailyTime"
          value-format="HH:mm"
          format="HH:mm"
          @update:model-value="set('dailyTime', $event || '')"
        />
      </ElFormItem>
      <template v-else-if="model.timeAnchor">
        <ElFormItem label="时机" required>
          <ElRadioGroup :model-value="model.timeMode" @update:model-value="set('timeMode', $event)">
            <ElRadio value="before">前</ElRadio>
            <ElRadio value="after">后</ElRadio>
            <ElRadio value="now">此刻</ElRadio>
          </ElRadioGroup>
        </ElFormItem>
        <ElFormItem v-if="model.timeMode !== 'now'" label="偏移量" required>
          <div class="rule-row">
            <ElInputNumber
              :model-value="model.timeOffset"
              :min="0"
              :max="9999"
              :controls="false"
              :precision="0"
              style="width: 100px"
              @update:model-value="set('timeOffset', $event ?? 0)"
            />
            <ElSelect
              :model-value="model.timeUnit"
              style="width: 100px"
              @update:model-value="set('timeUnit', $event)"
            >
              <ElOption label="秒" value="second" />
              <ElOption label="分" value="minute" />
              <ElOption label="小时" value="hour" />
              <ElOption label="天" value="day" />
            </ElSelect>
          </div>
        </ElFormItem>
      </template>
    </template>

    <!-- 直播间 -->
    <template v-else-if="eventType === 'live_room'">
      <ElFormItem label="课次" required>
        <ElRadioGroup :model-value="model.liveLesson" @update:model-value="set('liveLesson', $event)">
          <ElRadio value="lesson1">第一节课</ElRadio>
          <ElRadio value="lesson2">第二节课</ElRadio>
        </ElRadioGroup>
      </ElFormItem>
      <ElFormItem label="动作" required>
        <ElRadioGroup :model-value="model.liveAction" @update:model-value="set('liveAction', $event)">
          <ElRadio value="exit">退出直播间</ElRadio>
          <ElRadio value="enter">进入直播间</ElRadio>
          <ElRadio value="not_enter">未进入直播间</ElRadio>
        </ElRadioGroup>
      </ElFormItem>
      <ElFormItem v-if="model.liveAction === 'exit'" label="偏移量" required>
        <div class="rule-row">
          <ElInputNumber
            :model-value="model.liveOffset"
            :min="0"
            :max="9999"
            :controls="false"
            :precision="0"
            style="width: 100px"
            @update:model-value="set('liveOffset', $event ?? 0)"
          />
          <ElSelect
            :model-value="model.liveUnit"
            style="width: 100px"
            @update:model-value="set('liveUnit', $event)"
          >
            <ElOption label="秒" value="second" />
            <ElOption label="分" value="minute" />
            <ElOption label="小时" value="hour" />
            <ElOption label="天" value="day" />
          </ElSelect>
        </div>
      </ElFormItem>
    </template>

    <!-- 课程相关 -->
    <template v-else-if="eventType === 'course'">
      <ElFormItem label="课次" required>
        <ElRadioGroup
          :model-value="model.courseLesson"
          @update:model-value="set('courseLesson', $event)"
        >
          <ElRadio value="lesson1">第一节课</ElRadio>
          <ElRadio value="lesson2">第二节课</ElRadio>
        </ElRadioGroup>
      </ElFormItem>
      <ElFormItem label="状态类型" required>
        <ElSelect
          :model-value="model.courseStatusKind"
          style="width: 160px"
          @update:model-value="onCourseKindChange"
        >
          <ElOption label="到课状态" value="attend" />
          <ElOption label="约课状态" value="book" />
          <ElOption label="作业状态" value="homework" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="状态值" required>
        <ElSelect
          :model-value="model.courseStatusValue"
          style="width: 160px"
          @update:model-value="set('courseStatusValue', $event)"
        >
          <ElOption
            v-for="opt in courseStatusOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
          />
        </ElSelect>
      </ElFormItem>
    </template>

    <!-- 领指标 -->
    <template v-else-if="eventType === 'claim_indicator'">
      <ElFormItem label="指标" required>
        <ElSelect
          :model-value="model.indicatorIds"
          multiple
          filterable
          collapse-tags
          style="width: 360px"
          @update:model-value="set('indicatorIds', $event)"
        >
          <ElOption v-for="i in indicators" :key="i.id" :label="i.name" :value="i.id" />
        </ElSelect>
      </ElFormItem>
      <ElFormItem label="领取状态" required>
        <ElRadioGroup :model-value="model.claimStatus" @update:model-value="set('claimStatus', $event)">
          <ElRadio value="all_claimed">全部已领</ElRadio>
          <ElRadio value="all_unclaimed">全部未领</ElRadio>
          <ElRadio value="partial">部分领取</ElRadio>
        </ElRadioGroup>
      </ElFormItem>
    </template>

    <!-- AI 捕捉 -->
    <template v-else-if="eventType === 'ai_capture'">
      <ElFormItem label="捕捉行为" required>
        <ElSelect
          :model-value="model.aiAction"
          filterable
          style="width: 320px"
          @update:model-value="set('aiAction', $event)"
        >
          <ElOption v-for="a in aiActions" :key="a" :label="a" :value="a" />
        </ElSelect>
      </ElFormItem>
    </template>

    <!-- Agent 事件 -->
    <template v-else-if="eventType === 'agent'">
      <ElFormItem label="触发条件" required>
        <ElSelect
          :model-value="model.agentAction"
          style="width: 320px"
          @update:model-value="set('agentAction', $event)"
        >
          <ElOption
            v-for="(label, key) in AGENT_ACTION_LABEL"
            :key="key"
            :label="label"
            :value="key"
          />
        </ElSelect>
      </ElFormItem>
    </template>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { AGENT_ACTION_LABEL, type SopEventTrigger, type SopEventType } from '@/types/sop-event'

  const props = defineProps<{
    eventType: SopEventType
    model: SopEventTrigger
    indicators: Array<{ id: string; name: string }>
    aiActions: string[]
  }>()

  const emit = defineEmits<{
    'update:model': [value: SopEventTrigger]
  }>()

  function set(key: keyof SopEventTrigger, value: unknown) {
    emit('update:model', { ...props.model, [key]: value })
  }

  function onOverdueToggle(enabled: string | number | boolean) {
    const on = !!enabled
    emit('update:model', {
      ...props.model,
      overdueEnabled: on,
      overdueOffset: on ? (props.model.overdueOffset ?? 2) : props.model.overdueOffset,
      overdueUnit: on ? props.model.overdueUnit || 'hour' : props.model.overdueUnit
    })
  }

  function onTimeAnchorChange(v: string) {
    emit('update:model', {
      ...props.model,
      timeAnchor: v as SopEventTrigger['timeAnchor'],
      timeMode: v === 'daily_fixed' ? undefined : props.model.timeMode || 'before',
      timeOffset: props.model.timeOffset ?? 2,
      timeUnit: props.model.timeUnit || 'hour'
    })
  }

  function onCourseKindChange(v: string) {
    const defaults: Record<string, string> = {
      attend: 'attended',
      book: 'booked',
      homework: 'done'
    }
    emit('update:model', {
      ...props.model,
      courseStatusKind: v as SopEventTrigger['courseStatusKind'],
      courseStatusValue: defaults[v] as SopEventTrigger['courseStatusValue']
    })
  }

  const courseStatusOptions = computed(() => {
    if (props.model.courseStatusKind === 'book') {
      return [
        { label: '已约课', value: 'booked' },
        { label: '未约课', value: 'not_booked' }
      ]
    }
    if (props.model.courseStatusKind === 'homework') {
      return [
        { label: '已作业', value: 'done' },
        { label: '未作业', value: 'not_done' }
      ]
    }
    return [
      { label: '已到课', value: 'attended' },
      { label: '未到课', value: 'not_attended' }
    ]
  })
</script>

<style lang="scss" scoped>
  .rule-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }
</style>
