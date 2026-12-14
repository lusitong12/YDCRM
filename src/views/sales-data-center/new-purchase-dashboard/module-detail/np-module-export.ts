import type {
  NpConvertSegmentBlock,
  NpCoreLockDayRow,
  NpDevRateStaffRow,
  NpDevRateTierRow,
  NpMonthlyRepeatDevRow
} from '@/types/new-purchase-wiki-modules'
import type { NpWikiModuleKey } from '../np-wiki-module-keys'

type ExportRow = Record<string, string | number>

export function rowsForNpModuleExport(
  key: NpWikiModuleKey,
  data: {
    convertBlocks: NpConvertSegmentBlock[]
    coreLockDaily: NpCoreLockDayRow[]
    monthlyRepeatDev: NpMonthlyRepeatDevRow[]
    devRateTiers: NpDevRateTierRow[]
    devRateStaff: NpDevRateStaffRow[]
  }
): ExportRow[] {
  switch (key) {
    case 'convert':
      return data.convertBlocks.flatMap((b) =>
        b.rows.map((r) => ({
          转化分段: b.label,
          部门: r.dept,
          员工: r.staff,
          进线量: r.inbound,
          浏览率: `${r.browseRate}%`,
          支付率: `${r.payRate}%`,
          开通率: `${r.openRate}%`
        }))
      )
    case 'devdist':
      return [
        ...data.devRateTiers.map((r) => ({
          类型: '档位汇总',
          档位: r.tier,
          人数: r.headcount,
          占比: `${r.sharePct}%`
        })),
        ...data.devRateStaff.map((r) => ({
          类型: '员工明细',
          部门: r.dept,
          员工: r.staff,
          开发率: r.devRate,
          档位: r.tier,
          资源量: r.resourceCount,
          支付人数: r.payCount
        }))
      ]
    case 'lock':
      return data.coreLockDaily.map((r) => ({
        日期: r.date,
        企微活码查看: r.qrcodeView,
        活码保存: r.codeSave,
        跳转小程序: r.miniapp,
        加微: r.addWecom
      }))
    case 'monthly':
      return data.monthlyRepeatDev.map((r) => ({
        月份: r.month,
        期次: r.term,
        总资源: r.totalResource,
        综合支付率: `${r.compositePayRate}%`,
        新资源支付率: `${r.newResPayRate}%`,
        重复资源支付率: `${r.repeatResPayRate}%`,
        其他支付率: `${r.otherPayRate}%`
      }))
    default:
      return []
  }
}