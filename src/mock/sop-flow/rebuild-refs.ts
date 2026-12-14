/**
 * 根据全部 SOP 子流程图，重算行为/事件的引用标记
 */

import { sopBehaviorDb } from '@/mock/sop-behavior/store'
import { sopEventDb } from '@/mock/sop-event/store'
import { sopFlowDb } from '@/mock/sop-flow/store'
import { db as salesIntentDb } from '@/mock/sales-intent/store'

export function rebuildSopRefFlags() {
  const behaviorRefs = new Map<number, { any: boolean; enabled: boolean }>()
  const eventRefs = new Map<number, { any: boolean; enabled: boolean }>()

  const mark = (
    map: Map<number, { any: boolean; enabled: boolean }>,
    id: number,
    sopEnabled: boolean
  ) => {
    const cur = map.get(id) || { any: false, enabled: false }
    cur.any = true
    if (sopEnabled) cur.enabled = true
    map.set(id, cur)
  }

  Object.values(sopFlowDb).forEach((flow) => {
    const sop = salesIntentDb.sopList.find((s) => s.id === flow.sopId)
    const sopEnabled = sop?.status === 'enabled'
    flow.stages.forEach((stage) => {
      stage.nodes.forEach((node) => {
        node.subFlow?.cards.forEach((card) => {
          if (card.type === 'event') mark(eventRefs, card.refId, sopEnabled)
          if (card.type === 'manual_behavior' || card.type === 'system_behavior') {
            mark(behaviorRefs, card.refId, sopEnabled)
          }
        })
      })
    })
  })

  sopBehaviorDb.list.forEach((item) => {
    const ref = behaviorRefs.get(item.id)
    item.referencedBySop = !!ref?.any
    item.referencedByEnabledSop = !!ref?.enabled
  })

  sopEventDb.list.forEach((item) => {
    const ref = eventRefs.get(item.id)
    item.referencedBySop = !!ref?.any
    item.referencedByEnabledSop = !!ref?.enabled
  })
}
