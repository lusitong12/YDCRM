<template>
  <div v-if="friends.length" class="wecom-friends-cell">
    <template v-for="(f, idx) in preview" :key="f.staffId">
      <ElPopover placement="top" :width="320" trigger="click">
        <template #reference>
          <ElButton link type="primary" class="name-btn">
            {{ f.staffName }}
          </ElButton>
        </template>
        <div class="friend-pop">
          <div class="friend-pop__title">{{ f.staffName }}</div>
          <dl class="friend-pop__meta">
            <dt>所在部门</dt>
            <dd>{{ f.deptPath }}</dd>
            <dt>加友时间</dt>
            <dd>{{ f.addTime }}</dd>
            <dt>关系状态</dt>
            <dd>有效好友</dd>
          </dl>
        </div>
      </ElPopover>
      <span v-if="idx < preview.length - 1" class="sep">、</span>
    </template>
    <ElPopover v-if="rest.length" placement="top" :width="360" trigger="click">
      <template #reference>
        <ElButton link type="primary">+{{ rest.length }}</ElButton>
      </template>
      <ul class="friend-more-list">
        <li v-for="f in friends" :key="f.staffId">
          <span class="name">{{ f.staffName }}</span>
          <span class="dept">{{ f.deptPath }}</span>
          <span class="dept">加友时间 {{ f.addTime }}</span>
        </li>
      </ul>
    </ElPopover>
  </div>
  <span v-else>-</span>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { WecomFriendStaff } from '@/types/wecom-friends-pool'

  const props = defineProps<{
    friends: WecomFriendStaff[]
  }>()

  defineOptions({ name: 'WecomFriendsStaffCell' })

  const preview = computed(() => props.friends.slice(0, 2))
  const rest = computed(() => props.friends.slice(2))
</script>

<style scoped lang="scss">
  .wecom-friends-cell {
    display: inline-flex;
    flex-wrap: nowrap;
    align-items: center;
    line-height: 1.4;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .name-btn {
    padding: 0 2px;
    height: auto;
  }

  .sep {
    color: var(--el-text-color-secondary);
  }

  .friend-pop__title {
    font-weight: 600;
    margin-bottom: 8px;
  }

  .friend-pop__meta {
    margin: 0;
    font-size: 13px;

    dt {
      color: var(--el-text-color-secondary);
      margin-top: 6px;

      &:first-child {
        margin-top: 0;
      }
    }

    dd {
      margin: 2px 0 0;
    }
  }

  .friend-more-list {
    margin: 0;
    padding: 0;
    list-style: none;
    max-height: 240px;
    overflow: auto;

    li {
      padding: 6px 0;
      border-bottom: 1px solid var(--el-border-color-lighter);

      &:last-child {
        border-bottom: none;
      }
    }

    .name {
      display: block;
      font-weight: 500;
    }

    .dept {
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }
  }
</style>
