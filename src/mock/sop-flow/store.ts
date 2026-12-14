import type { SopMainFlow, SopStageCard } from '@/types/sop-flow'
import { createId, emptySubFlow } from '@/types/sop-flow'

function defaultNode(name = '默认节点'): SopStageCard['nodes'][0] {
  return {
    id: createId('node'),
    name,
    description: '请完善节点描述',
    startTime: '09:00',
    endTime: '18:00',
    subFlow: emptySubFlow()
  }
}

function defaultStage(name = '默认环节'): SopStageCard {
  return {
    id: createId('stage'),
    name,
    description: '请完善环节描述',
    start: { liveDay: 1, mode: 'same', offsetDays: 0 },
    end: { liveDay: 1, mode: 'same', offsetDays: 0 },
    nodes: [defaultNode('下午催到课')]
  }
}

/** sopId -> 主流程 */
export const sopFlowDb: Record<number, SopMainFlow> = {
  1: {
    sopId: 1,
    stages: [
      {
        id: 'stage_demo_1',
        name: '理念期',
        description: '理念期跟进与催到课',
        start: { liveDay: 1, mode: 'same', offsetDays: 0 },
        end: { liveDay: 3, mode: 'same', offsetDays: 0 },
        nodes: [
          {
            id: 'node_demo_1',
            name: '下午催到课',
            description: '开课前外呼确认',
            startTime: '14:00',
            endTime: '18:00',
            subFlow: {
              cards: [
                {
                  id: 'card_e1',
                  type: 'event',
                  refId: 1,
                  name: '开课前2小时',
                  summary: '第1节开课时间前2小时触发',
                  x: 80,
                  y: 120,
                  seq: 1
                },
                {
                  id: 'card_b1',
                  type: 'manual_behavior',
                  refId: 1,
                  name: '外呼任务',
                  summary: '通话时长≥60秒完成',
                  x: 360,
                  y: 120,
                  seq: 1
                }
              ],
              edges: [{ id: 'edge_1', from: 'card_e1', to: 'card_b1' }]
            }
          },
          {
            id: 'node_demo_agent',
            name: '答疑人工兜底',
            description: 'Agent处理失败后转人工外呼',
            startTime: '09:00',
            endTime: '21:00',
            subFlow: {
              cards: [
                {
                  id: 'card_e_agent',
                  type: 'event',
                  refId: 5,
                  name: '答疑Agent失败兜底',
                  summary: '答疑agent处理失败',
                  x: 80,
                  y: 100,
                  seq: 1
                },
                {
                  id: 'card_b_agent',
                  type: 'manual_behavior',
                  refId: 5,
                  name: '答疑人工兜底',
                  summary: '通话时长≥30秒完成',
                  x: 360,
                  y: 100,
                  seq: 1
                }
              ],
              edges: [{ id: 'edge_agent', from: 'card_e_agent', to: 'card_b_agent' }]
            }
          }
        ]
      }
    ]
  },
  2: {
    sopId: 2,
    stages: [defaultStage('训练营跟进')]
  }
}

export function ensureSopFlow(sopId: number): SopMainFlow {
  if (!sopFlowDb[sopId]) {
    sopFlowDb[sopId] = { sopId, stages: [defaultStage()] }
  }
  return sopFlowDb[sopId]
}

export { defaultStage, defaultNode }
