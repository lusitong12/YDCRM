<template>
  <ElCard shadow="never" class="camp-board">
    <template #header>
      <div class="head">
        <span>样板场景 · 量化训练营日节奏（示意）</span>
        <ElButton type="primary" link @click="$emit('openScene')">打开私聊 SOP</ElButton>
        <ElButton type="primary" link @click="$emit('openInstances')">期次维度报表</ElButton>
      </div>
    </template>
    <ElSegmented v-model="phase" :options="phaseOptions" block class="phase-seg" />
    <p class="phase-hint">{{ phaseHint }}</p>
    <ElRow :gutter="16">
      <ElCol :span="14">
        <ElTimeline>
          <ElTimelineItem
            v-for="slot in visibleRhythm"
            :key="slot.time + slot.label"
            :timestamp="slot.time"
            placement="top"
          >
            <div class="slot-line">
              <strong>{{ slot.label }}</strong>
              <ElTag size="small" type="info">{{ slot.audience }}</ElTag>
              <ElButton
                v-if="slot.orchId"
                link
                type="primary"
                size="small"
                @click="$emit('openOrch', slot.orchId)"
              >
                实例
              </ElButton>
            </div>
          </ElTimelineItem>
        </ElTimeline>
      </ElCol>
      <ElCol :span="10">
        <div class="diagram-wrap">
          <img :src="rhythmImage" alt="有课日标准日节奏" class="rhythm-img" />
          <p class="caption">有课日标准日节奏（与规划文档一致）</p>
        </div>
        <ul class="legend">
          <li>模板启用 + 期次匹配 → 生成执行实例与子任务</li>
          <li>同刻多任务 → 按客群分层/条件分流触达</li>
          <li>素材库「互动回复」类 → 偏人工引用，不强制进定时子任务</li>
        </ul>
      </ElCol>
    </ElRow>
  </ElCard>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import {
    CAMP_DAY_RHYTHM,
    CAMP_PHASES,
    CAMP_PROTO_IMAGE,
    type CampPhaseKind
  } from '@/constants/intelligent-sop-camp'

  defineEmits<{
    openScene: []
    openInstances: []
    openOrch: [orchId: string]
  }>()

  const rhythmImage = CAMP_PROTO_IMAGE
  const phase = ref<CampPhaseKind>('concept1')

  const phaseOptions = CAMP_PHASES.map((p) => ({ label: p.label, value: p.key }))

  const phaseHint = computed(() => CAMP_PHASES.find((p) => p.key === phase.value)?.hint || '')

  const visibleRhythm = computed(() => {
    const key = phase.value
    if (key === 'rest') {
      return [
        { time: '09:00', label: '祝福 / 教育理念视频', audience: '全员', phaseTags: [] as CampPhaseKind[] },
        { time: '10:00', label: '因子解读 / 客户反馈', audience: '全员', phaseTags: [] },
        { time: '14:00', label: '办款截图 / 功能讲解', audience: '高意向', phaseTags: [] },
        { time: '晚间', label: '收单 / 顾虑问卷（回复 1～5）', audience: '分层', phaseTags: [] }
      ]
    }
    if (key === 'sales') {
      return CAMP_DAY_RHYTHM.filter((s) => s.phaseTags.includes('sales'))
    }
    if (key === 'concept_other') {
      return CAMP_DAY_RHYTHM
    }
    return CAMP_DAY_RHYTHM.filter((s) => s.phaseTags.includes('concept1'))
  })
</script>

<style lang="scss" scoped>
  .camp-board {
    margin: 12px 0;
  }

  .head {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    font-weight: 600;
  }

  .phase-seg {
    max-width: 720px;
    margin-bottom: 8px;
  }

  .phase-hint {
    margin: 0 0 12px;
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }

  .slot-line {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  .diagram-wrap {
    margin-bottom: 8px;
  }

  .rhythm-img {
    display: block;
    width: 100%;
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 6px;
  }

  .caption {
    margin: 6px 0 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
    text-align: center;
  }

  .legend {
    margin: 0;
    padding-left: 18px;
    font-size: 12px;
    line-height: 1.7;
    color: var(--el-text-color-secondary);
  }
</style>