<template>
  <!-- 朋友圈任务原型：发送账号、可见范围、定时、素材 -->
  <div class="crm-list-page">
    <ElAlert
      type="warning"
      :closable="false"
      show-icon
      title="朋友圈与私聊句子通道分开配置；本页为原型，发布后不真实调用接口。"
      class="tip"
    />
    <ElCard shadow="never" class="filter-card">
      <ElForm :model="query" label-width="88px" inline>
        <ElFormItem label="任务名称">
          <ElInput v-model="query.name" clearable placeholder="名称" style="width: 160px" />
        </ElFormItem>
        <ElFormItem label="状态">
          <ElSelect v-model="query.status" clearable placeholder="全部" style="width: 120px">
            <ElOption label="草稿" value="draft" />
            <ElOption label="已发布" value="published" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem>
          <ElButton type="primary" @click="load">查询</ElButton>
        </ElFormItem>
      </ElForm>
    </ElCard>
    <ElCard shadow="never" class="table-card">
      <div class="table-toolbar">
        <ElButton type="primary" @click="openCreate">新建朋友圈任务</ElButton>
      </div>
      <div class="table-container">
        <ElTable v-loading="loading" :data="list" height="100%">
          <ElTableColumn prop="name" label="任务名称" min-width="140" />
          <ElTableColumn prop="wecomAccount" label="发送账号" width="130" />
          <ElTableColumn prop="visibleScope" label="可见用户" min-width="160" show-overflow-tooltip />
          <ElTableColumn prop="scheduleText" label="发送时间" width="140" />
          <ElTableColumn prop="materialSummary" label="素材" min-width="120" />
          <ElTableColumn label="状态" width="90">
            <template #default="{ row }">
              <ElTag :type="row.status === 'published' ? 'success' : 'info'">
                {{ row.status === 'published' ? '已发布' : '草稿' }}
              </ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn prop="updatedAt" label="更新时间" width="160" />
        </ElTable>
      </div>
    </ElCard>
    <ElDialog v-model="dialogVisible" title="新建朋友圈任务" width="640px">
      <ElForm :model="form" label-width="100px">
        <ElFormItem label="任务名称">
          <ElInput v-model="form.name" maxlength="30" placeholder="如：售卖期种草海报" />
        </ElFormItem>
        <ElFormItem label="发送账号">
          <ElSelect v-model="form.wecomAccount" placeholder="请选择" style="width: 100%">
            <ElOption v-for="item in WECOM_ACCOUNT_OPTIONS" :key="item" :label="item" :value="item" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="可见用户">
          <ElSelect v-model="form.visibleScope" placeholder="请选择" style="width: 100%">
            <ElOption label="全部好友" value="全部好友" />
            <ElOption label="指定班客户" value="指定班客户" />
            <ElOption label="按标签" value="按标签" />
            <ElOption label="按意向分层" value="按意向分层" />
          </ElSelect>
        </ElFormItem>
        <ElFormItem label="发送时间">
          <ElTimeSelect
            v-model="form.scheduleTime"
            start="08:00"
            end="22:00"
            step="00:30"
            placeholder="选择时间"
            style="width: 140px"
          />
        </ElFormItem>
        <ElFormItem label="素材">
          <ElInput
            v-model="form.materialSummary"
            type="textarea"
            :rows="2"
            placeholder="图文说明或引用素材库名称"
          />
        </ElFormItem>
      </ElForm>
      <template #footer>
        <ElButton @click="dialogVisible = false">取消</ElButton>
        <ElButton type="primary" @click="saveDraft">存草稿</ElButton>
        <ElButton type="success" @click="publish">发布</ElButton>
      </template>
    </ElDialog>
  </div>
</template>

<script setup lang="ts">
  import { onMounted, reactive, ref } from 'vue'
  import { ElMessage } from 'element-plus'
  import { fetchMomentsTasks, saveMomentsTask } from '@/api/sop-standard'
  import type { SopMomentsTask } from '@/types/sop-standard'

  const WECOM_ACCOUNT_OPTIONS = ['周宁-企微', '林夏-企微', '赵启-企微']
  const loading = ref(false)
  const list = ref<SopMomentsTask[]>([])
  const dialogVisible = ref(false)
  const query = reactive({ name: '', status: '' as '' | 'draft' | 'published' })
  const form = reactive({
    name: '',
    wecomAccount: '',
    visibleScope: '全部好友',
    scheduleTime: '10:00',
    materialSummary: ''
  })

  async function load() {
    loading.value = true
    try {
      const res = await fetchMomentsTasks(query)
      list.value = res.data
    } finally {
      loading.value = false
    }
  }

  function openCreate() {
    form.name = ''
    form.wecomAccount = WECOM_ACCOUNT_OPTIONS[0]
    form.visibleScope = '全部好友'
    form.scheduleTime = '10:00'
    form.materialSummary = ''
    dialogVisible.value = true
  }

  async function submit(status: 'draft' | 'published') {
    if (!form.name.trim()) {
      ElMessage.warning('请填写任务名称')
      return
    }
    await saveMomentsTask({
      name: form.name.trim(),
      wecomAccount: form.wecomAccount,
      visibleScope: form.visibleScope,
      scheduleText: `每天 ${form.scheduleTime}`,
      materialSummary: form.materialSummary || '图文',
      status
    })
    ElMessage.success(status === 'published' ? '已发布' : '已存草稿')
    dialogVisible.value = false
    load()
  }

  function saveDraft() {
    submit('draft')
  }

  function publish() {
    submit('published')
  }

  onMounted(load)
</script>

<style lang="scss" scoped>
  @use '@/styles/crm-list-page.scss';

  .tip {
    margin-bottom: 12px;
  }
</style>