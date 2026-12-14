<template>
  <aside class="designer-lib" :class="{ disabled: readonly }">
    <ElTabs v-model="activeTab">
      <ElTabPane label="行为" name="behavior" />
      <ElTabPane label="事件" name="event" />
    </ElTabs>

    <template v-if="activeTab === 'behavior'">
      <ElInput v-model="behaviorKeyword" clearable placeholder="关键字搜索" class="mb-8" />
      <ElSelect v-model="behaviorType" clearable placeholder="行为类型" class="mb-8" style="width: 100%">
        <ElOption label="外呼任务" value="outbound_call" />
        <ElOption label="逾期打标" value="overdue_tag" />
        <ElOption label="取消任务" value="cancel_task" />
      </ElSelect>
      <div
        v-for="b in filteredBehaviors"
        :key="b.id"
        class="lib-card"
        :draggable="!readonly"
        @dragstart="onDrag($event, 'behavior', b)"
      >
        <div class="lib-card__title">{{ b.name }}</div>
        <div class="lib-card__desc">{{ b.summary }}</div>
      </div>
    </template>

    <template v-else>
      <ElInput v-model="eventKeyword" clearable placeholder="关键字搜索" class="mb-8" />
      <ElSelect v-model="eventType" clearable placeholder="事件类型" class="mb-8" style="width: 100%">
        <ElOption v-for="(label, key) in EVENT_TYPE_LABEL" :key="key" :label="label" :value="key" />
      </ElSelect>
      <div
        v-for="e in filteredEvents"
        :key="e.id"
        class="lib-card"
        :draggable="!readonly"
        @dragstart="onDrag($event, 'event', e)"
      >
        <div class="lib-card__title">{{ e.name }}</div>
        <div class="lib-card__desc">{{ e.summary }}</div>
      </div>
    </template>
  </aside>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import type { SopBehaviorItem } from '@/types/sop-behavior'
  import { EVENT_TYPE_LABEL, type SopEventItem } from '@/types/sop-event'

  const props = defineProps<{
    behaviors: SopBehaviorItem[]
    events: SopEventItem[]
    readonly?: boolean
  }>()

  const activeTab = ref<'behavior' | 'event'>('behavior')
  const behaviorKeyword = ref('')
  const behaviorType = ref<string>()
  const eventKeyword = ref('')
  const eventType = ref<string>()

  const filteredBehaviors = computed(() => {
    let list = props.behaviors
    if (behaviorType.value) list = list.filter((i) => i.behaviorType === behaviorType.value)
    if (behaviorKeyword.value.trim()) {
      const q = behaviorKeyword.value.trim()
      list = list.filter((i) => i.name.includes(q) || i.summary.includes(q))
    }
    return list
  })

  const filteredEvents = computed(() => {
    let list = props.events
    if (eventType.value) list = list.filter((i) => i.eventType === eventType.value)
    if (eventKeyword.value.trim()) {
      const q = eventKeyword.value.trim()
      list = list.filter((i) => i.name.includes(q) || i.summary.includes(q))
    }
    return list
  })

  function onDrag(e: DragEvent, kind: 'behavior' | 'event', item: SopBehaviorItem | SopEventItem) {
    if (props.readonly) {
      e.preventDefault()
      return
    }
    e.dataTransfer?.setData(
      'application/sop-tool',
      JSON.stringify({ kind, id: item.id, name: item.name, summary: item.summary, handlerRole: (item as SopBehaviorItem).handlerRole })
    )
  }
</script>

<style lang="scss" scoped>
  .designer-lib {
    width: 280px;
    border-left: 1px solid var(--el-border-color-lighter);
    background: #fff;
    padding: 8px 12px;
    overflow: auto;
  }

  .designer-lib.disabled {
    opacity: 0.85;

    .lib-card {
      cursor: default;
    }
  }

  .mb-8 {
    margin-bottom: 8px;
  }

  .lib-card {
    padding: 10px;
    margin-bottom: 8px;
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 8px;
    cursor: grab;
    background: var(--el-fill-color-blank);
  }

  .lib-card:hover {
    border-color: var(--el-color-primary-light-5);
  }

  .lib-card__title {
    font-weight: 600;
    font-size: 13px;
  }

  .lib-card__desc {
    margin-top: 4px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
</style>
