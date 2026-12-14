<template>
  <!-- 产品工作台 · 文档预览 -->
  <div class="crm-list-page product-hub-doc-page">
    <ElCard shadow="never" class="breadcrumb-card">
      <div class="breadcrumb-content">
        <ElButton text :icon="ArrowLeft" @click="goBack">返回</ElButton>
        <ElBreadcrumb separator="/">
          <ElBreadcrumbItem :to="{ path: '/product-hub' }">产品工作台</ElBreadcrumbItem>
          <ElBreadcrumbItem>文档预览</ElBreadcrumbItem>
        </ElBreadcrumb>
        <span class="doc-title">{{ docMeta?.title || '—' }}</span>
        <ElTag v-if="docMeta?.version" size="small" type="info">{{ docMeta.version }}</ElTag>
      </div>
    </ElCard>

    <ElCard v-loading="loading" shadow="never" class="content-card">
      <div v-if="error" class="error-tip">{{ error }}</div>
      <div v-else class="md-body" v-html="html" />
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import { ArrowLeft } from '@element-plus/icons-vue'
  import DOMPurify from 'dompurify'
  import { marked } from 'marked'
  import { computed, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { findDocById } from './catalog'
  import { loadDocMarkdown } from './loadDoc'
  import { useMenuStore } from '@/store/modules/menu'

  defineOptions({ name: 'ProductHubDocViewer' })

  const route = useRoute()
  const router = useRouter()
  const menuStore = useMenuStore()
  const loading = ref(false)
  const error = ref('')
  const raw = ref('')

  const docId = computed(() => String(route.params.id || ''))
  const docMeta = computed(() => findDocById(docId.value))
  const html = computed(() => {
    if (!raw.value) return ''
    const parsed = marked.parse(raw.value, { async: false }) as string
    return DOMPurify.sanitize(parsed)
  })

  async function load() {
    const meta = docMeta.value
    if (!meta) {
      error.value = '未找到该文档登记项，请检查产品工作台目录配置。'
      raw.value = ''
      return
    }
    loading.value = true
    error.value = ''
    try {
      raw.value = await loadDocMarkdown(meta.docPath)
    } catch (e: unknown) {
      error.value = e instanceof Error ? e.message : '文档加载失败'
      raw.value = ''
    } finally {
      loading.value = false
    }
  }

  function goBack() {
    menuStore.syncPortalMenu('/product-hub')
    router.push('/product-hub').catch(() => undefined)
  }

  watch(docId, () => load())
  onMounted(() => load())
</script>

<style scoped lang="scss">
  @use '@/styles/crm-list-page.scss';

  .product-hub-doc-page {
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .breadcrumb-card,
  .content-card {
    border: none !important;
    box-shadow: none !important;
    border-radius: 12px;
  }

  .content-card {
    flex: 1;
    min-height: 0;
    overflow: auto;
  }

  .breadcrumb-content {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  .doc-title {
    font-weight: 600;
  }

  .error-tip {
    color: var(--el-color-danger);
    font-size: 14px;
  }

  .md-body {
    font-size: 14px;
    line-height: 1.7;
    color: var(--el-text-color-primary);

    :deep(h1),
    :deep(h2),
    :deep(h3) {
      margin: 1.2em 0 0.6em;
      font-weight: 600;
    }

    :deep(h1) {
      font-size: 22px;
    }

    :deep(h2) {
      font-size: 18px;
    }

    :deep(h3) {
      font-size: 16px;
    }

    :deep(p),
    :deep(ul),
    :deep(ol) {
      margin: 0.5em 0;
    }

    :deep(table) {
      width: 100%;
      border-collapse: collapse;
      margin: 12px 0;
      font-size: 13px;
    }

    :deep(th),
    :deep(td) {
      border: 1px solid var(--el-border-color-lighter);
      padding: 8px 10px;
      text-align: left;
    }

    :deep(th) {
      background: var(--el-fill-color-light);
    }

    :deep(code) {
      padding: 0 4px;
      border-radius: 3px;
      background: var(--el-fill-color-light);
      font-size: 12px;
    }

    :deep(pre) {
      padding: 12px;
      overflow: auto;
      border-radius: 8px;
      background: var(--el-fill-color-light);
    }

    :deep(blockquote) {
      margin: 8px 0;
      padding: 8px 12px;
      border-left: 3px solid var(--el-color-primary-light-5);
      color: var(--el-text-color-secondary);
      background: var(--el-fill-color-lighter);
    }

    :deep(a) {
      color: var(--el-color-primary);
    }
  }
</style>
