import { fetchDimensionStatOptionsMock } from '@/mock/new-purchase-dimension-stats'
import type { NpDialRow } from '@/types/new-purchase-wiki-modules'
import type { SalesDimension } from '@/types/new-purchase-dimension-stats'

export type NpDialDisplayRow = NpDialRow & {
  centerName: string
  groupName: string
  teamName: string
}

type StaffOrgMeta = {
  centerName: string
  dept: string
  groupName: string
  teamName: string
}

function buildStaffOrgMap(): Map<string, StaffOrgMeta> {
  const { centers, depts, groups, teams, staffs } = fetchDimensionStatOptionsMock()
  const centerName = (id: string) => centers.find((c) => c.id === id)?.name ?? ''
  const deptName = (id: string) => depts.find((d) => d.id === id)?.name ?? ''
  const groupName = (id: string) => groups.find((g) => g.id === id)?.name ?? ''
  const teamName = (id: string) => teams.find((t) => t.id === id)?.name ?? ''
  const map = new Map<string, StaffOrgMeta>()
  staffs.forEach((s) => {
    map.set(s.name, {
      centerName: centerName(s.centerId),
      dept: deptName(s.deptId),
      groupName: groupName(s.groupId),
      teamName: teamName(s.teamId)
    })
  })
  return map
}

const STAFF_ORG = buildStaffOrgMap()

function resolveOrg(row: NpDialRow): StaffOrgMeta {
  const byStaff = STAFF_ORG.get(row.staff)
  if (byStaff) return byStaff
  const deptOnly = [...STAFF_ORG.values()].find((m) => m.dept === row.dept)
  return (
    deptOnly ?? {
      centerName: '新购业务中心',
      dept: row.dept,
      groupName: '—',
      teamName: '—'
    }
  )
}

function enrichRow(row: NpDialRow): NpDialDisplayRow {
  const org = resolveOrg(row)
  return {
    ...row,
    dept: org.dept || row.dept,
    centerName: org.centerName,
    groupName: org.groupName,
    teamName: org.teamName
  }
}

function mergeRows(rows: NpDialRow[]): NpDialDisplayRow {
  const enriched = rows.map(enrichRow)
  const first = enriched[0]
  const clueCount = rows.reduce((a, r) => a + r.clueCount, 0)
  const dialCount = rows.reduce((a, r) => a + r.dialCount, 0)
  const connectCount = rows.reduce((a, r) => a + r.connectCount, 0)
  const talkMinutes = rows.reduce((a, r) => a + r.talkMinutes, 0)
  const newClueAssigned = rows.reduce((a, r) => a + r.newClueAssigned, 0)
  const newClueDialed = rows.reduce((a, r) => a + r.newClueDialed, 0)
  const connectRate =
    dialCount > 0 ? Number(((connectCount / dialCount) * 100).toFixed(1)) : 0
  const newClueCoverage =
    newClueAssigned > 0
      ? Number(((newClueDialed / newClueAssigned) * 100).toFixed(1))
      : first.newClueCoverage
  return {
    dialDate: first.dialDate,
    dept: first.dept,
    staff: '',
    clueCount,
    dialCount,
    connectCount,
    talkMinutes,
    connectRate,
    newClueAssigned,
    newClueDialed,
    newClueCoverage,
    centerName: first.centerName,
    groupName: first.groupName,
    teamName: first.teamName
  }
}

function groupKey(row: NpDialDisplayRow, dimension: SalesDimension): string {
  const d = row.dialDate
  if (dimension === 'center') return `${d}|${row.centerName}`
  if (dimension === 'dept') return `${d}|${row.dept}`
  if (dimension === 'group') return `${d}|${row.groupName}`
  if (dimension === 'team') return `${d}|${row.teamName}`
  return `${d}|${row.staff}`
}

/** 员工维度保持明细；其余维度按组织聚合（同日期） */
export function aggregateDialByDimension(
  rows: NpDialRow[],
  dimension: SalesDimension
): NpDialDisplayRow[] {
  if (dimension === 'staff') {
    return rows.map(enrichRow)
  }
  const buckets = new Map<string, NpDialRow[]>()
  rows.forEach((row) => {
    const enriched = enrichRow(row)
    const key = groupKey(enriched, dimension)
    const list = buckets.get(key) ?? []
    list.push(row)
    buckets.set(key, list)
  })
  return [...buckets.values()].map((list) => mergeRows(list))
}