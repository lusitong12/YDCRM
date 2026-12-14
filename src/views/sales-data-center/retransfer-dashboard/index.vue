<template>
  <div v-loading="loading" class="crm-list-page rt-page">
    <ElScrollbar class="page-scroll">
      <div class="scroll-inner">
        <BoardLeaderInsight :items="insightItems" :weak-hint="insightWeak" />
        <ElAlert
          type="info"
          :closable="false"
          show-icon
          title="Wiki 16181855：过程转化指标分母多为「继承 7 日内加微量」；课上支付/开通分母按各课节规则（见流程条下方口径）。"
          class="wiki-tip"
        />
        <ElCard shadow="never" class="filter-card">
          <ElForm :inline="true" class="filter-form" @submit.prevent>
            <ElFormItem label="班次">
              <ElSelect
                v-model="form.classNames"
                multiple
                collapse-tags
                placeholder="请选择再转班次"
              >
                <ElOption v-for="name in classes" :key="name" :label="name" :value="name" />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="资源类型">
              <ElSelect v-model="form.resource" clearable placeholder="全部">
                <ElOption label="微信" value="wechat" />
                <ElOption label="电话" value="phone" />
                <ElOption label="召回" value="recall" />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="部门">
              <ElSelect v-model="form.dept" clearable placeholder="全部">
                <ElOption v-for="name in depts" :key="name" :label="name" :value="name" />
              </ElSelect>
            </ElFormItem>
            <ElFormItem label="看数维度">
              <ElRadioGroup v-model="form.dimension">
                <ElRadioButton value="dept">部门</ElRadioButton>
                <ElRadioButton value="group">组</ElRadioButton>
                <ElRadioButton value="team">小组</ElRadioButton>
                <ElRadioButton value="staff">员工</ElRadioButton>
              </ElRadioGroup>
            </ElFormItem>
            <ElFormItem>
              <ElButton type="primary" @click="load">查询</ElButton>
              <ElButton @click="reset">重置</ElButton>
            </ElFormItem>
          </ElForm>
          <p v-if="inheritHint" class="inherit-hint">{{ inheritHint }}</p>
        </ElCard>

        <ProcessStrip
          :active-key="activeKey"
          :advice="advice.text"
          :steps="steps"
          @select="onSelect"
        />

        <StageTable
          v-if="stage !== 'customer'"
          :stage="stage"
          :dimension="applied.dimension"
          :rows="rows"
        />
        <CustomerPane
          v-else
          ref="customerRef"
          :class-names="applied.classNames"
          :dept="applied.dept"
        />
      </div>
    </ElScrollbar>
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, reactive, ref } from 'vue'
  import { ElMessage } from 'element-plus'
  import { fetchRetransferOptions, fetchRetransferOrgs } from '@/api/retransfer-dashboard'
  import type {
    BoardStage,
    OrgDimension,
    ResourceKind,
    RetransferOrgRow
  } from '@/types/retransfer-dashboard'
  import CustomerPane from '@/views/sales-data-center/retransfer-dashboard/components/CustomerPane.vue'
  import ProcessStrip from '@/views/sales-data-center/retransfer-dashboard/components/ProcessStrip.vue'
  import StageTable from '@/views/sales-data-center/retransfer-dashboard/components/StageTable.vue'
  import { buildAdvice, pct, sumRows } from '@/views/sales-data-center/retransfer-dashboard/format'
  import BoardLeaderInsight from '@/views/sales-data-center/components/BoardLeaderInsight.vue'

  defineOptions({ name: 'SalesDataCenterRetransferDashboard' })

  const insightItems = [
    { label: '7日加微率', value: '68.4%', sub: '继承口径' },
    { label: '到课率', value: '61.2%', sub: '第3节', alert: true },
    { label: '支付率', value: '14.8%', sub: '÷7日加微' },
    { label: '开通率', value: '12.1%', sub: '课上转化' }
  ]
  const insightWeak = '弱项：直播完播率低于组均，优先复盘第3节前跟课与冒泡。'

  const loading = ref(false)
  const classes = ref<string[]>([])
  const depts = ref<string[]>([])
  const rows = ref<RetransferOrgRow[]>([])
  const stage = ref<BoardStage>('convert')
  const activeKey = ref('pay')
  const customerRef = ref<{ load: () => void } | null>(null)

  const form = reactive({
    classNames: ['再转08班'] as string[],
    resource: '' as ResourceKind | '',
    dept: '',
    dimension: 'dept' as OrgDimension
  })
  const applied = reactive({ ...form, classNames: [...form.classNames] })

  const total = computed(() => sumRows(rows.value))
  const advice = computed(() => buildAdvice(rows.value))
  const inheritHint = computed(() => {
    const ends = [...new Set(rows.value.map((row) => `${row.className}继承截止 ${row.inheritEnd}`))]
    return ends.join('；')
  })

  const steps = computed(() => {
    const row = total.value
    const wecom = row?.wecom7 || 0
    const pay = row?.lessons?.[2]?.pay || 0
    const items = [
      {
        key: 'allocate',
        stage: 'inherit' as const,
        title: '分配资源',
        value: String(row?.allocated || 0),
        rate: '承接进来的人',
        weak: false
      },
      {
        key: 'wecom',
        stage: 'inherit' as const,
        title: '7日内加微',
        value: String(wecom),
        rate: pct(wecom, row?.allocated || 0),
        weak: false
      },
      {
        key: 'bubble',
        stage: 'follow' as const,
        title: '冒泡',
        value: String(row?.bubble || 0),
        rate: pct(row?.bubble || 0, wecom),
        weak: false
      },
      {
        key: 'attend',
        stage: 'attend' as const,
        title: '第一节到课',
        value: String(row?.lessons?.[0]?.attend || 0),
        rate: pct(row?.lessons?.[0]?.attend || 0, wecom),
        weak: false
      },
      {
        key: 'pay',
        stage: 'convert' as const,
        title: '第三节课上支付',
        value: String(pay),
        rate: pct(pay, wecom),
        weak: false
      },
      {
        key: 'finish',
        stage: 'convert' as const,
        title: '完班开通',
        value: String(row?.finishOpen || 0),
        rate: pct(row?.finishOpen || 0, wecom),
        weak: false
      }
    ]
    if (advice.value.stage) {
      const hit = items.find(
        (item) => item.stage === advice.value.stage && item.title !== '分配资源'
      )
      if (hit) hit.weak = true
    }
    return items
  })

  function onSelect(next: BoardStage, key: string) {
    stage.value = next
    activeKey.value = key
  }

  function applyForm() {
    applied.classNames = [...form.classNames]
    applied.resource = form.resource
    applied.dept = form.dept
    applied.dimension = form.dimension
  }

  async function load() {
    if (!form.classNames.length) {
      ElMessage.warning('请先选择班次')
      return
    }
    applyForm()
    loading.value = true
    try {
      const res = await fetchRetransferOrgs({
        classNames: applied.classNames,
        resource: applied.resource,
        dimension: applied.dimension,
        dept: applied.dept
      })
      rows.value = res.data
      stage.value = advice.value.stage
      const stepKey = { inherit: 'wecom', follow: 'bubble', attend: 'attend', convert: 'pay' }
      activeKey.value = stepKey[advice.value.stage]
      customerRef.value?.load()
    } finally {
      loading.value = false
    }
  }

  function reset() {
    form.classNames = ['再转08班']
    form.resource = ''
    form.dept = ''
    form.dimension = 'dept'
    load()
  }

  onMounted(async () => {
    try {
      const res = await fetchRetransferOptions()
      classes.value = res.data.classes
      depts.value = res.data.depts
      await load()
    } catch (error: unknown) {
      ElMessage.error(error instanceof Error ? error.message : '再转看板初始化失败')
    }
  })
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page.scss';

  .wiki-tip {
    margin-bottom: 0;
  }

  .rt-page {
    min-height: 0;
  }

  .page-scroll {
    flex: 1;
    min-height: 0;
  }

  .scroll-inner {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding-bottom: 20px;
  }

  .filter-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;

    :deep(.el-card__body) {
      padding: 12px 20px;
    }

    :deep(.el-select) {
      width: 220px;
    }
  }

  .filter-form :deep(.el-form-item) {
    margin-bottom: 0;
  }

  .inherit-hint {
    margin: 8px 0 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }
</style>
