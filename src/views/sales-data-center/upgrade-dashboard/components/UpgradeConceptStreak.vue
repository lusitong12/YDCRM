<template>
  <ElCard shadow="never" class="module-card">
    <template #header>
      <div class="hdr">
        <span class="title">D · 理念连续到课/完课（62820556）</span>
        <ElRadioGroup v-model="resourceType" size="small">
          <ElRadioButton value="当期">当期</ElRadioButton>
          <ElRadioButton value="库存">库存</ElRadioButton>
        </ElRadioGroup>
      </div>
    </template>
    <div class="matrix-2x3">
      <div class="matrix-block">
        <div class="block-title">连续到课</div>
        <div class="grid">
          <div v-for="col in streakCols" :key="'a' + col.key" class="grid-cell" @click="openStreak('连续到课', col.key)">
            <span class="lbl">{{ col.key }}节</span>
            <span class="num">{{ col.attend }}</span>
            <span class="rate">{{ col.attendRate }}%</span>
          </div>
        </div>
      </div>
      <div class="matrix-block">
        <div class="block-title">连续完课</div>
        <div class="grid">
          <div v-for="col in streakCols" :key="'f' + col.key" class="grid-cell" @click="openStreak('连续完课', col.key)">
            <span class="lbl">{{ col.key }}节</span>
            <span class="num">{{ col.finish }}</span>
            <span class="rate">{{ col.finishRate }}%</span>
          </div>
        </div>
      </div>
    </div>
    <ElTable :data="rows" border stripe size="small" class="detail-table">
      <ElTableColumn prop="className" label="班次" width="120" />
      <ElTableColumn prop="dept" label="部门" width="96" />
      <ElTableColumn prop="staff" label="员工" width="80" />
      <ElTableColumn prop="resource" label="资源" width="72" align="right" />
      <ElTableColumn label="连续到课 3/5/7" min-width="160">
        <template #default="{ row }">{{ row.attend3Rate }}% / {{ row.attend5Rate }}% / {{ row.attend7Rate }}%</template>
      </ElTableColumn>
      <ElTableColumn label="连续完课 3/5/7" min-width="160">
        <template #default="{ row }">{{ row.finish3Rate }}% / {{ row.finish5Rate }}% / {{ row.finish7Rate }}%</template>
      </ElTableColumn>
    </ElTable>
  </ElCard>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import type { UpgradeConceptStreakRow } from '@/types/upgrade-dashboard'

  const props = defineProps<{ rows: UpgradeConceptStreakRow[] }>()
  const emit = defineEmits<{ streak: [label: string, lessons: number, resourceType: string] }>()

  const resourceType = ref<'当期' | '库存'>('当期')

  const streakCols = computed(() => {
    const base = props.rows[0]
    if (!base) {
      return [
        { key: 3, attend: 0, attendRate: 0, finish: 0, finishRate: 0 },
        { key: 5, attend: 0, attendRate: 0, finish: 0, finishRate: 0 },
        { key: 7, attend: 0, attendRate: 0, finish: 0, finishRate: 0 }
      ]
    }
    const factor = resourceType.value === '库存' ? 0.88 : 1
    return [
      {
        key: 3,
        attend: Math.round(base.attend3 * factor),
        attendRate: Number((base.attend3Rate * factor).toFixed(1)),
        finish: Math.round(base.finish3 * factor),
        finishRate: Number((base.finish3Rate * factor).toFixed(1))
      },
      {
        key: 5,
        attend: Math.round(base.attend5 * factor),
        attendRate: Number((base.attend5Rate * factor).toFixed(1)),
        finish: Math.round(base.finish5 * factor),
        finishRate: Number((base.finish5Rate * factor).toFixed(1))
      },
      {
        key: 7,
        attend: Math.round(base.attend7 * factor),
        attendRate: Number((base.attend7Rate * factor).toFixed(1)),
        finish: Math.round(base.finish7 * factor),
        finishRate: Number((base.finish7Rate * factor).toFixed(1))
      }
    ]
  })

  function openStreak(type: string, lessons: number) {
    emit('streak', `${type}${lessons}节`, lessons, resourceType.value)
  }
</script>

<style scoped lang="scss">
  .module-card {
    border: none !important;
    border-radius: 12px;
  }

  .hdr {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    width: 100%;
  }

  .title {
    font-weight: 600;
  }

  .matrix-2x3 {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 16px;
    margin-bottom: 16px;
  }

  .block-title {
    font-weight: 600;
    margin-bottom: 8px;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
  }

  .grid-cell {
    padding: 10px;
    border: 1px dashed var(--el-border-color);
    border-radius: 8px;
    text-align: center;
    cursor: pointer;

    &:hover {
      border-color: var(--el-color-primary);
      background: var(--el-color-primary-light-9);
    }
  }

  .lbl {
    display: block;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .num {
    display: block;
    font-size: 18px;
    font-weight: 700;
  }

  .rate {
    font-size: 12px;
    color: var(--el-color-primary);
  }

  @media (max-width: 900px) {
    .matrix-2x3 {
      grid-template-columns: 1fr;
    }
  }
</style>