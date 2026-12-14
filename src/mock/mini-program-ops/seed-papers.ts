import type { TeachingPaper } from '@/types/mini-program-ops'

export const PAPER_SEED: TeachingPaper[] = [
  {
    id: 1,
    name: '理念课学习测评',
    description: '第1课课后回收：信心、关注策略、顾虑',
    questionIds: [1, 2, 4],
    questionScores: { 1: 10, 2: 15, 4: 5 },
    status: 'enabled',
    createBy: '运营小王',
    createTime: '2026-09-01 10:00:00',
    updateTime: '2026-09-01 10:00:00'
  },
  {
    id: 2,
    name: '课后板块关注调研',
    description: '含填空题',
    questionIds: [3],
    questionScores: { 3: 2 },
    questionBlankScores: { 3: { '1': 1, '2': 1 } },
    status: 'enabled',
    createBy: '运营小王',
    createTime: '2026-09-02 11:00:00'
  }
]
