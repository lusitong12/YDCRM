<template>
  <aside v-if="profile" class="detail-aside">
    <section class="panel">
      <h3 class="panel-title">系统信息</h3>
      <dl class="meta-list">
        <div class="row">
          <dt>归属销售</dt>
          <dd>{{ profile.salesName }}（{{ profile.deptName }}）</dd>
        </div>
        <div class="row">
          <dt>好友关系</dt>
          <dd>{{ profile.isFriend ? '已加微' : '未加微' }}</dd>
        </div>
        <div class="row">
          <dt>加微时间</dt>
          <dd>{{ profile.addTime || '-' }}</dd>
        </div>
        <div class="row">
          <dt>创建人</dt>
          <dd>{{ profile.createBy }}</dd>
        </div>
        <div class="row">
          <dt>创建时间</dt>
          <dd>{{ profile.createTime }}</dd>
        </div>
        <div class="row">
          <dt>最近修改人</dt>
          <dd>{{ profile.updateBy }}</dd>
        </div>
        <div class="row">
          <dt>最近修改时间</dt>
          <dd>{{ profile.updateTime }}</dd>
        </div>
      </dl>
    </section>

    <section class="panel">
      <h3 class="panel-title">客户标签</h3>
      <div class="tags">
        <ElTag v-for="t in profile.tags" :key="t" size="small" effect="plain" class="tag">
          {{ t }}
        </ElTag>
        <span v-if="!profile.tags.length" class="empty">暂无标签</span>
      </div>
    </section>

    <section class="panel">
      <h3 class="panel-title">最近动态</h3>
      <ul class="timeline">
        <li v-for="a in activities" :key="a.id" class="tl-item">
          <div class="dot" />
          <div class="tl-body">
            <div class="tl-time">{{ a.time }}</div>
            <div class="tl-text">{{ a.content }}</div>
            <div class="tl-actor">{{ a.actor }}</div>
          </div>
        </li>
        <li v-if="!activities.length" class="empty">暂无动态</li>
      </ul>
    </section>
  </aside>
</template>

<script setup lang="ts">
  import type { CustomerActivity, CustomerProfile } from '@/types/customer-detail'

  defineProps<{
    profile: CustomerProfile | null
    activities: CustomerActivity[]
  }>()
</script>

<style scoped lang="scss">
  .detail-aside {
    width: 280px;
    flex-shrink: 0;
  }

  .panel {
    margin-bottom: 12px;
    padding: 16px;
    background: var(--el-bg-color);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 12px;
  }

  .panel-title {
    margin: 0 0 12px;
    font-size: 14px;
    font-weight: 600;
  }

  .meta-list {
    margin: 0;
  }

  .row {
    display: grid;
    grid-template-columns: 96px 1fr;
    gap: 8px;
    padding: 8px 0;
    border-bottom: 1px dashed var(--el-border-color-extra-light);
    font-size: 13px;

    &:last-child {
      border-bottom: none;
    }

    dt {
      color: var(--el-text-color-secondary);
    }

    dd {
      margin: 0;
      color: var(--el-text-color-primary);
      word-break: break-all;
    }
  }

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .empty {
    font-size: 13px;
    color: var(--el-text-color-placeholder);
  }

  .timeline {
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .tl-item {
    display: flex;
    gap: 10px;
    position: relative;
    padding-bottom: 14px;

    &:not(:last-child)::before {
      content: '';
      position: absolute;
      left: 5px;
      top: 12px;
      bottom: 0;
      width: 1px;
      background: var(--el-border-color-lighter);
    }
  }

  .dot {
    width: 11px;
    height: 11px;
    margin-top: 4px;
    border-radius: 50%;
    background: var(--el-color-primary);
    flex-shrink: 0;
  }

  .tl-time {
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .tl-text {
    margin-top: 2px;
    font-size: 13px;
    color: var(--el-text-color-primary);
  }

  .tl-actor {
    margin-top: 2px;
    font-size: 12px;
    color: var(--el-text-color-placeholder);
  }
</style>
