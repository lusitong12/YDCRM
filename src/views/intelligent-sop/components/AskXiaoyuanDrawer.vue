<template>
  <ElDrawer
    :model-value="modelValue"
    direction="rtl"
    size="520px"
    :with-header="false"
    class="ask-xy"
    :close-on-click-modal="false"
    destroy-on-close
    @update:model-value="(v: boolean) => emit('update:modelValue', v)"
  >
    <div class="ask-xy__shell">
      <!-- 顶部：返回 + 标题 + 关闭 -->
      <header class="ask-xy__head">
        <ElButton link class="ask-xy__back" @click="close">
          <ElIcon :size="16"><ArrowLeft /></ElIcon>
          返回
        </ElButton>
        <div class="ask-xy__head-title">
          <span class="ask-xy__spark">
            <ElIcon :size="14"><MagicStick /></ElIcon>
          </span>
          <span class="ask-xy__name">问问小源</span>
          <ElTag size="small" type="info" effect="plain">
            {{ kind === 'image' ? '图片处理' : '文案润色' }}
          </ElTag>
        </div>
        <ElButton link class="ask-xy__close" @click="close">
          <ElIcon :size="16"><Close /></ElIcon>
        </ElButton>
      </header>

      <!-- 主体：对话流 -->
      <div ref="bodyRef" class="ask-xy__body">
        <div v-if="!turns.length" class="welcome">
          <div class="welcome__logo">
            <ElIcon :size="26"><MagicStick /></ElIcon>
          </div>
          <p class="welcome__title">小源能帮你把素材做出来</p>
          <p class="welcome__desc">
            {{
              kind === 'image'
                ? '上传参考图，说清要什么风格，小源改好图直接回填到「图片素材」。'
                : '说清要写什么，小源按合规层 + 你的个人 Skill 出一版文案，回填到「正文」。'
            }}
          </p>
          <div class="welcome__chips">
            <button
              v-for="s in suggestions"
              :key="s"
              type="button"
              class="welcome__chip"
              @click="applySuggestion(s)"
            >
              {{ s }}
            </button>
          </div>
          <p class="welcome__note">
            对话草稿保存在中台服务端（按悠哉 ID {{ MOCK_USER.userId }} 隔离），下次进来还在。
          </p>
        </div>

        <div v-for="turn in turns" :key="turn.id" class="turn" :class="`turn--${turn.role}`">
          <div class="turn__avatar">
            <ElIcon :size="14">
              <User v-if="turn.role === 'user'" />
              <MagicStick v-else />
            </ElIcon>
          </div>
          <div class="turn__main">
            <div class="turn__bubble">
              <p class="turn__text">{{ turn.text }}</p>
            </div>
            <div v-if="turn.candidates?.length" class="candidates">
              <div v-for="c in turn.candidates" :key="c.id" class="candidate">
                <div class="candidate__head">
                  <span class="candidate__kind">
                    {{ c.kind === 'text' ? '文案结果' : '图片结果' }}
                  </span>
                  <ElTag v-if="c.aigcLabeled" size="small" type="warning">含 AIGC 标识</ElTag>
                  <ElButton
                    class="candidate__confirm"
                    type="primary"
                    size="small"
                    :loading="confirming"
                    @click="confirmCandidate(c)"
                  >
                    确认回填
                  </ElButton>
                </div>
                <pre v-if="c.kind === 'text'" class="candidate__text">{{ c.content }}</pre>
                <div v-else class="candidate__image-box">
                  <img :src="c.content" alt="AI 生成图" class="candidate__image" />
                  <span class="candidate__image-tip">已先落 CRM 对象存储，回填只带此 URL</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="sending" class="turn turn--assistant">
          <div class="turn__avatar"
            ><ElIcon :size="14"><MagicStick /></ElIcon
          ></div>
          <div class="turn__main">
            <div class="turn__bubble turn__bubble--typing">
              <span class="dot" /><span class="dot" /><span class="dot" />
            </div>
          </div>
        </div>
      </div>

      <!-- 底部：输入区 -->
      <footer class="ask-xy__foot">
        <div v-if="refImages.length" class="ref-strip">
          <div v-for="(src, idx) in refImages" :key="`${src}-${idx}`" class="ref-item">
            <img :src="src" alt="已上传图片" class="ref-thumb" />
            <button type="button" class="ref-remove" @click="removeRef(idx)">
              <ElIcon :size="10"><Close /></ElIcon>
            </button>
          </div>
        </div>

        <div class="composer">
          <ElInput
            v-model="input"
            type="textarea"
            :autosize="{ minRows: 2, maxRows: 5 }"
            resize="none"
            class="composer__input"
            :placeholder="
              kind === 'image'
                ? '描述你要生成的图片，例如：深色底、金色主色，突出今晚 20:00 直播'
                : '发消息或创建任务…，例如：客户昨天买在高点，今天回调，想要一段安抚的话'
            "
            @keydown.enter.exact.prevent="send"
          />
          <div class="composer__tools">
            <ElUpload
              action="#"
              :auto-upload="false"
              :show-file-list="false"
              accept=".jpg,.jpeg,.png"
              multiple
              :disabled="refImages.length >= MAX_REF_IMAGES"
              @change="onUpload"
            >
              <button
                type="button"
                class="tool-chip"
                :disabled="refImages.length >= MAX_REF_IMAGES"
              >
                <ElIcon :size="13"><Paperclip /></ElIcon>
                {{
                  refImages.length
                    ? `添加资料（${refImages.length}/${MAX_REF_IMAGES}）`
                    : '添加资料'
                }}
              </button>
            </ElUpload>
            <ElPopover :width="300" trigger="click" placement="top-start">
              <template #reference>
                <button type="button" class="tool-chip">
                  <ElIcon :size="13"><Star /></ElIcon>
                  使用技能
                </button>
              </template>
              <div class="skill-pop">
                <p class="skill-pop__title">小源会叠加以下能力</p>
                <div v-for="s in skills" :key="s.id" class="skill-pop__item">
                  <p class="skill-pop__name">
                    {{ s.name }}
                    <ElTag v-if="s.layer === 'platform'" size="small" type="warning"
                      >平台强制</ElTag
                    >
                  </p>
                  <p class="skill-pop__desc">{{ s.desc }}</p>
                </div>
              </div>
            </ElPopover>
          </div>
          <div class="composer__bottom">
            <div class="composer__modes">
              <span class="mode-chip">
                <ElIcon :size="13"><Monitor /></ElIcon>
                {{ kind === 'image' ? '图片模型' : '文案模型' }}
              </span>
              <span class="mode-chip"
                >自动<ElIcon :size="12"><ArrowDown /></ElIcon
              ></span>
            </div>
            <div class="composer__right">
              <ElButton link size="small" class="retry-btn" @click="generateFailed">重试</ElButton>
              <ElButton
                class="send-btn"
                type="primary"
                circle
                :loading="sending"
                :disabled="!input.trim() && !refImages.length"
                @click="send"
              >
                <ElIcon v-if="!sending" :size="16"><Promotion /></ElIcon>
              </ElButton>
            </div>
          </div>
        </div>
        <p class="foot-tip">
          结果确认前不会改动素材表单；点「确认回填」后才会写入<template v-if="kind === 'image'"
            >「图片素材」并打 AIGC 标识</template
          ><template v-else>「正文」</template>，保存素材才真正入库。
        </p>
      </footer>
    </div>
  </ElDrawer>
