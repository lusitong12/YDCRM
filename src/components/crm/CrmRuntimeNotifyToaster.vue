<template>
  <Teleport to="body">
    <div v-if="visibleItems.length" class="crm-runtime-toaster" aria-live="polite">
      <article v-for="item in visibleItems" :key="item.id" class="toast-card">
        <header class="toast-head">
          <span class="toast-time">{{ item.timeLabel }}</span>
          <button type="button" class="toast-close-all" @click="onCloseAll">关闭所有 ×</button>
        </header>
        <h4 class="toast-title">{{ item.title }}</h4>
        <p class="toast-body">{{ item.body }}</p>
        <p v-for="(line, idx) in item.metaLines" :key="idx" class="toast-meta">{{ line }}</p>
        <footer class="toast-foot">
          <button type="button" class="toast-detail" @click="onDetail(item)">查看详情</button>
          <button type="button" class="toast-dismiss" @click="dismiss(item.id)">关闭</button>
        </footer>
      </article>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
  import { storeToRefs } from 'pinia'
  import { useRouter } from 'vue-router'
  import { useCrmRuntimeNotifyStore } from '@/store/modules/crm-runtime-notify'
  import type { CrmRuntimeNotifyItem } from '@/types/crm-runtime-notify'

  defineOptions({ name: 'CrmRuntimeNotifyToaster' })

  const router = useRouter()
  const store = useCrmRuntimeNotifyStore()
  const { visibleItems } = storeToRefs(store)
  const { dismiss, dismissAll } = store

  function onCloseAll() {
    dismissAll()
  }

  function onDetail(item: CrmRuntimeNotifyItem) {
    if (item.detailPath) {
      void router.push(item.detailPath)
    }
    dismiss(item.id)
  }
</script>

<style lang="scss" scoped>
  .crm-runtime-toaster {
    position: fixed;
    right: 20px;
    bottom: 20px;
    z-index: 4000;
    display: flex;
    flex-direction: column-reverse;
    gap: 10px;
    width: min(360px, calc(100vw - 32px));
    pointer-events: none;
  }

  .toast-card {
    pointer-events: auto;
    padding: 12px 14px 10px;
    background: #e8f4ff;
    border: 1px solid #c5dff5;
    border-radius: 8px;
    box-shadow: 0 4px 14px rgb(15 50 90 / 12%);
  }

  .toast-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 6px;
  }

  .toast-time {
    font-size: 12px;
    color: #6b7c8f;
  }

  .toast-close-all {
    padding: 0;
    font-size: 12px;
    color: #6b7c8f;
    cursor: pointer;
    background: none;
    border: none;

    &:hover {
      color: #2f6fed;
    }
  }

  .toast-title {
    margin: 0 0 6px;
    font-size: 14px;
    font-weight: 700;
    color: #1f2d3d;
  }

  .toast-body {
    margin: 0;
    font-size: 13px;
    line-height: 1.55;
    color: #334155;
  }

  .toast-meta {
    margin: 4px 0 0;
    font-size: 12px;
    line-height: 1.4;
    color: #64748b;
  }

  .toast-foot {
    display: flex;
    gap: 12px;
    align-items: center;
    justify-content: flex-end;
    margin-top: 8px;
  }

  .toast-detail {
    padding: 0;
    font-size: 13px;
    color: #2f6fed;
    cursor: pointer;
    background: none;
    border: none;

    &:hover {
      text-decoration: underline;
    }
  }

  .toast-dismiss {
    padding: 0;
    font-size: 12px;
    color: #94a3b8;
    cursor: pointer;
    background: none;
    border: none;

    &:hover {
      color: #64748b;
    }
  }
</style>
