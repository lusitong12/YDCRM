import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { CrmRuntimeNotifyItem, CrmRuntimeNotifyKind } from '@/types/crm-runtime-notify'
import { CRM_RUNTIME_NOTIFY_KIND_TITLE } from '@/types/crm-runtime-notify'

const MAX_VISIBLE = 4

function hmNow() {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${p(d.getHours())}:${p(d.getMinutes())}`
}

let seq = 1

export const useCrmRuntimeNotifyStore = defineStore('crmRuntimeNotify', () => {
  const items = ref<CrmRuntimeNotifyItem[]>([])

  const visibleItems = computed(() => items.value.slice(0, MAX_VISIBLE))

  function push(payload: {
    kind: CrmRuntimeNotifyKind
    body: string
    metaLines?: string[]
    detailPath?: string
    title?: string
    timeLabel?: string
  }) {
    const item: CrmRuntimeNotifyItem = {
      id: `crm-notify-${Date.now()}-${seq++}`,
      kind: payload.kind,
      title: payload.title || CRM_RUNTIME_NOTIFY_KIND_TITLE[payload.kind],
      body: payload.body,
      metaLines: payload.metaLines || [],
      detailPath: payload.detailPath,
      timeLabel: payload.timeLabel || hmNow(),
      createdAt: Date.now()
    }
    items.value = [item, ...items.value].slice(0, 20)
    return item.id
  }

  function dismiss(id: string) {
    items.value = items.value.filter((x) => x.id !== id)
  }

  function dismissAll() {
    items.value = []
  }

  /** 原型演示：推送素材变更 + 内容审核各一条 */
  function pushDemoPair() {
    push({
      kind: 'material_change',
      body: '今天 素材「售后欢迎文本-通用版」在素材库有更新。素材库变更不会自动同步 SOP，请在模板中手动替换。',
      metaLines: ['素材标题：售后欢迎文本-通用版', '操作建议：SOP模板 → 替换素材'],
      detailPath: '/intelligent-sop/sop'
    })
    push({
      kind: 'content_audit',
      body: '今天 张三 的 SOP「新客转化-私聊SOP」任务「开场破冰」待审核发送内容，计划 2026.12.15 19:00:00 发送。',
      metaLines: ['任务名称：开场破冰', '审核状态：待审核'],
      detailPath: '/intelligent-sop/review-send'
    })
  }

  return {
    items,
    visibleItems,
    push,
    dismiss,
    dismissAll,
    pushDemoPair
  }
})