</template>

<script setup lang="ts">
  import { computed, nextTick, ref, watch } from 'vue'
  import { ElMessage } from 'element-plus'
  import {
    ArrowDown,
    ArrowLeft,
    Close,
    MagicStick,
    Monitor,
    Paperclip,
    Promotion,
    Star,
    User
  } from '@element-plus/icons-vue'
  import {
    appendHarnessTurn,
    buildHarnessCallbackPayload,
    createHarnessDraftSession,
    fetchHarnessDraftSessions,
    fetchHarnessSkills
  } from '@/api/intelligent-sop'
  import { HARNESS_MOCK_USER } from '@/mock/intelligent-sop'
  import type {
    HarnessCandidate,
    HarnessChatTurn,
    HarnessMaterialKind,
    HarnessSkillItem
  } from '@/types/intelligent-sop-harness'
  import { HARNESS_CHAT_TOPICS } from '@/constants/intelligent-sop-harness'

  const props = defineProps<{
    modelValue: boolean
    kind: HarnessMaterialKind
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: boolean]
    confirm: [candidate: HarnessCandidate]
  }>()

  defineOptions({ name: 'AskXiaoyuanDrawer' })

  const MOCK_USER = HARNESS_MOCK_USER
  const MAX_REF_IMAGES = 5

  const bodyRef = ref<HTMLElement>()
  const input = ref('')
  const sending = ref(false)
  const confirming = ref(false)
  const refImages = ref<string[]>([])
  const skills = ref<HarnessSkillItem[]>([])
  const turns = ref<HarnessChatTurn[]>([])
  const draftSessionId = ref('')

  const SESSION_TITLE: Record<HarnessMaterialKind, string> = {
    text: 'CRM 素材库 · 文本话术生成',
    image: 'CRM 素材库 · 图片生成'
  }

  const suggestions = computed(() => HARNESS_CHAT_TOPICS[props.kind])

  function close() {
    emit('update:modelValue', false)
  }

  function applySuggestion(s: string) {
    input.value = s
  }

  async function scrollToBottom() {
    await nextTick()
    const el = bodyRef.value
    if (el) el.scrollTop = el.scrollHeight
  }

  /** 打开时：取/建草稿会话 + 载入 Skill 层 */
  async function onOpen() {
    input.value = ''
    refImages.value = []
    try {
      const [sessions, skillRes] = await Promise.all([
        fetchHarnessDraftSessions(MOCK_USER.userId),
        fetchHarnessSkills()
      ])
      skills.value = skillRes.data
      const hit = sessions.data.find(
        (s) => s.kind === props.kind && s.title === SESSION_TITLE[props.kind]
      )
      if (hit) {
        draftSessionId.value = hit.draftSessionId
        turns.value = (hit.turns ?? []).map((t) => ({ ...t }))
      } else {
        const created = await createHarnessDraftSession({
          userId: MOCK_USER.userId,
          userName: MOCK_USER.userName,
          kind: props.kind,
          title: SESSION_TITLE[props.kind]
        })
        draftSessionId.value = created.data.draftSessionId
        turns.value = []
      }
      await scrollToBottom()
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '加载会话失败')
    }
  }

  watch(
    () => props.modelValue,
    (v) => {
      if (v) void onOpen()
    }
  )

  function onUpload(file: { name?: string; raw?: File }) {
    if (refImages.value.length >= MAX_REF_IMAGES) {
      ElMessage.warning(`最多上传 ${MAX_REF_IMAGES} 张图片`)
      return
    }
    refImages.value = [
      ...refImages.value,
      file.raw
        ? URL.createObjectURL(file.raw)
        : `/sop-materials/schedule-poster.svg?t=${Date.now()}`
    ]
  }

  function removeRef(idx: number) {
    const next = [...refImages.value]
    next.splice(idx, 1)
    refImages.value = next
  }

  function mockReply(prompt: string, refCount: number) {
    if (props.kind === 'text') {
      return {
        text: '按你的个人 Skill（口语化、短句、结尾带行动号召）收了一版，合规层自动后置补齐。确认后回填到「正文」。',
        candidates: [
          {
            id: `c-${Date.now()}`,
            kind: 'text' as const,
            content: `【标题】${prompt.slice(0, 12) || '今日内容'}\n【正文】${prompt}\n今天就聊到这，有想细问的随时找我。\n【合规提示】以上内容仅为投资者教育，不构成任何投资建议。`
          }
        ]
      }
    }
    return {
      text: refCount
        ? `已按 ${refCount} 张参考图出图，并先上传到 CRM 对象存储；回填只带这张图的 URL，不带字节流。`
        : '图已出好，并已先上传到 CRM 对象存储；回填只带这张图的 URL，不带字节流。',
      candidates: [
        {
          id: `c-${Date.now()}`,
          kind: 'image' as const,
          aigcLabeled: true,
          content: `/sop-materials/schedule-poster.svg?t=${Date.now()}`
        }
      ]
    }
  }

  async function send() {
    const prompt = input.value.trim()
    if (!prompt && !refImages.value.length) {
      ElMessage.warning('请先输入内容或上传图片')
      return
    }
    if (!draftSessionId.value) await onOpen()
    if (!draftSessionId.value) return

    const refCount = refImages.value.length
    const userText = refCount
      ? `${prompt || '（未填写文字，仅参考图）'}\n（附 ${refCount} 张图片）`
      : prompt

    sending.value = true
    try {
      const res = await appendHarnessTurn(draftSessionId.value, {
        role: 'user',
        text: userText,
        at: '10:25'
      })
      turns.value = (res.data.turns ?? []).map((t) => ({ ...t }))
      input.value = ''
      refImages.value = []
      await scrollToBottom()

      const reply = mockReply(prompt, refCount)
      const res2 = await appendHarnessTurn(draftSessionId.value, {
        role: 'assistant',
        text: reply.text,
        at: '10:26',
        candidates: reply.candidates
      })
      turns.value = (res2.data.turns ?? []).map((t) => ({ ...t }))
      await scrollToBottom()
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '发送失败')
    } finally {
      sending.value = false
    }
  }

  function generateFailed() {
    ElMessage.error('生成失败（IMAGE_GEN_FAILED / MODEL_TIMEOUT）：可点击重试，草稿内容不会丢')
  }

  /** 员工确认结果 → 取幂等键 → 回填当前素材表单（不落库） */
  async function confirmCandidate(candidate: HarnessCandidate) {
    if (!draftSessionId.value) return
    confirming.value = true
    try {
      const payload = await buildHarnessCallbackPayload({
        draftSessionId: draftSessionId.value,
        kind: candidate.kind,
        content: candidate.content,
        operatorUserId: MOCK_USER.userId
      })
      emit('confirm', candidate)
      ElMessage.success(
        candidate.kind === 'text'
          ? `已回填到「正文」（回填幂等键 ${payload.data.callbackId}）`
          : `已回填到「图片素材」并打 AIGC 标识（回填幂等键 ${payload.data.callbackId}）`
      )
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '回填失败')
    } finally {
      confirming.value = false
    }
  }
