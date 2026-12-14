<template>
  <div class="text-insert-toolbar">
    <ElButton size="small" @click="insert(TEXT_INSERT_NICKNAME)">插入用户昵称</ElButton>

    <ElPopover
      v-if="enablePhrase"
      v-model:visible="phraseOpen"
      placement="bottom-start"
      :width="320"
      trigger="click"
      @show="loadPhrases"
    >
      <template #reference>
        <ElButton size="small" :loading="phraseLoading">插入动态文案</ElButton>
      </template>
      <div class="phrase-panel">
        <p class="panel-title">动态文案（插入显示标题，发送时取当前正文）</p>
        <ElInput
          v-model="phraseKeyword"
          size="small"
          clearable
          placeholder="搜索标题或正文"
          class="phrase-search"
        />
        <ElScrollbar max-height="220px">
          <button
            v-for="item in filteredPhrases"
            :key="item.id"
            type="button"
            class="phrase-row"
            @click="pickPhrase(item)"
          >
            <span class="phrase-title">{{ item.title }}</span>
            <span class="phrase-preview">{{ preview(item.content) }}</span>
          </button>
          <p v-if="!phraseLoading && !filteredPhrases.length" class="empty">
            {{ phraseKeyword.trim() ? '无匹配动态文案' : '暂无启用动态文案' }}
          </p>
        </ElScrollbar>
      </div>
    </ElPopover>

    <ElPopover v-model:visible="emojiOpen" placement="bottom-start" :width="480" trigger="click">
      <template #reference>
        <ElButton size="small">表情</ElButton>
      </template>
      <WecomEmojiPicker @pick="pickEmoji" />
    </ElPopover>
  </div>
</template>

<script setup lang="ts">
  import { computed, nextTick, ref } from 'vue'
  import { fetchIntelliSopCommonPhrases } from '@/api/intelligent-sop'
  import {
    TEXT_INSERT_NICKNAME,
    type WecomEmojiItem
  } from '@/constants/intelligent-sop-text-insert'
  import type { IntelliSopCommonPhrase } from '@/types/intelligent-sop'
  import { buildDynamicPhraseToken } from '@/utils/intelligent-sop-dynamic-param'
  import { insertAtTextarea, restoreTextareaCaret } from '@/utils/textarea-insert'
  import WecomEmojiPicker from './WecomEmojiPicker.vue'

  defineOptions({ name: 'TextInsertToolbar' })

  const props = withDefaults(
    defineProps<{
      /** 返回当前绑定的原生 textarea */
      getTextarea?: () => HTMLTextAreaElement | null
      /** 素材正文可插入动态文案占位；动态文案自身编辑时关闭 */
      enablePhrase?: boolean
    }>(),
    { enablePhrase: true }
  )

  const model = defineModel<string>({ default: '' })

  const phraseOpen = ref(false)
  const emojiOpen = ref(false)
  const phraseLoading = ref(false)
  const phraseKeyword = ref('')
  const enabledPhrases = ref<IntelliSopCommonPhrase[]>([])

  const filteredPhrases = computed(() => {
    const kw = phraseKeyword.value.trim()
    if (!kw) return enabledPhrases.value
    return enabledPhrases.value.filter(
      (item) => item.title.includes(kw) || item.content.includes(kw)
    )
  })

  function preview(content: string) {
    const text = content.replace(/\s+/g, ' ').trim()
    return text.length > 36 ? `${text.slice(0, 36)}…` : text
  }

  async function loadPhrases() {
    phraseLoading.value = true
    enabledPhrases.value = []
    phraseKeyword.value = ''
    try {
      const res = await fetchIntelliSopCommonPhrases()
      enabledPhrases.value = res.data.filter((item) => item.status === 'enabled')
    } catch {
      enabledPhrases.value = []
    } finally {
      phraseLoading.value = false
    }
  }

  function insert(text: string) {
    const el = props.getTextarea?.() ?? null
    const { next, caret } = insertAtTextarea(el, model.value, text)
    model.value = next
    nextTick(() => restoreTextareaCaret(el, caret))
  }

  function pickPhrase(item: IntelliSopCommonPhrase) {
    insert(buildDynamicPhraseToken(item.title))
    phraseOpen.value = false
  }

  function pickEmoji(item: WecomEmojiItem) {
    insert(item.char)
    emojiOpen.value = false
  }
</script>

<style lang="scss" scoped>
  .text-insert-toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 8px;
  }

  .phrase-panel {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .panel-title {
    margin: 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .phrase-search {
    width: 100%;
  }

  .phrase-row {
    display: flex;
    flex-direction: column;
    gap: 2px;
    width: 100%;
    padding: 8px 10px;
    text-align: left;
    cursor: pointer;
    background: transparent;
    border: none;
    border-radius: 6px;

    &:hover {
      background: var(--el-fill-color-light);
    }
  }

  .phrase-title {
    font-size: 13px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  .phrase-preview {
    font-size: 12px;
    color: var(--el-text-color-secondary);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .empty {
    margin: 12px 0;
    font-size: 12px;
    color: var(--el-text-color-placeholder);
    text-align: center;
  }
</style>
