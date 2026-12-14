<template>
  <div v-if="profile" class="customer-hero">
    <div class="hero-main">
      <div class="avatar">{{ avatarText }}</div>
      <div class="identity">
        <div class="name-row">
          <h1 class="name">{{ profile.companyName || profile.name }}</h1>
          <ElTag
            v-for="tag in profile.tags"
            :key="tag"
            size="small"
            :type="tagTone(tag)"
            effect="light"
            class="tag"
          >
            {{ tag }}
          </ElTag>
        </div>
        <div class="sub">客户编号 {{ profile.customerNo }} · {{ profile.name }}</div>
      </div>
      <div class="actions">
        <ElButton @click="emit('edit')">编辑</ElButton>
        <ElButton @click="emit('follow')">跟进</ElButton>
        <ElButton type="primary" @click="emit('add-wecom')">一键加微</ElButton>
        <ElButton @click="emit('transfer')">转交</ElButton>
        <ElDropdown trigger="click" @command="(c: string) => emit('more', c)">
          <ElButton>更多</ElButton>
          <template #dropdown>
            <ElDropdownMenu>
              <ElDropdownItem command="expand-all">全部展开</ElDropdownItem>
              <ElDropdownItem command="collapse-all">全部收起</ElDropdownItem>
            </ElDropdownMenu>
          </template>
        </ElDropdown>
      </div>
    </div>
    <div class="summary">
      <div class="item">
        <span class="label">负责人</span>
        <span class="value">{{ profile.salesName }}</span>
      </div>
      <div class="item">
        <span class="label">来源</span>
        <span class="value">{{ profile.channel || '-' }}</span>
      </div>
      <div class="item">
        <span class="label">意向</span>
        <span class="value">{{ profile.intentLevel }}</span>
      </div>
      <div class="item">
        <span class="label">好友</span>
        <span class="value">{{ profile.isFriend ? '已加微' : '未加微' }}</span>
      </div>
      <div class="item">
        <span class="label">最近跟进</span>
        <span class="value">{{ profile.lastFollowTime || '-' }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { CustomerProfile } from '@/types/customer-detail'

  const props = defineProps<{ profile: CustomerProfile | null }>()
  const emit = defineEmits<{
    edit: []
    follow: []
    'add-wecom': []
    transfer: []
    more: [command: string]
  }>()

  const avatarText = computed(() => {
    const n = props.profile?.companyName || props.profile?.name || '?'
    return n.slice(0, 1)
  })

  function tagTone(tag: string): 'success' | 'warning' | 'info' | 'primary' | 'danger' {
    if (tag.includes('核心') || tag.includes('已加')) return 'success'
    if (tag.includes('意向')) return 'warning'
    if (tag.includes('待')) return 'info'
    return 'primary'
  }
</script>

<style scoped lang="scss">
  .customer-hero {
    margin-bottom: 12px;
    padding: 18px 20px 14px;
    background: var(--el-bg-color);
    border: 1px solid var(--el-border-color-lighter);
    border-radius: 12px;
  }

  .hero-main {
    display: flex;
    align-items: flex-start;
    gap: 14px;
  }

  .avatar {
    width: 52px;
    height: 52px;
    border-radius: 50%;
    background: linear-gradient(145deg, #3b82f6, #1d4ed8);
    color: #fff;
    font-size: 22px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .identity {
    flex: 1;
    min-width: 0;
  }

  .name-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  .name {
    margin: 0;
    font-size: 20px;
    font-weight: 650;
    line-height: 1.3;
    color: var(--el-text-color-primary);
  }

  .tag {
    border: none;
  }

  .sub {
    margin-top: 6px;
    font-size: 13px;
    color: var(--el-text-color-secondary);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0;
    flex-shrink: 0;
  }

  .actions .el-button + .el-button {
    margin-left: 12px;
  }

  .summary {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 12px;
    margin-top: 16px;
    padding-top: 14px;
    border-top: 1px solid var(--el-border-color-extra-light);
  }

  .item {
    min-width: 0;
  }

  .label {
    display: block;
    margin-bottom: 4px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .value {
    font-size: 13px;
    color: var(--el-text-color-primary);
    word-break: break-all;
  }

  @media (max-width: 1100px) {
    .summary {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .hero-main {
      flex-wrap: wrap;
    }
  }
</style>
