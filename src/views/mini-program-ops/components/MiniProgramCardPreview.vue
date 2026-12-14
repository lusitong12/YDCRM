<!-- 小程序卡片预览：对齐企微/微信分享卡样式 -->
<template>
  <div class="mp-preview">
    <div class="preview-title">卡片预览</div>
    <div class="mp-card">
      <div class="mp-header">
        <div class="mp-app-icon">
          <span class="mp-app-icon__text">{{ appIconText }}</span>
        </div>
        <span class="mp-app-name">{{ appName }}</span>
      </div>

      <div class="mp-card-title">{{ cardTitle }}</div>

      <div class="mp-cover">
        <img v-if="coverUrl" :src="coverUrl" alt="封面" />
        <div v-else class="cover-placeholder">封面图</div>
      </div>

      <div class="mp-footer">
        <svg class="mp-brand-icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="8" cy="12" r="6" fill="currentColor" opacity="0.85" />
          <circle cx="16" cy="12" r="6" fill="currentColor" opacity="0.55" />
        </svg>
        <span class="mp-brand-text">小程序</span>
      </div>
    </div>
    <div v-if="item.mpPath" class="mp-path">路径：{{ item.mpPath }}</div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { PublishContentItem } from '@/types/mini-program-ops'

  const props = defineProps<{ item: PublishContentItem }>()

  const coverUrl = computed(() => props.item.mpCover?.url || '')

  /** 顶部小程序名称（卡片 header） */
  const appName = computed(() => props.item.mpTitle?.trim() || '小程序名称')

  /** 封面图上方加粗标题，对应描述文案 */
  const cardTitle = computed(
    () => props.item.mpDesc?.trim() || props.item.mpTitle?.trim() || '卡片标题文案'
  )

  /** 圆形图标内展示首字 */
  const appIconText = computed(() => appName.value.slice(0, 1) || '小')
</script>

<style scoped lang="scss">
  .mp-preview {
    flex-shrink: 0;
    width: 240px;
  }

  .preview-title {
    margin-bottom: 8px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .mp-card {
    overflow: hidden;
    padding: 12px 12px 10px;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    background: #fff;
    box-shadow: 0 1px 4px rgb(0 0 0 / 6%);
  }

  .mp-header {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-bottom: 8px;
  }

  .mp-app-icon {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    border-radius: 50%;
    background: linear-gradient(135deg, #e53935 0%, #c62828 100%);
    flex-shrink: 0;
  }

  .mp-app-icon__text {
    color: #fff;
    font-size: 11px;
    font-weight: 600;
    line-height: 1;
    transform: scale(0.92);
  }

  .mp-app-name {
    overflow: hidden;
    color: #6b7280;
    font-size: 12px;
    line-height: 1.2;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .mp-card-title {
    margin-bottom: 8px;
    color: #111827;
    font-size: 15px;
    font-weight: 600;
    line-height: 1.35;
    word-break: break-all;
  }

  .mp-cover {
    aspect-ratio: 5 / 4;
    overflow: hidden;
    border-radius: 4px;
    background: #f3f4f6;

    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .cover-placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: #9ca3af;
    font-size: 13px;
  }

  .mp-footer {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-top: 10px;
    padding-top: 8px;
    border-top: 1px solid #f0f0f0;
  }

  .mp-brand-icon {
    width: 14px;
    height: 14px;
    color: #7c6cf0;
    flex-shrink: 0;
  }

  .mp-brand-text {
    color: #9ca3af;
    font-size: 12px;
    line-height: 1;
  }

  .mp-path {
    margin-top: 6px;
    color: var(--el-text-color-secondary);
    font-size: 11px;
    word-break: break-all;
  }
</style>
