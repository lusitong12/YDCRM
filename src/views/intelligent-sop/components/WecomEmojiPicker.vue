<template>
  <div class="wecom-emoji-picker">
    <ElScrollbar max-height="260px">
      <div class="emoji-grid" role="listbox" aria-label="企微表情">
        <button
          v-for="item in WECOM_EMOJI_MOCK"
          :key="item.key"
          type="button"
          class="emoji-cell"
          role="option"
          :title="item.label"
          :aria-label="item.label"
          :style="cellStyle(item)"
          @click="emit('pick', item)"
        />
      </div>
    </ElScrollbar>
    <div class="emoji-tabs" :style="{ backgroundImage: `url(${WECOM_EMOJI_TABS_URL})` }" />
  </div>
</template>

<script setup lang="ts">
  import {
    WECOM_EMOJI_COLS,
    WECOM_EMOJI_MOCK,
    WECOM_EMOJI_ROWS,
    WECOM_EMOJI_SHEET_URL,
    WECOM_EMOJI_TABS_URL,
    type WecomEmojiItem
  } from '@/constants/intelligent-sop-text-insert'

  defineOptions({ name: 'WecomEmojiPicker' })

  const emit = defineEmits<{ pick: [item: WecomEmojiItem] }>()

  /** 与 sheet.png（960×448，单格 64）等比缩放 */
  const CELL = 28
  const SHEET_W = WECOM_EMOJI_COLS * 64
  const SHEET_H = WECOM_EMOJI_ROWS * 64
  const SCALE = CELL / 64

  function cellStyle(item: WecomEmojiItem) {
    return {
      width: `${CELL}px`,
      height: `${CELL}px`,
      backgroundImage: `url(${WECOM_EMOJI_SHEET_URL})`,
      backgroundRepeat: 'no-repeat',
      backgroundSize: `${SHEET_W * SCALE}px ${SHEET_H * SCALE}px`,
      backgroundPosition: `-${item.col * CELL}px -${item.row * CELL}px`
    }
  }
</script>

<style lang="scss" scoped>
  .wecom-emoji-picker {
    width: 460px;
  }

  .emoji-grid {
    display: grid;
    grid-template-columns: repeat(15, 28px);
    gap: 2px;
    justify-content: center;
    padding: 4px 2px 8px;
  }

  .emoji-cell {
    padding: 0;
    cursor: pointer;
    background-color: transparent;
    border: 1px solid transparent;
    border-radius: 4px;

    &:hover {
      border-color: var(--el-border-color);
      background-color: var(--el-fill-color-light);
    }
  }

  .emoji-tabs {
    height: 44px;
    margin: 0 -4px -4px;
    background-repeat: no-repeat;
    background-position: center;
    background-size: cover;
    border-top: 1px solid var(--el-border-color-lighter);
  }
</style>
