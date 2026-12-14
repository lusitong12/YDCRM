<template>
  <!-- 课次详情宽表：对齐课程详情字段序号 -->
  <div class="lesson-student-table">
    <div class="table-wrap">
      <ElTable :data="data" height="100%" border>
        <ElTableColumn
          v-for="group in columnGroups"
          :key="group.label"
          :label="group.label"
          align="center"
        >
          <ElTableColumn
            v-for="col in group.cols"
            :key="col.prop"
            :prop="col.prop"
            :label="col.label"
            :width="col.width"
            :min-width="col.minWidth"
            :fixed="col.fixed"
            :align="col.align || 'left'"
            show-overflow-tooltip
          >
            <template v-if="col.multi" #default="{ row }">
              <div class="cell-multi">{{ row[col.prop] }}</div>
            </template>
            <template v-else-if="col.prop === 'attendStatus'" #default="{ row }">
              <span :class="{ 'is-miss': row.attendStatus === '未到课' }">{{
                row.attendStatus
              }}</span>
            </template>
          </ElTableColumn>
        </ElTableColumn>
      </ElTable>
    </div>
    <div class="field-legend">
      <span>字段说明：</span>
      客户分级按课次是否结束取对应时点最新分级（含非本班学员，多班取最新班级）；约课规则与「我的客户池」一致；到课：未开始/已到课(累计看课&gt;0)/未到课(=0)；小黄车与成交字段对齐直播课上课数据下载；是否本班次下载时展示。
    </div>
  </div>
</template>

<script setup lang="ts">
  import type { MonitorStudentRow } from '@/types/term-stats'

  defineProps<{
    data: MonitorStudentRow[]
  }>()

  defineOptions({ name: 'LessonStudentTable' })

  type ColDef = {
    prop: keyof MonitorStudentRow
    label: string
    width?: number
    minWidth?: number
    fixed?: boolean | 'left' | 'right'
    align?: 'left' | 'center' | 'right'
    multi?: boolean
  }

  const columnGroups: Array<{ label: string; cols: ColDef[] }> = [
    {
      label: '用户信息',
      cols: [
        { prop: 'nickName', label: '用户昵称', width: 100, fixed: true },
        { prop: 'userId', label: '用户ID', width: 200, fixed: true },
        { prop: 'phone', label: '手机号', width: 140 },
        { prop: 'customerGrade', label: '客户分级', width: 90, align: 'center' },
        { prop: 'salesName', label: '所属业务员', width: 100 },
        { prop: 'salesDept', label: '业务员所属部门', minWidth: 200 }
      ]
    },
    {
      label: '约课',
      cols: [
        { prop: 'bookStatus', label: '约课状态', width: 100 },
        { prop: 'bookTime', label: '约课时间', width: 150 },
        { prop: 'bookType', label: '约课类型', width: 110 }
      ]
    },
    {
      label: '到课',
      cols: [{ prop: 'attendStatus', label: '到课情况', width: 90, align: 'center' }]
    },
    {
      label: '小黄车商品1',
      cols: [
        { prop: 'productName1', label: '商品名称', minWidth: 160 },
        { prop: 'productClick1', label: '点击次数（商品详情）', width: 140, align: 'right' },
        { prop: 'productLastClick1', label: '最近点击时间', width: 140 }
      ]
    },
    {
      label: '小黄车商品2',
      cols: [
        { prop: 'productName2', label: '商品名称', minWidth: 160 },
        { prop: 'productClick2', label: '点击次数（商品详情）', width: 140, align: 'right' },
        { prop: 'productLastClick2', label: '最近点击时间', width: 140 }
      ]
    },
    {
      label: '小黄车商品3',
      cols: [
        { prop: 'productName3', label: '商品名称', minWidth: 160 },
        { prop: 'productClick3', label: '点击次数（商品详情）', width: 140, align: 'right' },
        { prop: 'productLastClick3', label: '最近点击时间', width: 140 }
      ]
    },
    {
      label: '下单转化',
      cols: [
        { prop: 'orderClickCount', label: '下单次数（点击下单）', width: 140, align: 'right' },
        { prop: 'unpaidOrderCount', label: '未支付订单数', width: 120, align: 'right' },
        { prop: 'livePaidOrderCount', label: '直播间支付成功订单数', width: 160, align: 'right' },
        { prop: 'liveDealAmount', label: '直播间成交金额', width: 120, align: 'right' },
        { prop: 'totalPaidOrderCount', label: '总支付订单', width: 110, align: 'right' },
        { prop: 'totalDealAmount', label: '总成交金额', width: 110, align: 'right' }
      ]
    },
    {
      label: '抽奖',
      cols: [
        { prop: 'lotteryWon', label: '是否中奖', width: 90, align: 'center' },
        { prop: 'lotteryPrize', label: '奖品信息', minWidth: 180 },
        { prop: 'lotteryTime', label: '抽奖时间', width: 150 },
        { prop: 'couponUseTime', label: '使用券的时间', width: 150 }
      ]
    },
    {
      label: '互动',
      cols: [
        { prop: 'signalReached', label: '是否触达暗号', width: 110, align: 'center' },
        { prop: 'commentCount', label: '评论条数', width: 90, align: 'right' },
        { prop: 'commentLog', label: '评论日志', minWidth: 160, multi: true },
        { prop: 'liveRoomStatus', label: '直播间状态', width: 110 }
      ]
    },
    {
      label: '观看与进出',
      cols: [
        { prop: 'totalWatchDuration', label: '累计观看时长', width: 120 },
        { prop: 'liveWatchDuration', label: '直播观看时长', width: 120 },
        { prop: 'replayWatchSeconds', label: '回放观看时长(秒)', width: 130, align: 'right' },
        { prop: 'replayWatchDuration', label: '回放观看时长', width: 120 },
        { prop: 'liveEnterLog', label: '直播进入日志', minWidth: 160, multi: true },
        { prop: 'replayEnterLog', label: '录播进入日志', minWidth: 160, multi: true }
      ]
    },
    {
      label: '学习跟进',
      cols: [
        { prop: 'indicatorLog', label: '领取指标', minWidth: 180, multi: true },
        { prop: 'homeworkStatus', label: '作业提交', width: 100 },
        { prop: 'approveQuant', label: '认可量化', width: 90, align: 'center' }
      ]
    },
    {
      label: '外呼',
      cols: [
        { prop: 'dayCallCount', label: '当天外呼次数', minWidth: 180, multi: true },
        { prop: 'dayConnectCount', label: '当天接通次数', minWidth: 180, multi: true },
        { prop: 'dayTalkDuration', label: '当天通话时长', width: 110 }
      ]
    },
    {
      label: '班级',
      cols: [
        { prop: 'isCurrentClass', label: '是否本班次', width: 100, align: 'center' },
        { prop: 'className', label: '班级名称', minWidth: 120 }
      ]
    }
  ]
</script>

<style scoped lang="scss">
  .lesson-student-table {
    height: 100%;
    display: flex;
    flex-direction: column;
    min-height: 0;
  }

  .table-wrap {
    flex: 1;
    min-height: 0;
  }

  .cell-multi {
    white-space: pre-line;
    line-height: 1.4;
    font-size: 12px;
  }

  .is-miss {
    color: var(--el-color-danger);
  }

  .field-legend {
    flex-shrink: 0;
    margin-top: 8px;
    padding: 8px 12px;
    background: #fff7e6;
    border: 1px solid #ffe58f;
    border-radius: 4px;
    font-size: 12px;
    color: #8c6d1f;
    line-height: 1.5;

    span {
      font-weight: 600;
    }
  }
</style>
