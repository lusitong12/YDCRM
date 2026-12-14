<template>
  <ElTooltip :content="raw" placement="top" :disabled="!needTip" :show-after="200">
    <span class="sop-text-ellipsis">{{ display }}</span>
  </ElTooltip>
</template>

<script setup lang="ts">
  import { computed } from 'vue'

  defineOptions({ name: 'SopTextEllipsis' })

  const props = withDefaults(
    defineProps<{
      text?: string | null
      /** 超过该字数省略，悬停看全文 */
      maxChars?: number
    }>(),
    { maxChars: 10 }
  )

  const raw = computed(() => (props.text || '').trim() || '—')
  const needTip = computed(() => raw.value !== '—' && raw.value.length > props.maxChars)
  const display = computed(() =>
    needTip.value ? `${raw.value.slice(0, props.maxChars)}…` : raw.value
  )
</script>

<style lang="scss" scoped>
  .sop-text-ellipsis {
    display: inline-block;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    vertical-align: bottom;
    cursor: default;
  }
</style>