</script>

<style lang="scss" scoped>
  .ask-xy__shell {
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  .ask-xy__head {
    display: flex;
    flex: 0 0 auto;
    align-items: center;
    justify-content: space-between;
    padding: 12px 14px;
    border-bottom: 1px solid var(--el-border-color-lighter);
  }

  .ask-xy__head-title {
    display: flex;
    gap: 6px;
    align-items: center;
  }

  .ask-xy__spark {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    color: var(--el-color-primary);
    background: var(--el-color-primary-light-9);
    border-radius: 50%;
  }

  .ask-xy__name {
    font-size: 15px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  .ask-xy__back,
  .ask-xy__close {
    color: var(--el-text-color-secondary);
  }

  .ask-xy__body {
    flex: 1 1 auto;
    padding: 14px;
    overflow-y: auto;
    background: var(--el-fill-color-blank);
  }

  .welcome {
    padding: 28px 8px 8px;
    text-align: center;
  }

  .welcome__logo {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 52px;
    height: 52px;
    color: var(--el-color-primary);
    background: var(--el-color-primary-light-9);
    border-radius: 50%;
  }

  .welcome__title {
    margin: 12px 0 4px;
    font-size: 15px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  .welcome__desc {
    margin: 0 auto;
    max-width: 380px;
    font-size: 12px;
    line-height: 1.6;
    color: var(--el-text-color-secondary);
  }

  .welcome__chips {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    justify-content: center;
    margin-top: 16px;
  }

  .welcome__chip {
    padding: 6px 12px;
    font-size: 12px;
    color: var(--el-text-color-regular);
    cursor: pointer;
    background: var(--el-bg-color);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 999px;
    transition: all 0.15s;

    &:hover {
      color: var(--el-color-primary);
      border-color: var(--el-color-primary-light-5);
    }
  }

  .welcome__note {
    margin-top: 16px;
    font-size: 11px;
    color: var(--el-text-color-placeholder);
  }

  .turn {
    display: flex;
    gap: 8px;
    margin-bottom: 14px;

    &--user {
      flex-direction: row-reverse;

      .turn__bubble {
        background: var(--el-color-primary-light-9);
      }
    }
  }

  .turn__avatar {
    display: flex;
    flex: 0 0 auto;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    color: var(--el-text-color-secondary);
    background: var(--el-fill-color);
    border-radius: 50%;
  }

  .turn--assistant .turn__avatar {
    color: var(--el-color-primary);
    background: var(--el-color-primary-light-9);
  }

  .turn__main {
    max-width: calc(100% - 40px);
  }

  .turn__bubble {
    padding: 8px 11px;
    background: var(--el-fill-color-lighter);
    border-radius: 10px;
  }

  .turn__bubble--typing {
    display: flex;
    gap: 4px;
    align-items: center;
    padding: 12px 14px;
  }

  .dot {
    width: 5px;
    height: 5px;
    background: var(--el-text-color-placeholder);
    border-radius: 50%;
    animation: blink 1.2s infinite ease-in-out;

    &:nth-child(2) {
      animation-delay: 0.2s;
    }

    &:nth-child(3) {
      animation-delay: 0.4s;
    }
  }

  @keyframes blink {
    0%,
    60%,
    100% {
      opacity: 0.3;
    }

    30% {
      opacity: 1;
    }
  }

  .turn__text {
    margin: 0;
    font-size: 13px;
    line-height: 1.65;
    white-space: pre-wrap;
    word-break: break-word;
  }

  .candidates {
    display: grid;
    gap: 8px;
    margin-top: 8px;
  }

  .candidate {
    padding: 9px 10px;
    background: var(--el-bg-color);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 8px;
  }

  .candidate__head {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-bottom: 6px;
  }

  .candidate__kind {
    font-size: 12px;
    font-weight: 600;
    color: var(--el-color-primary);
  }

  .candidate__confirm {
    margin-left: auto;
  }

  .candidate__text {
    max-height: 240px;
    margin: 0;
    overflow: auto;
    font-family: inherit;
    font-size: 12px;
    line-height: 1.65;
    white-space: pre-wrap;
    word-break: break-word;
  }

  .candidate__image-box {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .candidate__image {
    display: block;
    width: 100%;
    max-width: 300px;
    border-radius: 6px;
  }

  .candidate__image-tip {
    font-size: 11px;
    color: var(--el-text-color-secondary);
  }

  .ask-xy__foot {
    flex: 0 0 auto;
    padding: 10px 14px 12px;
    border-top: 1px solid var(--el-border-color-lighter);
  }

  .ref-strip {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-bottom: 8px;
  }

  .ref-item {
    position: relative;
  }

  .ref-thumb {
    display: block;
    width: 64px;
    height: 44px;
    object-fit: cover;
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 6px;
  }

  .ref-remove {
    position: absolute;
    top: -6px;
    right: -6px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    color: var(--el-color-white);
    cursor: pointer;
    background: var(--el-color-danger);
    border: none;
    border-radius: 50%;
  }

  .composer {
    padding: 8px 10px 6px;
    background: var(--el-fill-color-blank);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 12px;

    &:focus-within {
      border-color: var(--el-color-primary-light-5);
    }
  }

  .composer__input {
    :deep(.el-textarea__inner) {
      padding: 4px 2px;
      font-size: 13px;
      box-shadow: none;
    }
  }

  .composer__tools {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    padding: 6px 2px;
  }

  .tool-chip {
    display: inline-flex;
    gap: 4px;
    align-items: center;
    padding: 3px 9px;
    font-size: 12px;
    color: var(--el-text-color-regular);
    cursor: pointer;
    background: var(--el-fill-color-light);
    border: none;
    border-radius: 999px;

    &:hover:not(:disabled) {
      color: var(--el-color-primary);
      background: var(--el-color-primary-light-9);
    }

    &:disabled {
      cursor: not-allowed;
      opacity: 0.5;
    }
  }

  .composer__bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: 4px;
  }

  .composer__modes {
    display: flex;
    gap: 6px;
  }

  .mode-chip {
    display: inline-flex;
    gap: 3px;
    align-items: center;
    padding: 2px 8px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
    background: var(--el-fill-color-light);
    border-radius: 6px;
  }

  .composer__right {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .retry-btn {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .send-btn {
    width: 32px;
    height: 32px;
  }

  .foot-tip {
    margin: 8px 0 0;
    font-size: 11px;
    line-height: 1.5;
    color: var(--el-text-color-placeholder);
  }

  .skill-pop__title {
    margin: 0 0 8px;
    font-size: 12px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  .skill-pop__item {
    padding: 6px 0;
    border-top: 1px solid var(--el-border-color-lighter);

    &:first-of-type {
      border-top: none;
    }
  }

  .skill-pop__name {
    display: flex;
    gap: 6px;
    align-items: center;
    margin: 0 0 2px;
    font-size: 12px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }

  .skill-pop__desc {
    margin: 0;
    font-size: 11px;
    line-height: 1.5;
    color: var(--el-text-color-secondary);
  }
</style>
