<template>
  <div class="crm-list-page harness-pane">
    <ElAlert :closable="false" show-icon type="info" class="hero-alert">
      <template #title>
        素材库 × AI 中台（Harness）对接：员工在对话式工作台里生成文本/图片 → 确认内容 →
        回填到 CRM 新增素材表单（预填、不落库）→ 人工复核后保存才入库。
        下方按「对接流程 / 回调日志 / Skill 分层 / 待沟通确认」四块呈现，便于与中台对齐口径。
      </template>
    </ElAlert>

    <ElTabs v-model="tab" class="harness-tabs">
      <ElTabPane label="对接流程" name="flow" />
      <ElTabPane label="对话式工作台（原型）" name="studio" />
      <ElTabPane label="回调日志" name="logs" />
      <ElTabPane label="Skill 分层" name="skills" />
      <ElTabPane label="待沟通确认" name="todos" />
    </ElTabs>

    <!-- ===================== 对接流程 ===================== -->
    <template v-if="tab === 'flow'">
      <ElCard shadow="never" class="block-card">
        <template #header>
          <div class="card-head">
            <span class="card-title">一、端到端对接流程</span>
            <ElTag size="small" type="info">两段确认 · 先预填后入库</ElTag>
          </div>
        </template>
        <div class="flow-strip">
          <div v-for="(step, idx) in FLOW_STEPS" :key="step.key" class="flow-node">
            <div class="flow-node__head">
              <span class="flow-node__idx">{{ idx + 1 }}</span>
              <span class="flow-node__owner" :class="`owner--${step.owner}`">{{ step.ownerLabel }}</span>
            </div>
            <p class="flow-node__title">{{ step.title }}</p>
            <p class="flow-node__desc">{{ step.desc }}</p>
            <ElTag v-if="step.tag" size="small" type="info" class="flow-node__tag">
              {{ step.tag }}
            </ElTag>
          </div>
        </div>
      </ElCard>

      <ElCard shadow="never" class="block-card">
        <template #header>
          <div class="card-head">
            <span class="card-title">二、回调载荷范围（只收这 5 个字段）</span>
            <ElTag size="small" type="warning">其余一律不接受中台传值</ElTag>
          </div>
        </template>
        <div class="payload-grid">
          <div class="payload-card">
            <p class="payload-card__title">中台 → CRM 回填载荷（接受）</p>
            <ElTable :data="PAYLOAD_ACCEPT" border size="small">
              <ElTableColumn prop="field" label="字段" width="150" />
              <ElTableColumn prop="desc" label="说明" min-width="260" />
            </ElTable>
          </div>
          <div class="payload-card">
            <p class="payload-card__title">由 CRM 自行生成（不接受）</p>
            <ElTable :data="PAYLOAD_REJECT" border size="small">
              <ElTableColumn prop="field" label="字段" width="170" />
              <ElTableColumn prop="desc" label="说明" min-width="240" />
            </ElTable>
          </div>
        </div>
      </ElCard>

      <ElCard shadow="never" class="block-card">
        <template #header>
          <div class="card-head">
            <span class="card-title">三、处理逻辑（对话框内容保留 / 幂等 / 失败重试）</span>
          </div>
        </template>
        <ElTable :data="LOGIC_ROWS" border size="small">
          <ElTableColumn prop="scene" label="场景" width="150" />
          <ElTableColumn prop="rule" label="处理逻辑" min-width="360" />
        </ElTable>
      </ElCard>

      <ElCard shadow="never" class="block-card">
        <template #header>
          <div class="card-head">
            <span class="card-title">四、错误码与重试口径</span>
          </div>
        </template>
        <ElTable :data="ERROR_CODE_ROWS" border size="small">
          <ElTableColumn prop="code" label="错误码" width="200" />
          <ElTableColumn label="是否可重试" width="120" align="center">
            <template #default="{ row }">
              <ElTag size="small" :type="row.retryable ? 'warning' : 'success'">
                {{ row.retryable ? '可重试' : '不可重试' }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="desc" label="说明与前端表现" min-width="320" />
        </ElTable>
      </ElCard>
    </template>

    <!-- ===================== 对话式工作台 ===================== -->
    <template v-else-if="tab === 'studio'">
      <div class="studio-layout">
        <ElCard shadow="never" class="studio-card">
          <template #header>
            <div class="card-head">
              <span class="card-title">对话式生产（中台 Harness）</span>
              <div class="studio-head-ops">
                <ElRadioGroup v-model="studioKind" size="small" :disabled="Boolean(activeSession?.turns.length)">
                  <ElRadioButton value="text">文本话术</ElRadioButton>
                  <ElRadioButton value="image">图片</ElRadioButton>
                </ElRadioGroup>
                <ElSelect v-model="activeSessionId" size="small" style="width: 220px" placeholder="选择草稿会话">
                  <ElOption
                    v-for="s in mySessions"
                    :key="s.draftSessionId"
                    :label="`${s.title}${s.restored ? '（已恢复）' : ''}`"
                    :value="s.draftSessionId"
                  />
                </ElSelect>
              </div>
            </div>
          </template>

          <ElAlert :closable="false" type="success" class="restore-alert">
            <template #title>
              草稿存中台服务端、按悠哉 ID（{{ MOCK_USER.userId }}）隔离：
              关掉对话框再进来内容仍在，换机器登录同一账号同样可恢复。
              <span class="muted">当前会话 {{ activeSession?.draftSessionId || '—' }}，最近更新 {{ activeSession?.updatedAt || '—' }}。</span>
            </template>
          </ElAlert>

          <div class="chat-box">
            <div v-if="!activeSession?.turns.length" class="chat-empty">
              还没有对话。描述你想生成的内容，Harness 会按「平台合规层 + 你的个人 Skill 层」产出结果。
            </div>
            <div
              v-for="turn in activeSession?.turns || []"
              :key="turn.id"
              class="chat-turn"
              :class="`chat-turn--${turn.role}`"
            >
              <span class="chat-role">{{ turn.role === 'user' ? '我' : 'Harness' }}</span>
              <div class="chat-bubble">
                <p class="chat-text">{{ turn.text }}</p>
                <div v-if="turn.candidates?.length" class="candidate-list">
                  <div v-for="c in turn.candidates" :key="c.id" class="candidate-card">
                    <div class="candidate-card__head">
                      <span class="candidate-kind">{{ c.kind === 'text' ? '文本结果' : '图片结果' }}</span>
                      <ElTag v-if="c.aigcLabeled" size="small" type="warning">含 AIGC 标识</ElTag>
                      <ElButton link type="primary" size="small" @click="confirmCandidate(c)">
                        确认回填
                      </ElButton>
                    </div>
                    <pre v-if="c.kind === 'text'" class="candidate-text">{{ c.content }}</pre>
                    <div v-else class="candidate-image-box">
                      <img :src="c.content" alt="AI 生成图" class="candidate-image" />
                      <span class="candidate-image-tip">该图片已先落 CRM 对象存储，回调只带此 URL</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="chat-input">
            <ElInput
              v-model="studioInput"
              type="textarea"
              :rows="3"
              :placeholder="
                studioKind === 'image'
                  ? '描述你要生成的图片，例如：深色底、金色主色，突出今晚 20:00 直播'
                  : '描述你要写的话术，例如：客户昨天买在高点，今天回调，想要一段安抚的话'
              "
            />
            <div class="chat-input__ops">
              <span class="muted">
                发送即写中台服务端（草稿不丢）；生成失败会出现重试按钮。
              </span>
              <div class="chat-input__btns">
                <ElButton @click="generateFailed">模拟生成失败</ElButton>
                <ElButton type="primary" :loading="sending" @click="sendTurn">发送</ElButton>
              </div>
            </div>
          </div>
        </ElCard>

        <ElCard shadow="never" class="side-card">
          <template #header>
            <div class="card-head">
              <span class="card-title">待确认回填单</span>
              <ElTag size="small" type="info">{{ pendingFills.length }} 条</ElTag>
            </div>
          </template>
          <p class="side-tip">
            回调只建单（预填），<strong>不落素材表</strong>；点「去确认」在新增素材表单里复核，保存后才入库。
          </p>
          <div v-if="!pendingFills.length" class="empty-tip">暂无待确认内容</div>
          <div v-for="p in pendingFills" :key="p.id" class="pending-item">
            <div class="pending-item__head">
              <span class="pending-kind">{{ p.kind === 'text' ? '文本话术' : '图片' }}</span>
              <ElTag size="small" type="warning">AI 回填待确认</ElTag>
            </div>
            <pre v-if="p.kind === 'text'" class="pending-text">{{ p.content.slice(0, 120) }}…</pre>
            <div v-else class="candidate-image-box">
              <img :src="p.content" alt="待确认图片" class="candidate-image" />
            </div>
            <p class="pending-meta">
              幂等唯一键 {{ p.callbackId }} · 会话 {{ p.draftSessionId }} · 悠哉 ID {{ p.operatorUserId }}
            </p>
            <div class="pending-item__ops">
              <ElButton size="small" @click="discardPending(p)">丢弃</ElButton>
              <ElButton size="small" type="primary" @click="goConfirm(p)">去确认并入库</ElButton>
            </div>
          </div>
        </ElCard>
      </div>
    </template>

    <!-- ===================== 回调日志 ===================== -->
    <template v-else-if="tab === 'logs'">
      <ElCard shadow="never" class="block-card">
        <template #header>
          <div class="card-head">
            <span class="card-title">回调日志（开发联调核对幂等是否生效）</span>
            <ElTag size="small" type="success">DUPLICATE 属成功语义，中台不应重试</ElTag>
          </div>
        </template>
        <ElTable :data="callbackLogs" border size="small">
          <ElTableColumn prop="callbackId" label="幂等唯一键" width="200" />
          <ElTableColumn label="类型" width="96">
            <template #default="{ row }">{{ row.kind === 'text' ? '文本' : '图片' }}</template>
          </ElTableColumn>
          <ElTableColumn label="处理结果" width="110">
            <template #default="{ row }">
              <ElTag size="small" :type="LOG_ACTION_TAG[row.action as HarnessCallbackLogRow['action']]">
                {{ LOG_ACTION_LABEL[row.action as HarnessCallbackLogRow['action']] }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="code" label="返回码" width="160" />
          <ElTableColumn prop="materialId" label="素材 id" width="110" />
          <ElTableColumn prop="operatorUserId" label="悠哉 ID" width="110" />
          <ElTableColumn prop="draftSessionId" label="会话 id" width="160" />
          <ElTableColumn prop="at" label="时间" width="150" />
          <ElTableColumn prop="note" label="说明" min-width="240" show-overflow-tooltip />
        </ElTable>
      </ElCard>
    </template>

    <!-- ===================== Skill 分层 ===================== -->
    <template v-else-if="tab === 'skills'">
      <ElCard shadow="never" class="block-card">
        <template #header>
          <div class="card-head">
            <span class="card-title">Skill 两层结构</span>
            <ElTag size="small" type="info">平台层强制后置 · 个人层随人走</ElTag>
          </div>
        </template>
        <ElAlert :closable="false" type="warning" class="skill-alert">
          <template #title>
            平台合规层由 CRM 侧产出、强制后置生效，中台不可覆盖；个人层（写作调性/常用话术/惯用参考图风格）
            由中台服务端按悠哉 ID 存储，员工换机器可恢复。
          </template>
        </ElAlert>
        <ElTable :data="skills" border size="small">
          <ElTableColumn label="层级" width="120">
            <template #default="{ row }">
              <ElTag size="small" :type="row.layer === 'platform' ? 'danger' : 'primary'">
                {{ row.layer === 'platform' ? '平台合规层' : '个人层' }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="name" label="Skill 名称" width="200" />
          <ElTableColumn prop="desc" label="内容说明" min-width="300" />
          <ElTableColumn prop="owner" label="归属" width="100" />
          <ElTableColumn label="可被中台覆盖" width="130" align="center">
            <template #default="{ row }">
              <ElTag size="small" :type="row.overridable ? 'warning' : 'success'">
                {{ row.overridable ? '可覆盖' : '不可覆盖' }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="effect" label="生效方式" width="180" />
        </ElTable>
      </ElCard>
    </template>

    <!-- ===================== 待沟通确认 ===================== -->
    <template v-else>
      <ElCard shadow="never" class="block-card">
        <template #header>
          <div class="card-head">
            <span class="card-title">待沟通确认问题（含我方诉求与建议做法）</span>
            <ElTag size="small" type="danger">需与中台对齐后再排期</ElTag>
          </div>
        </template>
        <div v-for="item in TODO_ITEMS" :key="item.key" class="todo-item">
          <div class="todo-item__head">
            <span class="todo-item__idx">{{ item.key }}</span>
            <span class="todo-item__title">{{ item.title }}</span>
          </div>
          <dl class="todo-dl">
            <dt>问题</dt>
            <dd>{{ item.question }}</dd>
            <dt>我方需求</dt>
            <dd>{{ item.requirement }}</dd>
            <dt>希望的做法</dt>
            <dd class="todo-dd--hl">{{ item.proposal }}</dd>
          </dl>
        </div>
      </ElCard>
    </template>

    <!-- 回填预填：复用素材库「新增素材」表单（不落库，确认保存才入库） -->
    <ElDialog
      v-model="fillVisible"
      :title="fillDialogTitle"
      width="760px"
      destroy-on-close
      @closed="onFillDialogClosed"
    >
      <ElAlert v-if="fillPending" :closable="false" type="warning" class="fill-alert">
        <template #title>
          内容由 AI 中台回填（幂等唯一键 {{ fillPending.callbackId }}），
          当前<strong>未入库</strong>；请复核后点「保存到素材库」才正式保存。
        </template>
      </ElAlert>
      <ElForm label-width="108px">
        <ElFormItem label="素材标题" required>
          <ElInput v-model="fillForm.title" placeholder="请补充素材标题（中台不回填标题）" />
        </ElFormItem>
        <ElFormItem label="所属分组">
          <ElSelect v-model="fillForm.groupId" style="width: 100%">
            <ElOption v-for="g in groups" :key="g.id" :label="g.name" :value="g.id" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="适用部门" required>
          <MaterialDeptFields v-model:dept-ids="fillForm.deptIds" />
        </ElFormItem>
        <ElFormItem label="是否审核" required>
          <ElRadioGroup v-model="fillForm.needReviewBeforeSend">
            <ElRadio :value="true">是</ElRadio>
            <ElRadio :value="false">否</ElRadio>
          </ElRadioGroup>
        </ElFormItem>
        <ElFormItem v-if="fillForm.kind === 'text'" label="正文" required>
          <ElInput v-model="fillForm.content" type="textarea" :rows="10" />
        </ElFormItem>
        <ElFormItem v-else label="图片素材" required>
          <div v-if="fillForm.content" class="image-ref-grid">
            <div class="image-preview-wrap">
              <ElImage
                :src="fillForm.content"
                :preview-src-list="[fillForm.content]"
                preview-teleported
                fit="contain"
                class="preview preview--click"
              />
            </div>
          </div>
          <ElTag v-if="fillForm.aigcLabeled" type="warning" size="small">含 AIGC 标识</ElTag>
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="fillVisible = false">取消</ElButton>
        <ElButton type="primary" @click="savePendingFill">保存到素材库</ElButton>
      </template>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  defineOptions({ name: 'IntelligentSopHarnessPane' })

  import { computed, onMounted, reactive, ref, watch } from 'vue'
  import { ElMessage, ElMessageBox } from 'element-plus'
  import {
    appendHarnessTurn,
    buildHarnessCallbackPayload,
    consumeHarnessPendingFill,
    createHarnessDraftSession,
    discardHarnessPendingFill,
    fetchHarnessCallbackLogs,
    fetchHarnessDraftSessions,
    fetchHarnessPendingFills,
    fetchHarnessSkills,
    fetchIntelliSopMaterialGroups,
    receiveHarnessCallback,
    saveIntelliSopMaterial
  } from '@/api/intelligent-sop'
  import { HARNESS_MOCK_USER } from '@/mock/intelligent-sop'
  import type {
    HarnessCallbackLogRow,
    HarnessCandidate,
    HarnessDraftSession,
    HarnessMaterialKind,
    HarnessPendingFill,
    HarnessSkillItem
  } from '@/types/intelligent-sop-harness'
  import type { IntelliSopMaterial, IntelliSopMaterialGroup } from '@/types/intelligent-sop'
  import { compressDeptCoverageRoots } from '@/constants/intelligent-sop-dept-tree'
  import { deptNamesByIds } from '@/constants/intelligent-sop-material-depts'
  import { INTELLI_SOP_MOCK_VIEWER } from '@/constants/intelligent-sop-mock-viewer'
  import MaterialDeptFields from './components/MaterialDeptFields.vue'

  const MOCK_USER = HARNESS_MOCK_USER

  const tab = ref<'flow' | 'studio' | 'logs' | 'skills' | 'todos'>('flow')

  /* ---------------- 对话式工作台 ---------------- */
  const mySessions = ref<HarnessDraftSession[]>([])
  const activeSessionId = ref('')
  const studioKind = ref<HarnessMaterialKind>('text')
  const studioInput = ref('')
  const sending = ref(false)

  const activeSession = computed(() =>
    mySessions.value.find((s) => s.draftSessionId === activeSessionId.value)
  )

  const pendingFills = ref<HarnessPendingFill[]>([])
  const callbackLogs = ref<HarnessCallbackLogRow[]>([])
  const skills = ref<HarnessSkillItem[]>([])
  const groups = ref<IntelliSopMaterialGroup[]>([])

  async function loadStudio() {
    const res = await fetchHarnessDraftSessions(MOCK_USER.userId)
    mySessions.value = res.data
    if (!activeSessionId.value && res.data.length) {
      activeSessionId.value = res.data[0].draftSessionId
      studioKind.value = res.data[0].kind
    }
    const [pending, logs] = await Promise.all([
      fetchHarnessPendingFills(MOCK_USER.userId),
      fetchHarnessCallbackLogs()
    ])
    pendingFills.value = pending.data
    callbackLogs.value = logs.data
  }

  async function loadMeta() {
    const [skillRes, groupRes] = await Promise.all([
      fetchHarnessSkills(),
      fetchIntelliSopMaterialGroups()
    ])
    skills.value = skillRes.data
    groups.value = groupRes.data
  }

  watch(studioKind, async (kind) => {
    const hit = mySessions.value.find((s) => s.kind === kind)
    if (hit) {
      activeSessionId.value = hit.draftSessionId
      return
    }
    const title = kind === 'text' ? '新建文本话术会话' : '新建图片会话'
    const res = await createHarnessDraftSession({
      userId: MOCK_USER.userId,
      userName: MOCK_USER.userName,
      kind,
      title
    })
    mySessions.value = [res.data, ...mySessions.value]
    activeSessionId.value = res.data.draftSessionId
  })

  function mockReply(kind: HarnessMaterialKind, input: string) {
    if (kind === 'text') {
      return {
        text: '按你的个人 Skill（口语化、短句、结尾带行动号召）收了一版，合规层自动后置补齐。确认后回填。',
        candidates: [
          {
            id: `c-${Date.now()}`,
            kind: 'text' as const,
            content: `【标题】${input.slice(0, 12) || '今日内容'}\n【正文】${input}\n今天就聊到这，有想细问的随时找我。\n【合规提示】以上内容仅为投资者教育，不构成任何投资建议。`
          }
        ]
      }
    }
    return {
      text: '图已出好，并已先上传到 CRM 对象存储；回填只带这张图的 URL，不带字节流。',
      candidates: [
        {
          id: `c-${Date.now()}`,
          kind: 'image' as const,
          aigcLabeled: true,
          // 原型用本地静态图代表「已落 CRM 存储的 URL」
          content: `/sop-materials/schedule-poster.svg?t=${Date.now()}`
        }
      ]
    }
  }

  async function sendTurn() {
    const input = studioInput.value.trim()
    if (!input) {
      ElMessage.warning('请输入内容')
      return
    }
    if (!activeSessionId.value) {
      ElMessage.warning('请先选择或新建会话')
      return
    }
    sending.value = true
    try {
      await appendHarnessTurn(activeSessionId.value, { role: 'user', text: input, at: '10:25' })
      const reply = mockReply(studioKind.value, input)
      const res = await appendHarnessTurn(activeSessionId.value, {
        role: 'assistant',
        text: reply.text,
        at: '10:26',
        candidates: reply.candidates
      })
      const idx = mySessions.value.findIndex((s) => s.draftSessionId === activeSessionId.value)
      if (idx >= 0) mySessions.value[idx] = res.data
      studioInput.value = ''
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '发送失败')
    } finally {
      sending.value = false
    }
  }

  function generateFailed() {
    ElMessage.error('生成失败（IMAGE_GEN_FAILED / MODEL_TIMEOUT）：可点击重试，草稿内容不会丢')
  }

  /** 员工确认候选结果 → 中台组装载荷 → CRM 回调只建待确认单 */
  async function confirmCandidate(candidate: HarnessCandidate) {
    if (!activeSession.value) return
    const payloadRes = await buildHarnessCallbackPayload({
      draftSessionId: activeSession.value.draftSessionId,
      kind: candidate.kind,
      content: candidate.content,
      operatorUserId: MOCK_USER.userId
    })
    const result = await receiveHarnessCallback(payloadRes.data)
    if (result.data.code === 'DUPLICATE') {
      ElMessage.warning('该内容此前已回填过（命中幂等键），未重复创建')
    } else {
      ElMessage.success('已回填到 CRM，请到右侧「待确认回填单」里复核后入库')
    }
    await loadStudio()
  }

  async function discardPending(p: HarnessPendingFill) {
    try {
      await ElMessageBox.confirm('确定丢弃这条 AI 回填内容吗？丢弃后不会入库。', '丢弃回填')
    } catch {
      return
    }
    await discardHarnessPendingFill(p.id)
    ElMessage.success('已丢弃')
    await loadStudio()
  }

  /* ---------------- 回填预填表单 ---------------- */
  const fillVisible = ref(false)
  const fillPending = ref<HarnessPendingFill | null>(null)
  const fillForm = reactive<{
    kind: HarnessMaterialKind
    title: string
    groupId: string
    deptIds: string[]
    content: string
    needReviewBeforeSend: boolean
    aigcLabeled: boolean
  }>({
    kind: 'text',
    title: '',
    groupId: 'grp-1',
    deptIds: [],
    content: '',
    needReviewBeforeSend: true,
    aigcLabeled: false
  })

  const fillDialogTitle = computed(() =>
    fillForm.kind === 'text' ? '新增文本话术（AI 回填 · 待确认）' : '新增图片（AI 回填 · 待确认）'
  )

  function goConfirm(p: HarnessPendingFill) {
    fillPending.value = p
    Object.assign(fillForm, {
      kind: p.kind,
      title: '',
      groupId: groups.value[0]?.id || 'grp-1',
      deptIds: compressDeptCoverageRoots([INTELLI_SOP_MOCK_VIEWER.deptId]),
      content: p.content,
      needReviewBeforeSend: true,
      aigcLabeled: p.kind === 'image'
    })
    fillVisible.value = true
  }

  function onFillDialogClosed() {
    fillPending.value = null
  }

  async function savePendingFill() {
    if (!fillForm.title.trim()) {
      ElMessage.warning('请填写素材标题')
      return
    }
    if (!fillForm.deptIds.length) {
      ElMessage.warning('请选择适用部门')
      return
    }
    const payload: IntelliSopMaterial = {
      id: '',
      kind: fillForm.kind,
      title: fillForm.title,
      name: fillForm.title,
      groupId: fillForm.groupId,
      content: fillForm.content,
      imageSource: fillForm.kind === 'image' ? 'ai' : 'upload',
      aigcLabeled: fillForm.aigcLabeled,
      sourceType: 'ai-harness',
      sourceSessionId: fillPending.value?.draftSessionId,
      updatedBy: '',
      updatedAt: '',
      status: 'enabled',
      deptIds: [...fillForm.deptIds],
      needReviewBeforeSend: fillForm.needReviewBeforeSend,
      refImages: []
    }
    let savedId = ''
    try {
      const res = await saveIntelliSopMaterial(payload)
      savedId = res.data.id
    } catch (error) {
      ElMessage.error(error instanceof Error ? error.message : '保存失败')
      return
    }
    if (fillPending.value) {
      await consumeHarnessPendingFill(fillPending.value.id, savedId)
    }
    ElMessage.success('已保存到素材库（来源标注 AI 回填）')
    fillVisible.value = false
    await loadStudio()
  }

  /* ---------------- 静态说明数据 ---------------- */
  const FLOW_STEPS = [
    {
      key: 's1',
      owner: 'user',
      ownerLabel: '员工',
      title: '发起生成',
      desc: '在素材库进入 AI 工作台，选文本/图片，描述需求。',
      tag: '仅文本、图片走中台'
    },
    {
      key: 's2',
      owner: 'harness',
      ownerLabel: '中台',
      title: '对话式产出',
      desc: '中台按「平台合规层 + 个人 Skill 层」生成，可多轮调整；每次发送都写中台服务端。',
      tag: '草稿按悠哉 ID 隔离'
    },
    {
      key: 's3',
      owner: 'user',
      ownerLabel: '员工',
      title: '第一段确认',
      desc: '在中台对话框里确认最终内容；关闭对话框再进来内容仍在。',
      tag: '确认内容'
    },
    {
      key: 's4',
      owner: 'harness',
      ownerLabel: '中台',
      title: '图片先落 CRM 存储',
      desc: '若为图片：中台先生成，调 CRM 上传接口以二进制落 CRM 对象存储，回调只带 CRM 自有 URL。',
      tag: '方案 C · 不走字节流回填'
    },
    {
      key: 's5',
      owner: 'harness',
      ownerLabel: '中台',
      title: '回调 CRM',
      desc: '仅带 callbackId / kind / content / operatorUserId / draftSessionId 五个字段。',
      tag: '幂等唯一键 cb_xxx'
    },
    {
      key: 's6',
      owner: 'crm',
      ownerLabel: 'CRM',
      title: '建待确认单',
      desc: 'CRM 校验幂等键；未处理过则建「AI 回填待确认单」，此时不落素材表。',
      tag: '不落库'
    },
    {
      key: 's7',
      owner: 'user',
      ownerLabel: '员工',
      title: '第二段确认',
      desc: 'CRM 拉起到「新增素材」表单并预填内容；标题、分组、适用部门、是否审核由人力补齐。',
      tag: '预填表单'
    },
    {
      key: 's8',
      owner: 'crm',
      ownerLabel: 'CRM',
      title: '人工复核入库',
      desc: '员工核对无误后点保存，素材这时才真正入库，并标记来源「AI 回填」。',
      tag: '保存才入库'
    }
  ] as const

  const PAYLOAD_ACCEPT = [
    { field: 'callbackId', desc: '幂等唯一键，中台生成、全局唯一且不可复用' },
    { field: 'kind', desc: '素材类型，仅 text / image' },
    { field: 'content', desc: 'text=正文文本；image=CRM 对象存储返回的图片 URL（严禁 base64）' },
    { field: 'operatorUserId', desc: '触发本次生成的员工悠哉 ID，用于权限判定与归属' },
    { field: 'draftSessionId', desc: '中台会话 id，用于回溯「这段内容来自哪次对话」' }
  ]

  const PAYLOAD_REJECT = [
    { field: 'id / materialId', desc: '素材主键由 CRM 生成，不接受中台指定' },
    { field: 'status', desc: '启用/禁用由 CRM 侧规则决定' },
    { field: 'updatedAt / updatedBy / updatedDept', desc: '更新时间与更新人（部门）由 CRM 按操作人写入' },
    { field: 'deptIds（适用部门）', desc: '适用部门是权限核心，必须由人工在 CRM 侧确认后填写' },
    { field: 'groupId（所属分组）', desc: '分组为 CRM 素材库概念，中台不感知' },
    { field: 'needReviewBeforeSend', desc: '是否审核由 CRM 侧规则决定，不接受中台传值' }
  ]

  const LOGIC_ROWS = [
    {
      scene: '对话框内容保留',
      rule: '每轮对话（含失败轮次）都即时写入中台服务端，按悠哉 ID 隔离；关闭对话框不清空，重进或换机器登录同一账号均可恢复；草稿不写 CRM 素材表。'
    },
    {
      scene: '回填不落库',
      rule: '回调先建「AI 回填待确认单」（pending），由前端拉起到新增素材表单预填；用户点保存才写素材表，此时才把候选单置为 consumed。用户丢弃则置为 discarded，永不入库。'
    },
    {
      scene: '幂等唯一键',
      rule: 'callbackId 由中台生成；CRM 在待确认单表对 callbackId 建唯一索引，落单与写幂等记录同一事务。重复回调直接返回 DUPLICATE + 原单号，不重复建单。'
    },
    {
      scene: '权限单钥匙双判定',
      rule: '中台用悠哉 ID 判「能否生成」（无权限直接拦在对话框前）；CRM 在落库时用同一悠哉 ID 再跑一次「适用部门」编辑权判定，两道判定口径一致。'
    },
    {
      scene: '失败与重试',
      rule: 'MODEL_TIMEOUT / IMAGE_GEN_FAILED 等失败仅在对话框内提示可重试，草稿保留、幂等键不变；CONTENT_REJECTED 提示改写后重试；DEPT_NO_PERMISSION 提示无权限。'
    },
    {
      scene: '素材标题与分组',
      rule: '中台不回填标题与分组（回填载荷里没有这两个字段），由员工在预填表单里补充；避免中台猜测业务分类导致素材乱放。'
    }
  ]

  const ERROR_CODE_ROWS = [
    {
      code: 'SUCCESS',
      retryable: false,
      desc: '已建待确认单，等待人工确认；CRM 侧不受理时返回此码即为受理成功'
    },
    { code: 'DUPLICATE', retryable: false, desc: '命中幂等键，属成功语义；中台应视为成功并停止重试' },
    { code: 'MODEL_TIMEOUT', retryable: true, desc: '模型超时，对话框内提示重试，草稿与幂等键保持不变' },
    { code: 'CONTENT_REJECTED', retryable: true, desc: '内容命中合规拦截，提示改写后再试' },
    { code: 'IMAGE_GEN_FAILED', retryable: true, desc: '出图失败，对话框内提示重试' },
    { code: 'DEPT_NO_PERMISSION', retryable: false, desc: '该员工对目标适用部门无编辑权，提示无权限' }
  ]

  const LOG_ACTION_LABEL: Record<HarnessCallbackLogRow['action'], string> = {
    created: '已建待确认单',
    duplicated: '命中幂等',
    failed: '失败'
  }
  const LOG_ACTION_TAG: Record<HarnessCallbackLogRow['action'], 'success' | 'warning' | 'danger'> = {
    created: 'success',
    duplicated: 'warning',
    failed: 'danger'
  }

  const TODO_ITEMS = [
    {
      key: 'Q1',
      title: '草稿内容怎么存？',
      question: '中台对话框的草稿（含未确认的多轮对话）存在哪、按什么维度隔离、保留多久？',
      requirement: '草稿必须能在关闭对话框后恢复，并且换机器登录同一账号也能恢复；CRM 侧不承担草稿存储，也不希望草稿混进素材库。',
      proposal:
        '由中台服务端按「悠哉 ID」隔离存储，我方只提供悠哉 ID；中台自建「悠哉 ID ↔ 中台 user id」映射表。建议草稿保留 30 天，到期清理；CRM 不落草稿。'
    },
    {
      key: 'Q2',
      title: '图片怎么存储？',
      question: '生成的图片是走字节流回填，还是先落存储再给地址？存在谁那里？',
      requirement: '图片必须存在 CRM 侧，不能依赖中台临时地址；同时要省流量、省带宽。',
      proposal:
        '采用方案 C：中台出图后先用二进制 multipart 调 CRM 上传接口，落 CRM 对象存储并拿到 CRM 自有 URL；回调只带该 URL，不走 base64、不带字节流回填。CRM 侧需新增上传接口（本项目目前只有内存临时地址，无上传接口）。'
    },
    {
      key: 'Q3',
      title: 'Skill 怎么存？',
      question: '平台合规规则与员工个人写作偏好（调性、常用话术、惯用参考图风格）分别存在哪、谁能改？',
      requirement: '平台合规规则必须由 CRM 出且强制生效，员工个人偏好不该被合规层覆盖、也不该互相串。',
      proposal:
        '分两层：平台合规层由 CRM 产出、强制后置生效、中台不可覆盖；个人层由中台按悠哉 ID 存储、随人走（换机器可恢复）。个人层只允许本人维护，中台不对其他员工生效。'
    },
    {
      key: 'Q4',
      title: '员工权限需不需要传员工 id？',
      question: '中台判断「这个人能不能改这个部门的素材」时，是否需要 CRM 传员工 id 或部门权限？',
      requirement: '权限必须准，不能让低权限员工改到高适用部门的素材；同时不希望把整棵组织树来回同步增加维护成本。',
      proposal:
        '只传一个悠哉 ID，不传组织树。判定分两道、用同一把钥匙：中台侧先用悠哉 ID 判「能否生成」（拦在对话框前）；CRM 侧在落库时用同一悠哉 ID 再跑一次「适用部门编辑权」判定（复用现有 canEditMaterialByOwnerDepts）。两道口径必须一致，任一不过都不得入库。'
    },
    {
      key: 'Q5',
      title: '回填载荷范围能不能锁死？',
      question: '中台回填时是否会带多余字段（如适用部门、是否审核、分组）？',
      requirement: '素材的适用部门、是否审核、分组、状态是 CRM 的业务与权限核心，不能由中台决定。',
      proposal:
        '回填载荷只允许 5 个字段：callbackId / kind / content / operatorUserId / draftSessionId；其余 id、status、updatedAt、updatedBy、updatedDept、deptIds、groupId、needReviewBeforeSend 一律不接受中台传值。素材标题也不回填，由员工在预填表单补充。'
    },
    {
      key: 'Q6',
      title: '重复回调与失败重试怎么约定？',
      question: '中台是否会重试？重试时如何避免素材重复？失败怎么提示员工？',
      requirement: '网络抖动或超时重发不能产生重复素材；真失败要让员工能一键重试且不丢草稿。',
      proposal:
        '中台生成 callbackId 保证同一次确认只有一个键；CRM 用唯一索引 + 同事务写入保证幂等，重复回调返回 DUPLICATE（属成功语义，中台不应再重试）。MODEL_TIMEOUT / CONTENT_REJECTED / IMAGE_GEN_FAILED 仅在对话框内提示重试，草稿与幂等键保持不变。'
    }
  ] as const

  onMounted(async () => {
    await Promise.all([loadStudio(), loadMeta()])
  })
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .harness-pane {
    overflow: auto;
  }

  .harness-tabs {
    margin-bottom: 4px;
  }

  .block-card {
    margin-bottom: 12px;
  }

  .card-head {
    display: flex;
    gap: 10px;
    align-items: center;
    justify-content: space-between;
  }

  .card-title {
    font-size: 14px;
    font-weight: 600;
  }

  .muted {
    color: var(--el-text-color-secondary);
  }

  /* ---------- 流程条 ---------- */
  .flow-strip {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 10px;
  }

  .flow-node {
    padding: 12px;
    background: var(--el-fill-color-lighter);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 8px;
  }

  .flow-node__head {
    display: flex;
    gap: 8px;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 6px;
  }

  .flow-node__idx {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    font-size: 12px;
    color: #fff;
    background: var(--el-color-primary);
    border-radius: 50%;
  }

  .flow-node__owner {
    padding: 1px 8px;
    font-size: 12px;
    border-radius: 10px;

    &.owner--user {
      color: var(--el-color-primary);
      background: var(--el-color-primary-light-9);
    }

    &.owner--harness {
      color: var(--el-color-warning);
      background: var(--el-color-warning-light-9);
    }

    &.owner--crm {
      color: var(--el-color-success);
      background: var(--el-color-success-light-9);
    }
  }

  .flow-node__title {
    margin: 0 0 4px;
    font-size: 13px;
    font-weight: 600;
  }

  .flow-node__desc {
    margin: 0 0 8px;
    font-size: 12px;
    line-height: 1.55;
    color: var(--el-text-color-regular);
  }

  .flow-node__tag {
    white-space: normal;
    height: auto;
  }

  /* ---------- 载荷 ---------- */
  .payload-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }

  .payload-card__title {
    margin: 0 0 8px;
    font-size: 13px;
    font-weight: 600;
  }

  /* ---------- 工作台 ---------- */
  .studio-layout {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 360px;
    gap: 12px;
    align-items: start;
  }

  .studio-head-ops {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .restore-alert {
    margin-bottom: 10px;
  }

  .skill-alert {
    margin-bottom: 10px;
  }

  .chat-box {
    max-height: 460px;
    padding: 10px;
    overflow: auto;
    background: var(--el-fill-color-blank);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 8px;
  }

  .chat-empty {
    padding: 28px 12px;
    font-size: 13px;
    color: var(--el-text-color-secondary);
    text-align: center;
  }

  .chat-turn {
    display: flex;
    gap: 8px;
    margin-bottom: 12px;

    &--user {
      flex-direction: row-reverse;
    }
  }

  .chat-role {
    flex: 0 0 auto;
    width: 48px;
    padding-top: 4px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
    text-align: center;
  }

  .chat-bubble {
    max-width: calc(100% - 64px);
    padding: 8px 10px;
    background: var(--el-fill-color-lighter);
    border-radius: 8px;
  }

  .chat-turn--user .chat-bubble {
    background: var(--el-color-primary-light-9);
  }

  .chat-text {
    margin: 0;
    font-size: 13px;
    line-height: 1.6;
    white-space: pre-wrap;
    word-break: break-word;
  }

  .candidate-list {
    display: grid;
    gap: 8px;
    margin-top: 8px;
  }

  .candidate-card {
    padding: 8px 10px;
    background: var(--el-bg-color);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 6px;
  }

  .candidate-card__head {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-bottom: 6px;
  }

  .candidate-kind {
    font-size: 12px;
    font-weight: 600;
    color: var(--el-color-primary);
  }

  .candidate-text {
    max-height: 220px;
    margin: 0;
    overflow: auto;
    font-family: inherit;
    font-size: 12px;
    line-height: 1.6;
    white-space: pre-wrap;
    word-break: break-word;
  }

  .candidate-image-box {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .candidate-image {
    display: block;
    width: 100%;
    max-width: 320px;
    border-radius: 6px;
  }

  .candidate-image-tip {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .chat-input {
    margin-top: 10px;
  }

  .chat-input__ops {
    display: flex;
    gap: 10px;
    align-items: center;
    justify-content: space-between;
    margin-top: 8px;
    font-size: 12px;
  }

  .chat-input__btns {
    display: flex;
    gap: 8px;
  }

  /* ---------- 右侧待确认 ---------- */
  .side-tip {
    margin: 0 0 10px;
    font-size: 12px;
    line-height: 1.6;
    color: var(--el-text-color-secondary);
  }

  .empty-tip {
    padding: 20px 0;
    font-size: 13px;
    color: var(--el-text-color-secondary);
    text-align: center;
  }

  .pending-item {
    padding: 10px;
    margin-bottom: 10px;
    background: var(--el-fill-color-lighter);
    border-radius: 8px;
  }

  .pending-item__head {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-bottom: 6px;
  }

  .pending-kind {
    font-size: 13px;
    font-weight: 600;
  }

  .pending-text {
    max-height: 120px;
    margin: 0 0 6px;
    overflow: auto;
    font-family: inherit;
    font-size: 12px;
    line-height: 1.55;
    white-space: pre-wrap;
    word-break: break-word;
  }

  .pending-meta {
    margin: 6px 0 8px;
    font-size: 12px;
    line-height: 1.5;
    color: var(--el-text-color-secondary);
    word-break: break-all;
  }

  .pending-item__ops {
    display: flex;
    gap: 8px;
    justify-content: flex-end;
  }

  /* ---------- 待沟通 ---------- */
  .todo-item {
    padding: 12px 14px;
    margin-bottom: 12px;
    background: var(--el-fill-color-lighter);
    border-left: 3px solid var(--el-color-primary);
    border-radius: 6px;
  }

  .todo-item__head {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-bottom: 8px;
  }

  .todo-item__idx {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 28px;
    height: 20px;
    padding: 0 6px;
    font-size: 12px;
    font-weight: 600;
    color: #fff;
    background: var(--el-color-primary);
    border-radius: 10px;
  }

  .todo-item__title {
    font-size: 14px;
    font-weight: 600;
  }

  .todo-dl {
    margin: 0;

    dt {
      margin-top: 8px;
      font-size: 12px;
      font-weight: 600;
      color: var(--el-text-color-regular);
    }

    dd {
      margin: 4px 0 0;
      font-size: 13px;
      line-height: 1.65;
      color: var(--el-text-color-primary);
    }
  }

  .todo-dd--hl {
    padding: 8px 10px;
    background: var(--el-color-success-light-9);
    border-radius: 6px;
  }

  .fill-alert {
    margin-bottom: 12px;
  }

  .image-ref-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 8px;
  }

  .image-preview-wrap {
    position: relative;
    display: inline-block;
  }

  .preview {
    display: block;
    width: 200px;
    height: 100px;
    margin-top: 8px;
  }

  .preview--click {
    cursor: zoom-in;
  }
</style>
