/**
 * 作业 Mock 种子 — 题库
 */
import type { QuestionItem } from '@/types/mini-program-ops'

export const QUESTION_SEED: QuestionItem[] = [
  {
    id: 1,
    title: '本节课最有收获的内容是？',
    type: 'single',
    options: [
      { key: 'a', label: '策略思路' },
      { key: 'b', label: '盘面观察' },
      { key: 'c', label: '风险控制' }
    ],
    answer: 'a',
    score: 10,
    required: true,
    status: 'enabled',
    createBy: '运营小王',
    createTime: '2026-08-12 09:00:00'
  },
  {
    id: 2,
    title: '你使用过哪些功能？（多选）',
    type: 'multiple',
    options: [
      { key: 'a', label: '策略收藏' },
      { key: 'b', label: '盯盘提醒' },
      { key: 'c', label: '课后回放' }
    ],
    answer: 'a,c',
    score: 15,
    required: true,
    status: 'enabled',
    createBy: '运营小王',
    createTime: '2026-08-12 09:05:00'
  },
  {
    id: 3,
    title: '我今日重点关注{{1}}板块，主要理由是{{2}}',
    type: 'fill',
    fillBlanks: [
      { key: '1', label: '板块名称', answer: '新能源', score: 1 },
      { key: '2', label: '关注理由', answer: '政策预期', score: 1 }
    ],
    score: 2,
    required: true,
    status: 'enabled',
    createBy: '运营小王',
    createTime: '2026-08-12 09:10:00'
  },
  {
    id: 4,
    title: '用一句话描述你对本节课的疑问',
    type: 'short',
    answer: '暂无疑问 / 希望加强实操演示',
    score: 5,
    required: true,
    status: 'enabled',
    createBy: '运营小王',
    createTime: '2026-08-12 09:15:00'
  },
  {
    id: 5,
    title: '（停用示例）旧版满意度',
    type: 'single',
    options: [
      { key: 'a', label: '满意' },
      { key: 'b', label: '一般' }
    ],
    answer: 'a',
    required: false,
    status: 'disabled',
    createBy: '运营小王',
    createTime: '2026-08-10 10:00:00'
  }
]
